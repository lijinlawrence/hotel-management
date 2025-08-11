import express from 'express';
import {
  getUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser,
  updateUserPermissions,
  updateUserStatus,
  getUserStats,
  resetUserPassword,
  getUsersByRole,
  updateProfile,
} from '../controllers/userController.js';
import { protect, authorize, checkPermission } from '../middleware/auth.js';
import {
  validateUser,
  validateObjectId,
  validatePagination,
  validateSearch,
  validateSort,
  handleValidationErrors,
} from '../middleware/validation.js';

const router = express.Router();

// All routes are protected
router.use(protect);

// Profile routes (accessible by all authenticated users)
router.put('/profile', updateProfile);

// Public user routes (for managers/admins)
router.get(
  '/',
  checkPermission('Users', 'Read'),
  validatePagination(),
  validateSearch(),
  validateSort(['firstName', 'lastName', 'email', 'role', 'createdAt']),
  handleValidationErrors,
  getUsers
);

router.get('/stats', checkPermission('Users', 'Read'), getUserStats);
router.get('/role/:role', getUsersByRole);

router.get(
  '/:id',
  checkPermission('Users', 'Read'),
  validateObjectId(),
  handleValidationErrors,
  getUser
);

// Admin/Super Admin routes
router.post(
  '/',
  checkPermission('Users', 'Create'),
  validateUser(),
  handleValidationErrors,
  createUser
);

router.put(
  '/:id',
  checkPermission('Users', 'Update'),
  validateObjectId(),
  handleValidationErrors,
  updateUser
);

router.patch(
  '/:id/status',
  checkPermission('Users', 'Update'),
  validateObjectId(),
  handleValidationErrors,
  updateUserStatus
);

router.post(
  '/:id/reset-password',
  checkPermission('Users', 'Update'),
  validateObjectId(),
  handleValidationErrors,
  resetUserPassword
);

// Super Admin only routes
router.delete(
  '/:id',
  authorize('Super Admin'),
  validateObjectId(),
  handleValidationErrors,
  deleteUser
);

router.put(
  '/:id/permissions',
  authorize('Super Admin'),
  validateObjectId(),
  handleValidationErrors,
  updateUserPermissions
);

export default router;