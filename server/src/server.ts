import dotenv from 'dotenv';
dotenv.config();

import app from './app.js';

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`[API Server] Running at http://localhost:${PORT}`);
  console.log(`[API Server] Health check: http://localhost:${PORT}/api/health`);
  console.log(`[Client UI]  Accessible at http://localhost:5173`);
});
