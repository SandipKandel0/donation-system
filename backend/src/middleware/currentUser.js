import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { hashUserAgent } from '../utils/token.js';

// JWT auth: token is issued as an httpOnly cookie on login/register so it
// can't be read or exfiltrated by client-side JS (mitigates session
// hijacking via XSS). Verified here on every request.
export async function currentUser(req, res, next) {
  const token = req.cookies?.token;
  if (token) {
    try {
      const { id, v, ua } = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(id).select('+passwordLastChangedAt +tokenVersion');
      // Reject if the token was issued before a logout-all/password-reset
      // bumped tokenVersion, or if it's being replayed from a different
      // client than the one it was issued to (device/UA binding).
      if (
        user &&
        (v || 0) === (user.tokenVersion || 0) &&
        ua === hashUserAgent(req.headers['user-agent'])
      ) {
        req.user = user;
      }
    } catch {
      // invalid/expired token: treat as anonymous
    }
  }
  next();
}

export function requireUser(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ message: 'Not logged in' });
  }
  next();
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ message: 'Not logged in' });
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    next();
  };
}
