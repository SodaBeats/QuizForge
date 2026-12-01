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

    const ext = path.extname(file.originalname);
    const key = `uploads/${req.user.id}/${crypto.randomUUID()}${ext}`;
    let uploaded = false;

    try {
      const command = new PutObjectCommand({
        Bucket: BUCKET_NAME,
        Key: key,
        Body: file.buffer,
        ContentType: file.mimetype,
      });

      await b2.send(command);
      uploaded = true;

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
