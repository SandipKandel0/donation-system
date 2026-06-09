const COMMON_WEAK_PASSWORDS = new Set([
  'password', 'password1', 'password123', '12345678', '123456789',
  'qwertyui', 'qwerty123', 'letmein1', 'admin123', 'welcome1', 'iloveyou1',
]);

export const PASSWORD_HISTORY_SIZE = 5;
export const PASSWORD_MAX_AGE_MS = 90 * 24 * 60 * 60 * 1000; // 90 days

// Complexity + personal-info + common-password checks, plus a 0-4 strength
// score purely for UI feedback (not itself a pass/fail gate).
export function validatePasswordPolicy(password, { name = '', email = '' } = {}) {
  const errors = [];
  const pwd = password || '';

  if (pwd.length < 8) {
    errors.push('Password must be at least 8 characters');
  }

  const hasLower = /[a-z]/.test(pwd);
  const hasUpper = /[A-Z]/.test(pwd);
  const hasDigit = /\d/.test(pwd);
  const hasSymbol = /[^A-Za-z0-9]/.test(pwd);
  const classesMet = [hasLower, hasUpper, hasDigit, hasSymbol].filter(Boolean).length;
  if (classesMet < 3) {
    errors.push('Password must include at least 3 of: lowercase, uppercase, number, symbol');
  }

  const lowerPwd = pwd.toLowerCase();
  const nameTokens = name.toLowerCase().split(/\s+/).filter((t) => t.length >= 3);
  const emailLocal = email.split('@')[0]?.toLowerCase() || '';
  const personalTokens = [...nameTokens, emailLocal].filter((t) => t.length >= 3);
  if (personalTokens.some((t) => lowerPwd.includes(t))) {
    errors.push('Password must not contain your name or email');
  }

  if (COMMON_WEAK_PASSWORDS.has(lowerPwd)) {
    errors.push('Password is too common, choose a less predictable one');
  }

  let score = 0;
  if (pwd.length >= 8) score++;
  if (pwd.length >= 12) score++;
  if (classesMet >= 3) score++;
  if (classesMet === 4 && pwd.length >= 12) score++;
  const strength = ['very weak', 'weak', 'fair', 'good', 'strong'][score];

  return { valid: errors.length === 0, errors, strength, score };
}

// Checks a candidate plaintext password against the user's current hash and
// their last PASSWORD_HISTORY_SIZE hashes, so a reset can't reuse a recent password.
export async function isPasswordReused(user, candidatePassword, bcrypt) {
  const hashesToCheck = [user.password, ...(user.passwordHistory || [])].filter(Boolean);
  for (const hash of hashesToCheck) {
    if (await bcrypt.compare(candidatePassword, hash)) return true;
  }
  return false;
}
