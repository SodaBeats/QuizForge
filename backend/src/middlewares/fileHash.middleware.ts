import type { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import { db } from '../db/db.js';
import { uploaded_files } from '../db/schema.js';
import { eq } from 'drizzle-orm';

interface fileWithHash extends Express.Multer.File {
  fileHash: string; // Add an optional fileHash property
  buffer: Buffer; // Ensure buffer is included in the type definition
}

//Middleware to hash uploaded files
//Adds fileHash property to each file in req.file or req.files

export const fileHashMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const file = req.file as fileWithHash; // Type assertion to include fileHash

  try {
    // Hash the file content
    if (file) {
      file.fileHash = await hashFile(file.buffer);
    }

    //find the file with the same hash (any user)
    const existingFile = await db.query.uploaded_files.findFirst({
      where: eq(uploaded_files.file_hash, file.fileHash),
      // we only need a few columns: user_id so we can check ownership
      columns: {
        id: true,
        filename: true,
        extracted_text: true,
        user_id: true,
      },
    });

    // if a match was found, only short‑circuit when the owner is the current user
    if (existingFile && existingFile.user_id === req.user?.id) {
      // return info for the user's own copy – this avoids re‑processing
      return res.json({
        success: true,
        fileId: existingFile.id,
        fileName: existingFile.filename,
        content: existingFile.extracted_text,
        type: file.mimetype,
      });
    }

    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Hash a file using SHA-256
 * @param {string} filePath - Path to the file
 * @returns {Promise<string>} - Hex hash string
 */

async function hashFile(fileBuffer: Buffer): Promise<string> {
  const hash = crypto.createHash('sha256');
  hash.update(fileBuffer);
  return hash.digest('hex');
}
