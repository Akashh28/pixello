import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { isAdmin } from '../middleware/role.js';
import {
  getAllUsers,
  toggleUserStatus,
  getUserById,
} from '../controllers/admin/users.controller.js';
import {
  getVerifications,
  updateVerification,
} from '../controllers/admin/verifications.controller.js';
import {
  getReports,
  exportReports,
} from '../controllers/admin/reports.controller.js';
import {
  getAnalytics,
} from '../controllers/admin/analytics.controller.js';

const router = Router();

// Admin middleware - all routes require admin role
router.use(protect, isAdmin);

// Users Management
router.get('/users', getAllUsers);
router.get('/users/:id', getUserById);
router.patch('/users/:id', toggleUserStatus);

// Verifications Management
router.get('/verifications', getVerifications);
router.patch('/verifications/:id', updateVerification);

// Reports
router.get('/reports', getReports);
router.get('/reports/export', exportReports);

// Analytics
router.get('/analytics', getAnalytics);

export default router;