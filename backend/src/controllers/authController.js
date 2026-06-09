import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { issueAuthCookie, clearAuthCookie } from '../utils/token.js';
import { sendResetCodeEmail, sendLoginOtpEmail } from '../utils/mailer.js';
import { verifyRecaptcha } from '../utils/captcha.js';
import {
  validatePasswordPolicy,
  isPasswordReused,
  PASSWORD_HISTORY_SIZE,
  PASSWORD_MAX_AGE_MS,
} from '../utils/passwordPolicy.js';

const RESET_CODE_TTL_MS = 10 * 60 * 1000;
const LOGIN_OTP_TTL_MS = 5 * 60 * 1000;
const MAX_FAILED_LOGIN_ATTEMPTS = 5;
const ACCOUNT_LOCK_MS = 15 * 60 * 1000;

function hashResetCode(code) {
  return crypto.createHash('sha256').update(code).digest('hex');
}

function generateSixDigitCode() {
  return String(crypto.randomInt(0, 1000000)).padStart(6, '0');
}

export async function register(req, res) {
  try {
    const { name, email, password, role, phone, address, captchaToken } = req.body;
    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !name ||
      !email ||
      !password
    ) {
      return res.status(400).json({ message: 'name, email and password are required' });
    }
    const captcha = await verifyRecaptcha(captchaToken, req.ip);
    if (!captcha.success) {
      return res.status(400).json({ message: captcha.reason || 'CAPTCHA verification failed' });
    }
    const policy = validatePasswordPolicy(password, { name, email });
    if (!policy.valid) {
      return res.status(400).json({ message: policy.errors[0], errors: policy.errors });
    }
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: 'Email already registered' });
    }
    const user = await User.create({
      name,
      email,
      password,
      role: role === 'receiver' ? 'receiver' : 'donor',
      phone,
      address,
    });
    res.status(201).json({ ...safeUser(user), passwordStrength: policy.strength });
  } catch (err) {
    res.status(500).json({ message: 'Registration failed' });
  }
}

export async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'email and password are required' });
    }
    if (typeof email !== 'string' || typeof password !== 'string') {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    const user = await User.findOne({ email: email.toLowerCase() }).select(
      '+password +failedLoginAttempts +lockUntil +passwordLastChangedAt'
    );

    
    if (user && user.lockUntil && user.lockUntil.getTime() > Date.now()) {
      return res.status(423).json({ message: 'Account temporarily locked due to repeated failed logins. Try again later.' });
    }

    const valid = user && (await user.comparePassword(password || ''));
    if (!valid) {
      if (user) {
        user.failedLoginAttempts = (user.failedLoginAttempts || 0) + 1;
        if (user.failedLoginAttempts >= MAX_FAILED_LOGIN_ATTEMPTS) {
          user.lockUntil = new Date(Date.now() + ACCOUNT_LOCK_MS);
          user.failedLoginAttempts = 0;
        }
        await user.save();
      }
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (user.failedLoginAttempts || user.lockUntil) {
      user.failedLoginAttempts = 0;
      user.lockUntil = undefined;
    }

    // Password is correct, but the session isn't issued yet: a second factor
    // (emailed one-time code) is required before the auth cookie is set.
    const code = generateSixDigitCode();
    user.loginOtpHash = hashResetCode(code);
    user.loginOtpExpires = new Date(Date.now() + LOGIN_OTP_TTL_MS);
    await user.save();
    await sendLoginOtpEmail(user.email, code);

    res.json({ otpRequired: true, email: user.email, message: 'Enter the code sent to your email to finish logging in.' });
  } catch (err) {
    res.status(500).json({ message: 'Login failed' });
  }
}

export async function verifyLoginOtp(req, res) {
  try {
    const { email, code } = req.body;
    if (typeof email !== 'string' || typeof code !== 'string' || !email || !code) {
      return res.status(400).json({ message: 'email and code are required' });
    }
    const user = await User.findOne({ email: email.toLowerCase() }).select(
      '+loginOtpHash +loginOtpExpires +tokenVersion +passwordLastChangedAt'
    );
    const valid =
      user &&
      user.loginOtpHash &&
      user.loginOtpExpires &&
      user.loginOtpExpires.getTime() > Date.now() &&
      user.loginOtpHash === hashResetCode(code);
    if (!valid) {
      return res.status(400).json({ message: 'Invalid or expired code' });
    }
    user.loginOtpHash = undefined;
    user.loginOtpExpires = undefined;
    await user.save();

    issueAuthCookie(res, user, req);
    res.json(safeUser(user));
  } catch (err) {
    res.status(500).json({ message: 'Verification failed' });
  }
}

