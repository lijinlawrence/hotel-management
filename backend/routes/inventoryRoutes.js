import express from 'express';
import {
  getInventoryItems,
  getInventoryItem,
  createInventoryItem,
  updateInventoryItem,
  deleteInventoryItem,
  addStock,
  consumeStock,
  adjustStock,
  getLowStockItems,
  getInventoryValueByCategory,
  acknowledgeAlert,
} from '../controllers/inventoryController.js';
import { protect, checkPermission } from '../middleware/auth.js';
import {
  validateObjectId,
  validatePagination,
  validateSearch,
  validateSort,
  handleValidationErrors,
} from '../middleware/validation.js';

const router = express.Router();

// All routes are protected
router.use(protect);

// Public inventory routes (for staff)
router.get(
  '/',
  validatePagination(),
  validateSearch(),
  validateSort(['name', 'category', 'currentStock', 'createdAt']),
  handleValidationErrors,
  getInventoryItems
);

router.get('/low-stock', getLowStockItems);
router.get('/value-by-category', getInventoryValueByCategory);

router.get(
  '/:id',
  validateObjectId(),
  handleValidationErrors,
  getInventoryItem
);

// Staff routes
router.post(
  '/:id/add-stock',
  checkPermission('Inventory', 'Update'),
  validateObjectId(),
  handleValidationErrors,
  addStock
);

router.post(
  '/:id/consume-stock',
  checkPermission('Inventory', 'Update'),
  validateObjectId(),
  handleValidationErrors,
  consumeStock
);

router.post(
  '/:id/adjust-stock',
  checkPermission('Inventory', 'Update'),
  validateObjectId(),
  handleValidationErrors,
  adjustStock
);

router.patch(
  '/:id/alerts/:alertId/acknowledge',
  validateObjectId(),
  handleValidationErrors,
  acknowledgeAlert
);

// Manager/Admin routes
router.post(
  '/',
  checkPermission('Inventory', 'Create'),
  handleValidationErrors,
  createInventoryItem
);

router.put(
  '/:id',
  checkPermission('Inventory', 'Update'),
  validateObjectId(),
  handleValidationErrors,
  updateInventoryItem
);

router.delete(
  '/:id',
  checkPermission('Inventory', 'Delete'),
  validateObjectId(),
  handleValidationErrors,
  deleteInventoryItem
);

export default router;