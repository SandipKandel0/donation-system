// Verifies a Google reCAPTCHA v2 token server-side before allowing registration.
// Requires RECAPTCHA_SECRET in .env (get a site/secret key pair from
// https://www.google.com/recaptcha/admin). Without it configured, this fails
// closed in production and is skipped (with a warning) in development so
// local/testing environments aren't blocked before keys are set up.
export async function verifyRecaptcha(token, remoteIp) {
  const secret = process.env.RECAPTCHA_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === 'production') {
      return { success: false, reason: 'CAPTCHA is not configured' };
    }
    console.warn('RECAPTCHA_SECRET not set — skipping CAPTCHA verification in development');
    return { success: true };
  }
  if (!token) {
    return { success: false, reason: 'Missing CAPTCHA token' };
  }

  const params = new URLSearchParams({ secret, response: token });
  if (remoteIp) params.append('remoteip', remoteIp);

  const resp = await fetch('https://www.google.com/recaptcha/api/siteverify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params,
  });
  const data = await resp.json();
  return data.success ? { success: true } : { success: false, reason: 'CAPTCHA verification failed' };
}
