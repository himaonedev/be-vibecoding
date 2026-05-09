import multer from 'multer';
import { Request, Response, NextFunction } from 'express';
import { fileTypeFromBuffer } from 'file-type';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

// Setup multer memory storage to keep the file buffer in memory for magic number validation
const storage = multer.memoryStorage();

// Multer upload middleware, limit file size to 5MB
export const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 } // 5 MB
});

export const processImage = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  if (!req.file) {
    // If no file, just continue, let validation schema handle requiredness
    return next();
  }

  try {
    const buffer = req.file.buffer;
    const type = await fileTypeFromBuffer(buffer);

    // Validate magic numbers using file-type
    if (
      !type ||
      !['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(
        type.mime
      )
    ) {
      res
        .status(400)
        .json({
          message:
            'Invalid file type. Only JPEG, PNG, WEBP, and GIF are allowed.'
        });
      return;
    }

    // Determine safe extension
    const ext = type.ext;

    // Generate UUID to prevent path traversal and naming collisions
    const filename = `${crypto.randomUUID()}.${ext}`;

    const uploadsDir = path.join(process.cwd(), 'uploads');

    // Ensure uploads directory exists
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const filePath = path.join(uploadsDir, filename);

    // Write file securely
    fs.writeFileSync(filePath, buffer);

    // Store relative path for DB
    req.body.imagePath = `/uploads/${filename}`;

    next();
  } catch (error) {
    next(error);
  }
};
