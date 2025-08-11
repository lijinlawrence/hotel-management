import express from 'express';
import {
  getTasks,
  getTask,
  createTask,
  updateTask,
  deleteTask,
  startTask,
  completeTask,
  getDailySchedule,
  getTaskStats,
  assignTask,
  updateTaskPriority,
} from '../controllers/housekeepingController.js';
import { protect, authorize, checkPermission } from '../middleware/auth.js';
import {
  validateObjectId,
  validatePagination,
  validateSort,
  handleValidationErrors,
} from '../middleware/validation.js';

const router = express.Router();

// All routes are protected
router.use(protect);

// Public housekeeping routes (for staff)
router.get(
  '/',
  validatePagination(),
  validateSort(['scheduledDate', 'priority', 'status', 'createdAt']),
  handleValidationErrors,
  getTasks
);

router.get('/daily-schedule', getDailySchedule);
router.get('/stats', getTaskStats);

router.get(
  '/:id',
  validateObjectId(),
  handleValidationErrors,
  getTask
);

// Housekeeping staff routes
router.patch(
  '/:id/start',
  authorize('Housekeeping', 'Manager', 'Admin', 'Super Admin'),
  validateObjectId(),
  handleValidationErrors,
  startTask
);

router.patch(
  '/:id/complete',
  authorize('Housekeeping', 'Manager', 'Admin', 'Super Admin'),
  validateObjectId(),
  handleValidationErrors,
  completeTask
);

// Manager/Admin routes
router.post(
  '/',
  checkPermission('Housekeeping', 'Create'),
  handleValidationErrors,
  createTask
);

router.put(
  '/:id',
  checkPermission('Housekeeping', 'Update'),
  validateObjectId(),
  handleValidationErrors,
  updateTask
);

router.patch(
  '/:id/assign',
  checkPermission('Housekeeping', 'Update'),
  validateObjectId(),
  handleValidationErrors,
  assignTask
);

router.patch(
  '/:id/priority',
  checkPermission('Housekeeping', 'Update'),
  validateObjectId(),
  handleValidationErrors,
  updateTaskPriority
);

router.delete(
  '/:id',
  checkPermission('Housekeeping', 'Delete'),
  validateObjectId(),
  handleValidationErrors,
  deleteTask
);

export default router;