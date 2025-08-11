import express from 'express';
import {
  getHotels,
  getHotel,
  createHotel,
  updateHotel,
  deleteHotel,
  getHotelStats,
  uploadHotelImages,
} from '../controllers/hotelController.js';
import { protect, authorize, checkPermission } from '../middleware/auth.js';
import {
  validateHotel,
  validateObjectId,
  validatePagination,
  validateSearch,
  validateSort,
  handleValidationErrors,
} from '../middleware/validation.js';

const router = express.Router();

// All routes are protected
router.use(protect);

// Public hotel routes (for staff)
router.get(
  '/',
  validatePagination(),
  validateSearch(),
  validateSort(['name', 'category', 'starRating', 'createdAt']),
  handleValidationErrors,
  getHotels
);

router.get('/stats', checkPermission('Hotels', 'Read'), getHotelStats);

router.get(
  '/:id',
  validateObjectId(),
  handleValidationErrors,
  getHotel
);

// Admin/Manager only routes
router.post(
  '/',
  checkPermission('Hotels', 'Create'),
  validateHotel(),
  handleValidationErrors,
  createHotel
);

router.put(
  '/:id',
  checkPermission('Hotels', 'Update'),
  validateObjectId(),
  validateHotel(),
  handleValidationErrors,
  updateHotel
);

router.delete(
  '/:id',
  authorize('Super Admin'),
  validateObjectId(),
  handleValidationErrors,
  deleteHotel
);

router.post(
  '/:id/images',
  checkPermission('Hotels', 'Update'),
  validateObjectId(),
  handleValidationErrors,
  uploadHotelImages
);

export default router;