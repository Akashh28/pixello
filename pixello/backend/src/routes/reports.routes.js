import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import {
  createReport,
  getReports,
  getReportById,
  updateReportStatus,
  deleteReport,
} from '../controllers/reports.controller.js';

const router = Router();

// Protected routes - all report routes require authentication
router.use(protect);

// Public reports - any authenticated user can submit
router.post('/', createReport);

// Admin routes for managing reports
router.get('/admin', protect, getReports);
router.get('/admin/:id', protect, getReportById);
router.patch('/admin/:id', protect, updateReportStatus);
router.delete('/admin/:id', protect, deleteReport);

export default router;