export async function logoutAll(req, res) {
  req.user.tokenVersion = (req.user.tokenVersion || 0) + 1;
  await req.user.save();
  clearAuthCookie(res);
  res.json({ message: 'Logged out of all devices' });
}

export async function logout(req, res) {
  clearAuthCookie(res);
  res.json({ message: 'Logged out' });
}

export async function me(req, res) {
  if (!req.user) return res.status(401).json({ message: 'Not logged in' });
  res.json(safeUser(req.user));
}

export async function updateProfile(req, res) {
  try {
    const { name, email, phone, address } = req.body;
    if (typeof name !== 'string' || typeof email !== 'string' || !name || !email) {
      return res.status(400).json({ message: 'name and email are required' });
    }
    const existing = await User.findOne({ email: email.toLowerCase(), _id: { $ne: req.user._id } });
    if (existing) {
      return res.status(409).json({ message: 'Email already in use' });
    }
    req.user.name = name;
    req.user.email = email;
    req.user.phone = phone || '';
    req.user.address = address || '';
    await req.user.save();
    res.json(safeUser(req.user));
  } catch (err) {
    res.status(500).json({ message: 'Update failed' });
  }
}

export async function forgotPassword(req, res) {
  try {
    const { email } = req.body;
    if (typeof email !== 'string' || !email) {
      return res.status(400).json({ message: 'Email is required' });
    }
    const user = await User.findOne({ email: email.toLowerCase() });
    // Always respond the same way whether or not the account exists,
    // so this endpoint can't be used to enumerate registered emails.
    if (user) {
      const code = String(crypto.randomInt(0, 1000000)).padStart(6, '0');
      user.resetCodeHash = hashResetCode(code);
      user.resetCodeExpires = new Date(Date.now() + RESET_CODE_TTL_MS);
      await user.save();
      await sendResetCodeEmail(user.email, code);
    }
    res.json({ message: 'If that email is registered, a reset code has been sent.' });
  } catch (err) {
    console.error('forgotPassword error:', err);
    res.status(500).json({ message: 'Could not process request' });
  }
}

export async function resetPassword(req, res) {
  try {
    const { email, code, password } = req.body;
    if (
      typeof email !== 'string' ||
      typeof code !== 'string' ||
      typeof password !== 'string' ||
      !email ||
      !code ||
      !password
    ) {
      return res.status(400).json({ message: 'email, code and password are required' });
    }
    const user = await User.findOne({ email: email.toLowerCase() }).select(
      '+resetCodeHash +resetCodeExpires +password +passwordHistory +tokenVersion'
    );
    const valid =
      user &&
      user.resetCodeHash &&
      user.resetCodeExpires &&
      user.resetCodeExpires.getTime() > Date.now() &&
      user.resetCodeHash === hashResetCode(code);
    if (!valid) {
      return res.status(400).json({ message: 'Invalid or expired code' });
    }

    const policy = validatePasswordPolicy(password, { name: user.name, email: user.email });
    if (!policy.valid) {
      return res.status(400).json({ message: policy.errors[0], errors: policy.errors });
    }
    if (await isPasswordReused(user, password, bcrypt)) {
      return res.status(400).json({ message: 'That password was used recently. Choose a different one.' });
    }

    user.passwordHistory = [user.password, ...(user.passwordHistory || [])].slice(
      0,
      PASSWORD_HISTORY_SIZE
    );
    user.password = password;
    user.resetCodeHash = undefined;
    user.resetCodeExpires = undefined;
    // Invalidates any session issued before this reset (e.g. an attacker who
    // had a stolen token loses access the moment the real owner resets).
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    await user.save();
    res.json({ message: 'Password reset successfully', passwordStrength: policy.strength });
  } catch (err) {
    res.status(500).json({ message: 'Could not reset password' });
  }
}

export async function updateAvatar(req, res) {
  if (!req.file) {
    return res.status(400).json({ message: 'Image file is required' });
  }
  req.user.avatar = req.file.filename;
  await req.user.save();
  res.json(safeUser(req.user));
}

function safeUser(user) {
  const passwordAgeDays = user.passwordLastChangedAt
    ? Math.floor((Date.now() - user.passwordLastChangedAt.getTime()) / (24 * 60 * 60 * 1000))
    : null;
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone,
    address: user.address,
    avatar: user.avatar,
    // Rotation prompt for the frontend to show a "please change your password" banner.
    passwordExpired: passwordAgeDays !== null && passwordAgeDays * 24 * 60 * 60 * 1000 > PASSWORD_MAX_AGE_MS,
    passwordAgeDays,
  };
}
