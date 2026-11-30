import express from 'express';
import { verifyToken } from '../middlewares/auth.middleware.js';
import { verifyTeacher } from '../middlewares/teacherAuthz.middleware.js';
import { userBasedRateLimiter } from '../middlewares/userBasedRateLimiter.middleware.js';
import { UploadedFilesRepository } from '../repository/UploadedFilesRepository.js';
import {
  BUCKET_NAME,
  getCommand,
  b2,
  delCommand,
} from '../lib/bucketClient.js';

const router = express.Router();

router.use(verifyToken, verifyTeacher);

router.get('/', userBasedRateLimiter(5, 10), async (req, res, next) => {
  const limit = Number(req.query.limit) || 20;
  const offset = Number(req.query.offset) || 0;
  const MAX_LIMIT = 100;

  if (
    isNaN(limit) ||
    isNaN(offset) ||
    limit < 0 ||
    offset < 0 ||
    limit > MAX_LIMIT
  ) {
    return res
      .status(400)
      .json({ success: false, message: 'Invalid pagination parameters' });
  }

  try {
    //get all documents by user ID
    const documents = await UploadedFilesRepository.getDocInfoByOwner(
      req.user.id,
      limit,
      offset,
    );
    const totalDocuments = await UploadedFilesRepository.countDocumentsOwned(
      req.user.id,
    );
    return res.status(200).json({ documents: documents, totalDocuments });
  } catch (err) {
    return next(err);
  }
});

router.get('/:id', userBasedRateLimiter(60, 60), async (req, res, next) => {
  // express puts params under the name in the route; here it's "id" not "docId"
  const docIdNum = Number(req.params.id);
  if (!docIdNum) {
    return res.status(400).json({ error: 'documentId required' });
  }
  try {
    const row = await UploadedFilesRepository.getDocIdAndTextByDocIdOwnerId(
      docIdNum,
      req.user.id,
    );

    if (!row) {
      return res.status(404).json({ error: 'document not found' });
    }

    return res
      .status(200)
      .json({ success: true, id: row.id, content: row.extracted_text });
  } catch (err) {
    return next(err);
  }
});

router.get(
  '/:id/download',
  userBasedRateLimiter(10, 10),
  async (req, res, next) => {
    const docIdNum = Number(req.params.id);
    if (!docIdNum) {
      return res.status(400).json({ error: 'document ID is required' });
    }
    try {
      const [row] = await UploadedFilesRepository.getDocInfoByOwner(
        docIdNum,
        req.user.id,
        1,
      );

      if (!row) {
        return res.status(404).json({ error: 'document not found' });
      }

      const command = getCommand({
        Bucket: BUCKET_NAME,
        Key: row.storageKey,
      });

      const fileBlob = await b2.send(command);

      return res.status(200).json({ success: true, fileBlob });
    } catch (err) {
      return next(err);
    }
  },
);

router.delete('/:id', userBasedRateLimiter(3, 10), async (req, res, next) => {
  const docIdNum = Number(req.params.id);

  if (!docIdNum) {
    return res
      .status(400)
      .json({ success: false, message: 'Document ID is required' });
  }
  try {
    const [row] = await UploadedFilesRepository.getDocInfoByOwner(
      docIdNum,
      req.user.id,
      1,
    );

    if (!row)
      return res
        .status(404)
        .json({ success: false, message: 'Document not found' });

    const command = delCommand({ Bucket: BUCKET_NAME, Key: row.storageKey });
    await b2.send(command);

    await UploadedFilesRepository.deleteDocByDocIdOwnerId(
      docIdNum,
      req.user.id,
    );

    return res.status(200).json({ success: true });
  } catch (error) {
    return next(error);
  }
});

export default router;
