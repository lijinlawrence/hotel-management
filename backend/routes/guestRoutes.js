import express from 'express';
import {
  getGuests,
  getGuest,
  createGuest,
  updateGuest,
  deleteGuest,
  addGuestNote,
  updateGuestPreferences,
  getGuestStats,
  searchGuests,
  updateGuestStats,
} from '../controllers/guestController.js';
import { protect, authorize, checkPermission } from '../middleware/auth.js';
import {
  validateGuest,
  validateObjectId,
  validatePagination,
  validateSearch,
  validateSort,
  handleValidationErrors,
} from '../middleware/validation.js';

const router = express.Router();

// All routes are protected
router.use(protect);

// Public guest routes (for staff)
router.get(
  '/',
  validatePagination(),
  validateSearch(),
  validateSort(['firstName', 'lastName', 'email', 'vipLevel', 'createdAt']),
  handleValidationErrors,
  getGuests
);

router.get('/search', searchGuests);
router.get('/stats', checkPermission('Guests', 'Read'), getGuestStats);

router.get(
  '/:id',
  validateObjectId(),
  handleValidationErrors,
  getGuest
);

// Staff routes
router.post(
  '/',
  checkPermission('Guests', 'Create'),
  validateGuest(),
  handleValidationErrors,
  createGuest
);

router.put(
  '/:id',
  checkPermission('Guests', 'Update'),
  validateObjectId(),
  validateGuest(),
  handleValidationErrors,
  updateGuest
);

router.post(
  '/:id/notes',
  validateObjectId(),
  handleValidationErrors,
  addGuestNote
);

router.put(
  '/:id/preferences',
  validateObjectId(),
  handleValidationErrors,
  updateGuestPreferences
);

router.post(
  '/:id/update-stats',
  validateObjectId(),
  handleValidationErrors,
  updateGuestStats
);

// Admin only routes
router.delete(
  '/:id',
  authorize('Admin', 'Super Admin'),
  validateObjectId(),
  handleValidationErrors,
  deleteGuest
);

export default router;