import express from 'express';
import {
  register,
  login,
  logout,
  refreshToken,
  getMe,
  updatePassword,
  forgotPassword,
  resetPassword,
} from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import {
  validateLogin,
  validateUser,
  handleValidationErrors,
} from '../middleware/validation.js';

const router = express.Router();

// Public routes
router.post('/register', validateUser(), handleValidationErrors, register);
router.post('/login', validateLogin(), handleValidationErrors, login);
router.post('/refresh-token', refreshToken);
router.post('/forgot-password', forgotPassword);
router.put('/reset-password/:resettoken', resetPassword);

// Protected routes
router.use(protect); // All routes after this middleware are protected

router.post('/logout', logout);
router.get('/me', getMe);
router.put('/password', updatePassword);

export default router;