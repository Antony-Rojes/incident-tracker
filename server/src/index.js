import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import auth from './routes/auth.js';
import incidents from './routes/incidents.js';
import requireAuth from './middleware/auth.js';
import errorHandler from './middleware/error.js';

const { MONGO_URI, JWT_SECRET, PORT = 5000 } = process.env;
if (!MONGO_URI || !JWT_SECRET) {
  throw new Error('Set MONGO_URI and JWT_SECRET in server/.env');
}

const app = express();
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  });
});

app.use('/api/auth', auth);
app.use('/api/incidents', requireAuth, incidents);

app.use((req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
});

app.use(errorHandler);

await mongoose.connect(MONGO_URI);
app.listen(PORT, () => console.log(`API running on port ${PORT}`));
