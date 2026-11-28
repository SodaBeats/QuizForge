import express from 'express';
import type { Request, Response } from 'express';
import { userBasedRateLimiter } from '../middlewares/userBasedRateLimiter.middleware.js';
import { upload } from '../middlewares/upload.middleware.js';
import { fileHashMiddleware } from '../middlewares/fileHash.middleware.js';
import { extractText } from '../services/fileExtract.service.js';
import { verifyToken } from '../middlewares/auth.middleware.js';
import { verifyTeacher } from '../middlewares/teacherAuthz.middleware.js';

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

    try {
      if (!file) {
        return res.status(400).json({ message: 'No file provided' });
      }
      if (!req.user) {
        return res.status(401).json({ message: 'Unauthenticated' });
      }

      const fileObj = {
        buffer: file.buffer,
        mimetype: file.mimetype,
        originalname: file.originalname,
        fileHash: file.fileHash,
      };

      //extract text from file and insert into db
      const extractedText = await extractText(fileObj, req.user.id);

      return res.status(200).json(extractedText);
    } catch (err) {
      return next(err);
    }
  },
);

export default router;
