import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';

import authRoutes from './routes/auth.js';
import saldoRoutes from './routes/saldo.js';
import eventosRoutes from './routes/eventos.js';
import apuestasRoutes from './routes/apuestas.js';
import clickRoutes from './routes/clickloker.js';
import { errorHandler } from './middleware/errorHandler.js';
import RedisClient from './config/redis.js';

const app = express();

app.use(cors({ origin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '256kb' }));

app.use(rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Demasiadas solicitudes, intenta más tarde' }
}));

app.get('/api/health', (_req, res) => res.json({ ok: true, ts: Date.now() }));
app.use('/api/auth', authRoutes);
app.use('/api/saldo', saldoRoutes);
app.use('/api/eventos', eventosRoutes);
app.use('/api/apuestas', apuestasRoutes);
app.use('/api/clickloker', clickRoutes);

app.use(errorHandler);

const port = Number(process.env.PORT || 3000);
RedisClient.getInstance();
app.listen(port, () => console.log(`[backend] http://localhost:${port}`));
