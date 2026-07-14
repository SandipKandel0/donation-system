// Persistent IP blocking on top of the rolling-window rate limiters: an IP
// that keeps tripping a rate limit gets hard-blocked for longer, instead of
// just waiting out the limiter's window and trying again immediately.
// In-memory store — resets on restart; fine for a single-instance deployment,
// swap for a shared store (Redis) if you scale to multiple instances.

const allowlist = new Set(
  (process.env.IP_ALLOWLIST || '')
    .split(',')
    .map((ip) => ip.trim())
    .filter(Boolean)
);

const VIOLATION_WINDOW_MS = 60 * 60 * 1000; // 1h
const MAX_VIOLATIONS = 3;
const BLOCK_DURATION_MS = 60 * 60 * 1000; // 1h

const violations = new Map(); // ip -> { count, windowStart, blockedUntil }

export function ipGuard(req, res, next) {
  const ip = req.ip;
  if (allowlist.has(ip)) return next();

  const entry = violations.get(ip);
  if (entry && entry.blockedUntil && entry.blockedUntil > Date.now()) {
    return res.status(403).json({ message: 'Your network has been temporarily blocked due to repeated abuse.' });
  }
  next();
}

export function recordViolation(ip) {
  if (allowlist.has(ip)) return;
  const now = Date.now();
  let entry = violations.get(ip);
  if (!entry || now - entry.windowStart > VIOLATION_WINDOW_MS) {
    entry = { count: 0, windowStart: now, blockedUntil: null };
  }
  entry.count += 1;
  if (entry.count >= MAX_VIOLATIONS) {
    entry.blockedUntil = now + BLOCK_DURATION_MS;
  }
  violations.set(ip, entry);
}
