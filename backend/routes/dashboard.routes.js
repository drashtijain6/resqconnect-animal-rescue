import express from 'express';
import { verifyJWT } from '../middleware/auth.middleware.js';
import { getSummary } from '../controllers/dashboard.controller.js';

const router = express.Router();

// @route   GET /api/ngo/dashboard/summary
// @desc    Get complete dashboard summary for NGO
// @access  Private (NGO only)
router.get('/summary', verifyJWT, getSummary);

export default router;
