import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import mongoSanitize from 'express-mongo-sanitize';
import hpp from 'hpp';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDB } from './config/db.js';
import { currentUser } from './middleware/currentUser.js';
import { apiLimiter } from './middleware/rateLimit.js';
import { ipGuard } from './middleware/ipGuard.js';
import { issueCsrfCookie, verifyCsrf } from './middleware/csrf.js';
import authRoutes from './routes/authRoutes.js';
import itemRoutes from './routes/itemRoutes.js';
import requestRoutes from './routes/requestRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

dotenv.config();

if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET is not set. Add it to backend/.env (see .env.example).');
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

const allowedOrigins = process.env.CLIENT_ORIGIN
  ? process.env.CLIENT_ORIGIN.split(',').map((o) => o.trim())
  : ['http://localhost:5173', 'http://localhost:5174'];

app.use(helmet());
app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);

app.use(ipGuard);
app.use(express.json());
app.use(cookieParser());

app.use(mongoSanitize());

app.use(hpp());

app.use(issueCsrfCookie);
app.use(verifyCsrf);
app.use(
  '/uploads',
  express.static(path.join(__dirname, '../uploads'), {
    // Uploaded files are user-controlled; never let a browser guess their
    // way into treating one as HTML/JS, and never let them read cookies.
    setHeaders: (res) => {
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Content-Security-Policy', "default-src 'none'");
      res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    },
  })
);

// verifies the JWT cookie (if present) and attaches req.user
app.use(currentUser);

// Intentionally reveals nothing beyond liveness — no versions, env, or DB state.
app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/auth', authRoutes);

app.use('/api/items', apiLimiter, itemRoutes);
app.use('/api/requests', apiLimiter, requestRoutes);
app.use('/api/admin', adminRoutes);

app.use((req, res) => res.status(404).json({ message: 'Not found' }));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: 'Internal server error' });
});

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/donation_system';

connectDB(MONGO_URI).then(() => {
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
});
