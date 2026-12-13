import { Router } from 'express';
import {
  register,
  login,
  googleLogin,
  logout,
  getMe,
  forgotPassword,
  resetPassword,
  importGuestProgress,
} from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { handleValidationErrors } from '../middleware/validate.js';
import {
  registerValidator,
  loginValidator,
  forgotPasswordValidator,
  resetPasswordValidator,
} from '../validators/authValidators.js';

const router = Router();

router.post('/register', registerValidator, handleValidationErrors, register);
router.post('/login', loginValidator, handleValidationErrors, login);
router.post('/google', googleLogin);
router.post('/logout', logout);
router.get('/me', protect, getMe);
router.post('/forgot-password', forgotPasswordValidator, handleValidationErrors, forgotPassword);
router.post('/reset-password', resetPasswordValidator, handleValidationErrors, resetPassword);
router.post('/import-guest', protect, importGuestProgress);

export default router;
