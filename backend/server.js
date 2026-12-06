import express from 'express';
import { MongoClient, ObjectId } from 'mongodb';
import dotenv from 'dotenv';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { rateLimit } from 'express-rate-limit';
import crypto from 'node:crypto';

dotenv.config({ path: new URL('.env', import.meta.url) });

const required = ['MONGO_URI', 'JWT_SECRET', 'CLIENT_ORIGIN'];
for (const key of required) {
  if (!process.env[key]) {
    throw new Error(`Missing ${key} in environment`);
  }
}
if (process.env.JWT_SECRET.length < 32) {
  throw new Error('JWT_SECRET must be at least 32 characters');
}

const app = express();
const isProd = process.env.NODE_ENV === 'production';
const allowedOrigins = process.env.CLIENT_ORIGIN.split(',')
  .map((x) => x.trim().replace(/\/$/, ''))
  .filter(Boolean);

app.set('trust proxy', 1);
app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin.replace(/\/$/, ''))) {
        return callback(null, true);
      }
      return callback(new Error('Origin not allowed by CORS'));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());

// Enforce Origin check on state-changing requests to prevent CSRF
app.use((req, res, next) => {
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    const origin = req.headers.origin?.replace(/\/$/, '');
    if (!origin || !allowedOrigins.includes(origin)) {
      return res.status(403).json({ message: 'Request origin not allowed' });
    }
  }
  next();
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many attempts. Try again later.' },
});

const client = new MongoClient(process.env.MONGO_URI);
await client.connect();
const db = client.db(process.env.DB_NAME || 'PassVault');
const users = db.collection('users');
const vault = db.collection('vault');

await users.createIndex({ email: 1 }, { unique: true });
await vault.createIndex({ userId: 1, createdAt: -1 });

const cookieOptions = {
  httpOnly: true,
  secure: isProd,
  sameSite: 'strict',
  path: '/',
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

function issue(res, user) {
  const token = jwt.sign(
    { sub: user._id.toString() },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
  res.cookie('pv_session', token, cookieOptions);
}

const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

async function auth(req, res, next) {
  try {
    const token = req.cookies.pv_session;
    if (!token) {
      return res.status(401).json({ message: 'Please sign in' });
    }
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (!payload?.sub || !ObjectId.isValid(payload.sub)) {
      return res.status(401).json({ message: 'Session expired' });
    }
    const user = await users.findOne(
      { _id: new ObjectId(payload.sub) },
      { projection: { email: 1, salt: 1 } }
    );
    if (!user) {
      return res.status(401).json({ message: 'Session expired' });
    }
    req.user = user;
    next();
  } catch {
    return res
      .status(401)
      .json({ message: 'Session expired. Please sign in again.' });
  }
}

function validateEncryptedPayload(body) {
  if (!body || typeof body !== 'object') return false;
  const { ciphertext, iv } = body;
  if (typeof ciphertext !== 'string' || typeof iv !== 'string') return false;
  if (!ciphertext.trim() || !iv.trim()) return false;
  if (ciphertext.length > 20000 || iv.length > 100) return false;
  return true;
}

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

app.post(
  '/api/auth/register',
  authLimiter,
  asyncHandler(async (req, res) => {
    const email = String(req.body?.email || '')
      .trim()
      .toLowerCase();
    const password = String(req.body?.password || '');

    if (!email || email.length > 254 || !/^\S+@\S+\.\S+$/.test(email)) {
      return res.status(400).json({ message: 'Enter a valid email address' });
    }
    if (password.length < 12) {
      return res.status(400).json({
        message: 'Use a master password with at least 12 characters',
      });
    }
    if (password.length > 128) {
      return res.status(400).json({ message: 'Password is too long' });
    }

    try {
      const salt = crypto.randomBytes(16).toString('base64');
      const user = {
        email,
        passwordHash: await bcrypt.hash(password, 12),
        salt,
        createdAt: new Date(),
      };
      await users.insertOne(user);
      issue(res, user);
      res.status(201).json({ user: { email }, salt });
    } catch (e) {
      if (e.code === 11000) {
        return res
          .status(409)
          .json({ message: 'An account with this email already exists' });
      }
      throw e;
    }
  })
);

app.post(
  '/api/auth/login',
  authLimiter,
  asyncHandler(async (req, res) => {
    const email = String(req.body?.email || '')
      .trim()
      .toLowerCase();
    const password = String(req.body?.password || '');

    if (!email || !/^\S+@\S+\.\S+$/.test(email) || !password || password.length > 128) {
      return res.status(400).json({ message: 'Enter a valid email and password' });
    }

    const user = await users.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ message: 'Incorrect email or password' });
    }
    issue(res, user);
    res.json({ user: { email }, salt: user.salt });
  })
);

app.get('/api/auth/me', auth, (req, res) =>
  res.json({ user: { email: req.user.email }, salt: req.user.salt })
);

app.post('/api/auth/logout', (_req, res) => {
  res.clearCookie('pv_session', { ...cookieOptions, maxAge: undefined });
  res.json({ message: 'Signed out' });
});

app.get(
  '/api/vault',
  auth,
  asyncHandler(async (req, res) => {
    const items = await vault
      .find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .toArray();
    res.json(
      items.map(({ _id, ciphertext, iv, createdAt, updatedAt }) => ({
        _id,
        ciphertext,
        iv,
        createdAt,
        updatedAt,
      }))
    );
  })
);

app.post(
  '/api/vault',
  auth,
  asyncHandler(async (req, res) => {
    if (!validateEncryptedPayload(req.body)) {
      return res.status(400).json({ message: 'Invalid encrypted record' });
    }
    const { ciphertext, iv } = req.body;
    const doc = {
      userId: req.user._id,
      ciphertext,
      iv,
      createdAt: new Date(),
    };
    const result = await vault.insertOne(doc);
    res.status(201).json({
      _id: result.insertedId,
      ciphertext,
      iv,
      createdAt: doc.createdAt,
    });
  })
);

app.put(
  '/api/vault/:id',
  auth,
  asyncHandler(async (req, res) => {
    if (!ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid record id' });
    }
    if (!validateEncryptedPayload(req.body)) {
      return res.status(400).json({ message: 'Invalid encrypted record' });
    }
    const { ciphertext, iv } = req.body;
    const updatedAt = new Date();
    const result = await vault.findOneAndUpdate(
      { _id: new ObjectId(req.params.id), userId: req.user._id },
      { $set: { ciphertext, iv, updatedAt } },
      { returnDocument: 'after' }
    );
    if (!result) {
      return res.status(404).json({ message: 'Record not found' });
    }
    res.json({
      _id: result._id,
      ciphertext: result.ciphertext,
      iv: result.iv,
      createdAt: result.createdAt,
      updatedAt: result.updatedAt,
    });
  })
);

app.delete(
  '/api/vault/:id',
  auth,
  asyncHandler(async (req, res) => {
    if (!ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid record id' });
    }
    const result = await vault.deleteOne({
      _id: new ObjectId(req.params.id),
      userId: req.user._id,
    });
    if (!result.deletedCount) {
      return res.status(404).json({ message: 'Record not found' });
    }
    res.json({ message: 'Deleted' });
  })
);

app.use((err, _req, res, _next) => {
  if (err?.message === 'Origin not allowed by CORS') {
    return res.status(403).json({ message: err.message });
  }
  console.error(err);
  res.status(500).json({ message: 'Unexpected server error' });
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`PassVault API listening on ${port}`));
