import { Router } from 'express';
import {
  register,
  login,
  verifyLoginOtp,
  logout,
  logoutAll,
  me,
  updateProfile,
  updateAvatar,
  forgotPassword,
  resetPassword,
} from '../controllers/authController.js';
import { requireUser } from '../middleware/currentUser.js';
import { imageUploadMiddleware } from '../middleware/imageUpload.js';
import {
  loginLimiter,
  loginOtpLimiter,
  registerLimiter,
  forgotPasswordLimiter,
  resetPasswordLimiter,
} from '../middleware/rateLimit.js';

const router = Router();

router.post('/register', registerLimiter, register);
router.post('/login', loginLimiter, login);
router.post('/login/verify-otp', loginOtpLimiter, verifyLoginOtp);
router.post('/logout', logout);
router.post('/logout-all', requireUser, logoutAll);
router.get('/me', me);
router.put('/me', requireUser, updateProfile);
// Avatar is a direct local file upload (multer/disk), never a server-side
// fetch of a client-supplied URL, so there is no SSRF surface here.
router.put('/me/avatar', requireUser, imageUploadMiddleware('avatar'), updateAvatar);
router.post('/forgot-password', forgotPasswordLimiter, forgotPassword);
router.post('/reset-password', resetPasswordLimiter, resetPassword);

export default router;
