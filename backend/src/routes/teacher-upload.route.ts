import express from 'express';
import type { Request, Response } from 'express';
import { PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import path from 'path';
import crypto from 'crypto';
import { verifyToken } from '../middlewares/auth.middleware.js';
import { verifyTeacher } from '../middlewares/teacherAuthz.middleware.js';
import { userBasedRateLimiter } from '../middlewares/userBasedRateLimiter.middleware.js';
import { upload } from '../middlewares/upload.middleware.js';
import { fileHashMiddleware } from '../middlewares/fileHash.middleware.js';
import { b2, BUCKET_NAME } from '../lib/bucketClient.js';
import { extractText } from '../services/fileExtract.service.js';

//establish router
const router = express.Router();

router.use(verifyToken, verifyTeacher);

interface FileWithHash extends Express.Multer.File {
  fileHash: string;
}

router.post(
  '/',
  userBasedRateLimiter(3, 1),
  upload.single('file'), // multer middleware to process file
  fileHashMiddleware, // middleware to generate file hash
  async (req, res: Response, next) => {
    const file = req.file as FileWithHash;

    if (!file) {
      return res.status(400).json({ message: 'No file provided' });
    }

    // Dev/test: skip the bucket round-trip entirely — extractText only reads
    // the in-memory buffer, so the upload is pure overhead there. storage_key
    // is NOT NULL, so a placeholder marks rows whose original was never stored.
    // ('localTest' is what backend/.env.test sets; loadEnv.ts rewrites it to
    // 'development' during jest runs.)
    const bypassBucket = ['development', 'test', 'localTest'].includes(
      process.env.NODE_ENV ?? '',
    );

    const ext = path.extname(file.originalname);
    const key = bypassBucket
      ? 'dev/not-uploaded'
      : `uploads/${req.user.id}/${crypto.randomUUID()}${ext}`;
    let uploaded = false;

    try {
      if (!bypassBucket) {
        const command = new PutObjectCommand({
          Bucket: BUCKET_NAME,
          Key: key,
          Body: file.buffer,
          ContentType: file.mimetype,
        });

        await b2.send(command);
        uploaded = true;
      }

      const fileObj = {
        buffer: file.buffer,
        mimetype: file.mimetype,
        originalname: file.originalname,
        fileHash: file.fileHash,
        fileSize: file.size,
        storageKey: key,
      };

      //extract text from file and insert into db
      const extractedText = await extractText(fileObj, req.user.id);

      return res.status(200).json(extractedText);
    } catch (err) {
      if (uploaded) {
        await b2
          .send(new DeleteObjectCommand({ Bucket: BUCKET_NAME, Key: key }))
          .catch(() => {});
      }
      return next(err);
    }
  },
);

export default router;
