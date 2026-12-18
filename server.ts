// Lokal ishga tushirish: `npm run dev` (Vite bilan) yoki `npm start` (dist papkasidan).
// Vercelʼda bu fayl ishlatilmaydi — u yerda api/ai-estimate.ts ishlaydi.
import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { estimate } from './lib/estimateService.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/ai-estimate', async (req, res) => {
    const r = await estimate(req.body);
    res.status(r.status).json(r.json);
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer } = await import('vite');
    const vite = await createServer({ server: { middlewareMode: true }, appType: 'spa' });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => res.sendFile(path.resolve(distPath, 'index.html')));
  }

  app.listen(PORT, '0.0.0.0', () => console.log(`Server: http://localhost:${PORT}`));
}

startServer().catch((err) => {
  console.error('Serverni ishga tushirib boʻlmadi:', err);
  process.exit(1);
});
