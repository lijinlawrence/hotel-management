import express from 'express';
import {
  getRooms,
  getRoom,
  createRoom,
  updateRoom,
  deleteRoom,
  checkAvailability,
  updateRoomStatus,
  addMaintenanceNote,
} from '../controllers/roomController.js';
import { protect, checkPermission } from '../middleware/auth.js';
import {
  validateRoom,
  validateObjectId,
  validatePagination,
  validateSort,
  handleValidationErrors,
} from '../middleware/validation.js';

const router = express.Router();

// All routes are protected
router.use(protect);

// Public room routes (for staff)
router.get(
  '/',
  validatePagination(),
  validateSort(['roomNumber', 'roomType', 'floor', 'basePrice', 'createdAt']),
  handleValidationErrors,
  getRooms
);

router.get('/availability', checkAvailability);

router.get(
  '/:id',
  validateObjectId(),
  handleValidationErrors,
  getRoom
);

// Staff routes
router.patch(
  '/:id/status',
  checkPermission('Rooms', 'Update'),
  validateObjectId(),
  handleValidationErrors,
  updateRoomStatus
);

router.post(
  '/:id/maintenance',
  validateObjectId(),
  handleValidationErrors,
  addMaintenanceNote
);

// Admin/Manager only routes
router.post(
  '/',
  checkPermission('Rooms', 'Create'),
  validateRoom(),
  handleValidationErrors,
  createRoom
);

router.put(
  '/:id',
  checkPermission('Rooms', 'Update'),
  validateObjectId(),
  validateRoom(),
  handleValidationErrors,
  updateRoom
);

router.delete(
  '/:id',
  checkPermission('Rooms', 'Delete'),
  validateObjectId(),
  handleValidationErrors,
  deleteRoom
);

export default router;