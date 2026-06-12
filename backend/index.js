import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import pitchRouter from './routes/pitch.js';
import { requireApiKey } from './middleware/auth.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// No request body logging in production
if (process.env.NODE_ENV !== 'production') {
  app.use((req, _res, next) => {
    console.log(`${req.method} ${req.path}`);
    next();
  });
}

const pitchLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  message: { error: 'Too many requests — slow down' },
});

app.get('/health', (_req, res) => res.json({ ok: true }));
app.use('/pitch', pitchLimiter, requireApiKey, pitchRouter);

app.listen(PORT, () => {
  console.log(`Eulerity RAG backend running on http://localhost:${PORT}`);
});
