import { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOADS_DIR = path.resolve(__dirname, '../../../client/public/uploads');

export function handleUpload(req: Request, res: Response) {
  try {
    const { filename, data, target } = req.body;

    if (!data || !filename) {
      return res.status(400).json({ error: 'Filename and base64 data are required.' });
    }

    // Ensure uploads directory exists
    if (!fs.existsSync(UPLOADS_DIR)) {
      fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    }

    // Strip base64 metadata header if present (e.g. data:image/png;base64,...)
    const cleanBase64 = data.replace(/^data:image\/\w+;base64,/, '');
    const buffer = Buffer.from(cleanBase64, 'base64');

    // Clean filename
    const ext = path.extname(filename) || '.png';
    const baseName = path.basename(filename, ext).replace(/[^a-zA-Z0-9-_]/g, '_');
    const finalFilename = target === 'profile'
      ? `profile-${Date.now()}${ext}`
      : `${Date.now()}-${baseName}${ext}`;

    const filePath = path.join(UPLOADS_DIR, finalFilename);
    fs.writeFileSync(filePath, buffer);

    const publicUrl = `/uploads/${finalFilename}`;
    console.log(`[File Uploaded]: ${publicUrl}`);

    res.status(200).json({
      success: true,
      message: 'File successfully uploaded and saved.',
      url: publicUrl,
      filename: finalFilename,
    });
  } catch (err: any) {
    console.error('[Upload Error]:', err.message);
    res.status(500).json({ error: 'File upload failed', message: err.message });
  }
}
