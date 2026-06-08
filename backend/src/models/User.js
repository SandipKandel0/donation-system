import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: ['donor', 'receiver', 'admin'],
      default: 'donor',
    },
    phone: { type: String, default: '' },
    address: { type: String, default: '' },
    // Filename only (served from /uploads); never a user-supplied remote URL,
    // so setting an avatar never triggers a server-side fetch (no SSRF vector).
    avatar: { type: String, default: '' },
    resetCodeHash: { type: String, select: false },
    resetCodeExpires: { type: Date, select: false },
    // Email OTP (2FA) issued after password is verified at login; the auth
    // cookie is only issued once this second factor is also confirmed.
    loginOtpHash: { type: String, select: false },
    loginOtpExpires: { type: Date, select: false },
    // Per-account lockout, in addition to the IP-keyed rate limiter, so a
    // distributed password-spraying attack against one account is also bounded.
    failedLoginAttempts: { type: Number, default: 0, select: false },
    lockUntil: { type: Date, select: false },
    // Last N password hashes, checked on reset so a user can't cycle back to a
    // recently-used password.
    passwordHistory: { type: [String], default: [], select: false },
    passwordLastChangedAt: { type: Date, default: Date.now, select: false },
    // Bumped on logout-all-devices and password reset so previously-issued
    // JWTs stop being accepted, even though they haven't naturally expired yet.
    tokenVersion: { type: Number, default: 0, select: false },
  },
  { timestamps: true }
);

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  this.passwordLastChangedAt = new Date();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

export default mongoose.model('User', userSchema);
