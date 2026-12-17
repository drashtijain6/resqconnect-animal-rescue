import express from 'express';
import { verifyJWT } from '../middleware/auth.middleware.js';
import { Volunteer, Rescue } from '../models/index.js';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  getDashboardSummary,
  getNearbyAlerts,
  getAssignedCases,
  acceptCase,
  updateCaseStatus,
  getChartsData,
  getActivityFeed,
  updateVolunteerProfile,
  getVolunteerProfile,
  uploadProof,
  getRescueWithMedia
} from '../controllers/volunteerDashboard.controller.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '../uploads/proofs'));
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    // Allow images and videos
    if (file.mimetype.startsWith('image/') || file.mimetype.startsWith('video/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image and video files are allowed'), false);
    }
  }
});

const router = express.Router();

// simple test
router.get('/test', (req, res) => {
  res.send('Volunteer route working');
});

// GET /api/v1/volunteer/dashboard
// Protected - volunteer must be logged in
router.get('/dashboard', verifyJWT, async (req, res) => {
  try {
    const { id, role } = req.user;

    if (role !== 'volunteer') {
      return res.status(403).json({ status: 'error', message: 'Access restricted to volunteers' });
    }

    const volunteer = await Volunteer.findByPk(id, {
      attributes: ['id', 'full_name', 'email', 'phone', 'created_at']
    });

    if (!volunteer) {
      return res.status(404).json({ status: 'error', message: 'Volunteer not found' });
    }

    // Return some recent rescues for dashboard context (latest 10)
    const recentRescues = await Rescue.findAll({
      limit: 10,
      order: [['created_at', 'DESC']],
      attributes: ['id','category','description','severity','status','location_address','city','state','created_at']
    });

    return res.json({
      status: 'success',
      data: {
        volunteer,
        recentRescues
      }
    });
  } catch (err) {
    console.error('VOLUNTEER DASHBOARD ERROR:', err);
    return res.status(500).json({ status: 'error', message: 'Failed to fetch volunteer dashboard data' });
  }
});

// GET /api/v1/volunteer/summary - Dashboard summary with KPIs
router.get('/summary', verifyJWT, getDashboardSummary);

// GET /api/v1/volunteer/alerts/nearby - Nearby rescue alerts
router.get('/alerts/nearby', verifyJWT, getNearbyAlerts);

// GET /api/v1/volunteer/cases/assigned - My assigned cases
router.get('/cases/assigned', verifyJWT, getAssignedCases);

// POST /api/v1/volunteer/cases/:rescueId/accept - Accept a case
router.post('/cases/:rescueId/accept', verifyJWT, acceptCase);

// PATCH /api/v1/volunteer/cases/:rescueId/status - Update case status
router.patch('/cases/:rescueId/status', verifyJWT, updateCaseStatus);

// GET /api/v1/volunteer/charts - Charts data for analytics
router.get('/charts', verifyJWT, getChartsData);

// GET /api/v1/volunteer/activity - Activity feed
router.get('/activity', verifyJWT, getActivityFeed);

// GET /api/v1/volunteer/profile - Get volunteer profile
router.get('/profile', verifyJWT, getVolunteerProfile);

// PATCH /api/v1/volunteer/profile - Update volunteer profile/availability
router.patch('/profile', verifyJWT, updateVolunteerProfile);

// POST /api/v1/volunteer/cases/:rescueId/upload-proof - Upload proof for rescue case
router.post('/cases/:rescueId/upload-proof', verifyJWT, upload.single('proof'), uploadProof);

// GET /api/v1/volunteer/cases/:rescueId/details - Get rescue case with media
router.get('/cases/:rescueId/details', verifyJWT, getRescueWithMedia);

// GET /api/v1/volunteer/list
// Protected - only NGO or admin can view volunteer list
router.get('/list', verifyJWT, async (req, res) => {
  try {
    const { role } = req.user;

    if (role !== 'ngo' && role !== 'admin') {
      return res.status(403).json({ status: 'error', message: 'Access restricted' });
    }

    const volunteers = await Volunteer.findAll({
      attributes: ['id', 'full_name', 'email', 'phone', 'created_at']
    });

    return res.json({ status: 'success', data: { volunteers } });
  } catch (err) {
    console.error('VOLUNTEER LIST ERROR:', err);
    return res.status(500).json({ status: 'error', message: 'Failed to fetch volunteers' });
  }
});

export default router;
