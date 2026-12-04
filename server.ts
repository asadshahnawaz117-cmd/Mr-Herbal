import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { handleSendOrderEmail } from './api/send-order-email.ts';
import {
  handleAdminLogin,
  handleAdminSetup,
  handleAdminStatus,
} from './api/admin-auth.ts';
import { handleAnalyzeProductImage } from './api/analyze-product-image.ts';
import { handleVoiceTranscribe } from './api/voice-transcribe.ts';

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  app.use(express.json({ limit: '6mb' }));

  app.get('/api/admin/status', async (req, res) => {
    await handleAdminStatus(req, res);
  });

  app.post('/api/admin/setup', async (req, res) => {
    await handleAdminSetup(req, res);
  });

  app.post('/api/admin/login', async (req, res) => {
    await handleAdminLogin(req, res);
  });

  app.post('/api/analyze-product-image', async (req, res) => {
    await handleAnalyzeProductImage(req, res);
  });

  app.post('/api/voice-transcribe', async (req, res) => {
    await handleVoiceTranscribe(req, res);
  });

  app.post('/api/send-order-email', async (req, res) => {
    await handleSendOrderEmail(req, res);
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(import.meta.dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found');
      }
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Karar Matab server listening on http://0.0.0.0:${port}`);
  });
}

void startServer();
