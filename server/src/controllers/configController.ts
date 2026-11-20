import { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CONFIG_FILE = path.resolve(__dirname, '../../data/config.json');

export function getConfig(_req: Request, res: Response) {
  try {
    if (!fs.existsSync(CONFIG_FILE)) {
      return res.status(404).json({ error: 'Config file not found' });
    }
    const data = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf-8'));
    res.status(200).json(data);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to read config', message: err.message });
  }
}

export function updateConfig(req: Request, res: Response) {
  try {
    const updated = req.body;
    if (!updated || typeof updated !== 'object') {
      return res.status(400).json({ error: 'Invalid config payload' });
    }

    // Persist to disk
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(updated, null, 2), 'utf-8');
    console.log('[Config Updated]:', new Date().toISOString());

    res.status(200).json({
      success: true,
      message: 'Portfolio configuration successfully updated and saved.',
      config: updated,
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to update config', message: err.message });
  }
}
