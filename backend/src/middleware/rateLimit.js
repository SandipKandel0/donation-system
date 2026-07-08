import rateLimit from 'express-rate-limit';
import { recordViolation } from './ipGuard.js';

// Escalates a tripped rate limit into a longer-term IP block via ipGuard,
// on top of returning the normal 429 for this request.
function withViolationTracking(message) {
  return (req, res) => {
    recordViolation(req.ip);
    res.status(429).json({ message });
  };
}

// Keyed by IP (the express-rate-limit default), NOT by username/email.
// This is what stops password spraying: an attacker trying many different
// accounts from one IP hits the same bucket, instead of getting a fresh
// allowance for every username they try.
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: withViolationTracking('Too many login attempts. Please try again later.'),
});

export const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  handler: withViolationTracking('Too many accounts created from this network. Please try again later.'),
});

export const forgotPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  handler: withViolationTracking('Too many reset requests. Please try again later.'),
});

export const loginOtpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: withViolationTracking('Too many code attempts. Please try again later.'),
});

export const resetPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: withViolationTracking('Too many attempts. Please try again later.'),
});

// General-purpose limiter for non-auth API routes (items/requests), keyed by
// IP, so scraping/spam can't run unbounded even without the tighter auth caps.
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  handler: withViolationTracking('Too many requests. Please try again later.'),
});
