import express from 'express';
import {
  getInvoices,
  getInvoice,
  createInvoice,
  updateInvoice,
  deleteInvoice,
  addPayment,
  voidPayment,
  refundPayment,
  getRevenueStats,
  getOverdueInvoices,
  sendInvoiceEmail,
} from '../controllers/billingController.js';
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

// Invoice routes
router.get(
  '/invoices',
  checkPermission('Billing', 'Read'),
  validatePagination(),
  validateSort(['createdAt', 'issueDate', 'dueDate', 'totalAmount']),
  handleValidationErrors,
  getInvoices
);

router.get('/invoices/overdue', getOverdueInvoices);
router.get('/revenue/stats', getRevenueStats);

router.get(
  '/invoices/:id',
  checkPermission('Billing', 'Read'),
  validateObjectId(),
  handleValidationErrors,
  getInvoice
);

router.post(
  '/invoices',
  checkPermission('Billing', 'Create'),
  handleValidationErrors,
  createInvoice
);

router.put(
  '/invoices/:id',
  checkPermission('Billing', 'Update'),
  validateObjectId(),
  handleValidationErrors,
  updateInvoice
);

router.post(
  '/invoices/:id/send',
  validateObjectId(),
  handleValidationErrors,
  sendInvoiceEmail
);

// Payment routes
router.post(
  '/invoices/:id/payments',
  checkPermission('Billing', 'Update'),
  validateObjectId(),
  handleValidationErrors,
  addPayment
);

router.patch(
  '/invoices/:id/payments/:paymentId/void',
  authorize('Admin', 'Super Admin'),
  validateObjectId(),
  handleValidationErrors,
  voidPayment
);

router.post(
  '/invoices/:id/payments/:paymentId/refund',
  authorize('Admin', 'Super Admin'),
  validateObjectId(),
  handleValidationErrors,
  refundPayment
);

// Admin only routes
router.delete(
  '/invoices/:id',
  authorize('Admin', 'Super Admin'),
  validateObjectId(),
  handleValidationErrors,
  deleteInvoice
);

export default router;