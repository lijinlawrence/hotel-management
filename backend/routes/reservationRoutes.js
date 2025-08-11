import express from 'express';
import {
  getReservations,
  getReservation,
  createReservation,
  updateReservation,
  cancelReservation,
  checkInGuest,
  checkOutGuest,
  addService,
  getTodayArrivals,
  getTodayDepartures,
  getOccupancyRate,
} from '../controllers/reservationController.js';
import { protect, authorize, checkPermission } from '../middleware/auth.js';
import {
  validateReservation,
  validateObjectId,
  validatePagination,
  validateSort,
  handleValidationErrors,
} from '../middleware/validation.js';

const router = express.Router();

// All routes are protected
router.use(protect);

// Public reservation routes (for staff)
router.get(
  '/',
  validatePagination(),
  validateSort(['createdAt', 'checkInDate', 'checkOutDate', 'status']),
  handleValidationErrors,
  getReservations
);

router.get('/arrivals/today', getTodayArrivals);
router.get('/departures/today', getTodayDepartures);
router.get('/occupancy', getOccupancyRate);

router.get(
  '/:id',
  validateObjectId(),
  handleValidationErrors,
  getReservation
);

// Staff routes
router.post(
  '/',
  checkPermission('Reservations', 'Create'),
  validateReservation(),
  handleValidationErrors,
  createReservation
);

router.put(
  '/:id',
  checkPermission('Reservations', 'Update'),
  validateObjectId(),
  validateReservation(),
  handleValidationErrors,
  updateReservation
);

router.patch(
  '/:id/cancel',
  checkPermission('Reservations', 'Update'),
  validateObjectId(),
  handleValidationErrors,
  cancelReservation
);

// Front desk routes
router.patch(
  '/:id/checkin',
  authorize('Front Desk', 'Manager', 'Admin', 'Super Admin'),
  validateObjectId(),
  handleValidationErrors,
  checkInGuest
);

router.patch(
  '/:id/checkout',
  authorize('Front Desk', 'Manager', 'Admin', 'Super Admin'),
  validateObjectId(),
  handleValidationErrors,
  checkOutGuest
);

router.post(
  '/:id/services',
  validateObjectId(),
  handleValidationErrors,
  addService
);

export default router;