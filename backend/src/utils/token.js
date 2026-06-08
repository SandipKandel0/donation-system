import jwt from 'jsonwebtoken';
import crypto from 'crypto';

const COOKIE_NAME = 'token';
const MAX_AGE_MS = 24 * 60 * 60 * 1000; // 24h

export function issueAuthCookie(res, user, req) {
  const token = jwt.sign(
    {
      id: user._id,
      v: user.tokenVersion || 0,
      // Binds the token to the issuing user agent so a cookie stolen and
      // replayed from a different client is rejected (see currentUser.js).
      ua: hashUserAgent(req?.headers?.['user-agent']),
    },
    process.env.JWT_SECRET,
    { expiresIn: '24h' }
  );
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: MAX_AGE_MS,
  });
}

export function hashUserAgent(userAgent) {
  return crypto.createHash('sha256').update(userAgent || '').digest('hex').slice(0, 16);
}

export function clearAuthCookie(res) {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
  });
}
