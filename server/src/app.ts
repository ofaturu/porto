import express from 'express';
import cors from 'cors';
import { requestLogger } from './middleware/logger.js';
import { errorHandler } from './middleware/errorHandler.js';
import healthRoutes from './routes/healthRoutes.js';
import projectsRoutes from './routes/projectsRoutes.js';
import contactRoutes from './routes/contactRoutes.js';
import configRoutes from './routes/configRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';

const app = express();

// CORS configuration for local development & production client
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);

// Increased payload limit to support direct base64 photo uploads
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));
app.use(requestLogger);

// Root welcome & endpoint directory
app.get('/', (_req, res) => {
  res.status(200).json({
    service: 'Minimalist Portfolio API & CMS Backend',
    status: 'online',
    frontendUrl: process.env.CLIENT_URL || 'http://localhost:5173',
    endpoints: {
      health: '/api/health',
      config: 'GET, PUT /api/config',
      projects: 'GET, POST /api/projects',
      projectById: 'GET, PUT, DELETE /api/projects/:id',
      upload: 'POST /api/upload',
      contact: 'POST /api/contact',
    },
  });
});

// API Routes
app.use('/api/health', healthRoutes);
app.use('/api/config', configRoutes);
app.use('/api/projects', projectsRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/contact', contactRoutes);

// Fallback 404 handler
app.use((_req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: 'Route not found on API server. Frontend application runs at http://localhost:5173',
  });
});

// Centralized error handler
app.use(errorHandler);

export default app;
