import express from 'express';
import {
  getDashboardStats,
  getOccupancyReport,
  getRevenueReport,
  getGuestReport,
  getRoomStatusReport,
  getHousekeepingReport,
  getInventoryReport,
  getStaffPerformanceReport,
  exportReport,
} from '../controllers/reportController.js';
import { protect, checkPermission } from '../middleware/auth.js';
import { handleValidationErrors } from '../middleware/validation.js';

const router = express.Router();

// All routes are protected
router.use(protect);

// Dashboard and general reports
router.get('/dashboard', getDashboardStats);

// Specific reports
router.get(
  '/occupancy',
  checkPermission('Reports', 'Read'),
  handleValidationErrors,
  getOccupancyReport
);

router.get(
  '/revenue',
  checkPermission('Reports', 'Read'),
  handleValidationErrors,
  getRevenueReport
);

router.get(
  '/guests',
  checkPermission('Reports', 'Read'),
  handleValidationErrors,
  getGuestReport
);

router.get(
  '/room-status',
  checkPermission('Reports', 'Read'),
  handleValidationErrors,
  getRoomStatusReport
);

router.get(
  '/housekeeping',
  checkPermission('Reports', 'Read'),
  handleValidationErrors,
  getHousekeepingReport
);

router.get(
  '/inventory',
  checkPermission('Reports', 'Read'),
  handleValidationErrors,
  getInventoryReport
);

router.get(
  '/staff-performance',
  checkPermission('Reports', 'Read'),
  handleValidationErrors,
  getStaffPerformanceReport
);

// Export functionality
router.post(
  '/export',
  checkPermission('Reports', 'Export'),
  handleValidationErrors,
  exportReport
);

export default router;