import express from 'express';
import { verifyJWT } from '../middleware/auth.middleware.js';
import { NGO, Rescue } from '../models/index.js';
import { getNgoProfile } from '../controllers/ngo.controller.js';
import auth from '../middleware/auth.middleware.js';





const router = express.Router();


// test route
router.get('/test', (req, res) => {
  res.send('NGO route working');
});

// profile route
router.get('/profile', auth, getNgoProfile);

// GET /api/v1/ngo/dashboard
// Protected - NGO must be logged in (verifyJWT provides decoded token with id and role)
router.get('/dashboard', verifyJWT, async (req, res) => {
  try {
    // decoded token contains id and role
    const { id, role } = req.user;

    if (role !== 'ngo') {
      return res.status(403).json({ status: 'error', message: 'Access restricted to NGOs' });
    }

    const ngo = await NGO.findByPk(id, {
      attributes: ['id', 'organization_name', 'contact_person', 'email', 'phone', 'address', 'latitude', 'longitude', 'service_radius', 'status', 'created_at']
    });

    if (!ngo) {
      return res.status(404).json({ status: 'error', message: 'NGO not found' });
    }

    // Recent rescues (latest 10)
    const recentRescues = await Rescue.findAll({
      limit: 10,
      order: [['created_at', 'DESC']],
      attributes: ['id','category','description','severity','status','location_address','city','state','created_at']
    });

    return res.json({
      status: 'success',
      data: {
        ngo,
        recentRescues
      }
    });
  } catch (err) {
    console.error('NGO DASHBOARD ERROR:', err);
    return res.status(500).json({ status: 'error', message: 'Failed to fetch dashboard data' });
  }
});

export default router;
