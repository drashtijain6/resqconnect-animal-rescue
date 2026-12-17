import { Volunteer, Rescue, User, RescueMedia, RescueTimeline } from '../models/index.js';
import { Op } from 'sequelize';
import sequelize from '../config/database.js';

// Calculate distance between two points (Haversine formula)
const calculateDistance = (lat1, lng1, lat2, lng2) => {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng/2) * Math.sin(dLng/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

// Get volunteer dashboard summary
export const getDashboardSummary = async (req, res) => {
  try {
    const { id: volunteerId } = req.user;

    const volunteer = await Volunteer.findByPk(volunteerId);
    if (!volunteer) {
      return res.status(404).json({ status: 'error', message: 'Volunteer not found' });
    }

    // Get assigned cases
    const assignedCases = await Rescue.findAll({
      where: { assigned_volunteer_id: volunteerId },
      attributes: ['id', 'status', 'created_at']
    });

    // Get nearby cases (within service radius)
    const nearbyCases = await Rescue.findAll({
      where: {
        status: 'New',
        assigned_volunteer_id: null,
        location_lat: { [Op.not]: null },
        location_lng: { [Op.not]: null }
      },
      attributes: ['id', 'location_lat', 'location_lng', 'severity', 'created_at']
    });

    // Filter nearby cases by distance
    const nearbyFiltered = nearbyCases.filter(rescue => {
      if (!volunteer.location_lat || !volunteer.location_lng || !rescue.location_lat || !rescue.location_lng) {
        return false;
      }
      const distance = calculateDistance(
        volunteer.location_lat, volunteer.location_lng,
        rescue.location_lat, rescue.location_lng
      );
      return distance <= volunteer.service_radius_km;
    });

    // Calculate stats
    const stats = {
      assignedCases: assignedCases.length,
      inProgress: assignedCases.filter(r => r.status === 'In Progress').length,
      completedThisWeek: assignedCases.filter(r => 
        r.status === 'Resolved' && 
        new Date(r.updated_at) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
      ).length,
      nearbyUrgent: nearbyFiltered.filter(r => r.severity === 'Critical' || r.severity === 'High').length,
      avgResponseTime: 15, // Placeholder - calculate from actual data
      successRate: 92 // Placeholder - calculate from actual data
    };

    res.json({
      status: 'success',
      data: { volunteer, stats }
    });
  } catch (error) {
    console.error('Dashboard summary error:', error);
    res.status(500).json({ status: 'error', message: 'Failed to fetch dashboard summary' });
  }
};

// Get nearby rescue alerts
export const getNearbyAlerts = async (req, res) => {
  try {
    const { id: volunteerId } = req.user;

    const volunteer = await Volunteer.findByPk(volunteerId);
    if (!volunteer) {
      return res.status(404).json({ status: 'error', message: 'Volunteer not found' });
    }

    // Get unassigned cases within service radius
    const rescues = await Rescue.findAll({
      where: {
        status: 'New',
        assigned_volunteer_id: null,
        location_lat: { [Op.not]: null },
        location_lng: { [Op.not]: null }
      },
      include: [{
        model: User,
        as: 'reporter',
        attributes: ['full_name', 'phone']
      }],
      order: [
        ['severity', 'DESC'],
        ['created_at', 'DESC']
      ]
    });

    // Filter by distance and add distance calculation
    const nearbyRescues = rescues.map(rescue => {
      if (!volunteer.location_lat || !volunteer.location_lng || !rescue.location_lat || !rescue.location_lng) {
        return { ...rescue.toJSON(), distance: null };
      }
      
      const distance = calculateDistance(
        volunteer.location_lat, volunteer.location_lng,
        rescue.location_lat, rescue.location_lng
      );

      return {
        ...rescue.toJSON(),
        distance: Math.round(distance * 10) / 10
      };
    }).filter(rescue => rescue.distance !== null && rescue.distance <= volunteer.service_radius_km);

    res.json({
      status: 'success',
      data: { rescues: nearbyRescues }
    });
  } catch (error) {
    console.error('Nearby alerts error:', error);
    res.status(500).json({ status: 'error', message: 'Failed to fetch nearby alerts' });
  }
};

// Get assigned cases
export const getAssignedCases = async (req, res) => {
  try {
    const { id: volunteerId } = req.user;

    const rescues = await Rescue.findAll({
      where: { assigned_volunteer_id: volunteerId },
      include: [{
        model: User,
        as: 'reporter',
        attributes: ['full_name', 'phone']
      }],
      order: [['created_at', 'DESC']]
    });

    // Add distance calculation for volunteer's location
    const volunteer = await Volunteer.findByPk(volunteerId);
    const rescuesWithDistance = rescues.map(rescue => {
      if (!volunteer.location_lat || !volunteer.location_lng || !rescue.location_lat || !rescue.location_lng) {
        return { ...rescue.toJSON(), distance: null };
      }
      
      const distance = calculateDistance(
        volunteer.location_lat, volunteer.location_lng,
        rescue.location_lat, rescue.location_lng
      );

      return {
        ...rescue.toJSON(),
        distance: Math.round(distance * 10) / 10
      };
    });

    res.json({
      status: 'success',
      data: { rescues: rescuesWithDistance }
    });
  } catch (error) {
    console.error('Assigned cases error:', error);
    res.status(500).json({ status: 'error', message: 'Failed to fetch assigned cases' });
  }
};

// Accept a rescue case
export const acceptCase = async (req, res) => {
  try {
    const { id: volunteerId } = req.user;
    const { rescueId } = req.params;

    const rescue = await Rescue.findByPk(rescueId);
    if (!rescue) {
      return res.status(404).json({ status: 'error', message: 'Rescue case not found' });
    }

    if (rescue.assigned_volunteer_id) {
      return res.status(400).json({ status: 'error', message: 'Case already assigned' });
    }

    await rescue.update({
      assigned_volunteer_id: volunteerId,
      status: 'Assigned',
      updated_at: new Date()
    });

    // Create timeline entry
    await RescueTimeline.create({
      rescue_id: rescue.id,
      status: 'Assigned',
      timestamp: new Date()
    });

    // Emit socket event for real-time update
    const io = req.app.get('io');
    if (io) {
      // Notify the volunteer who accepted it
      io.to(`volunteer_${volunteerId}`).emit('case_assigned', {
        rescueId: rescue.id,
        timestamp: new Date()
      });
      // Notify all volunteers that the case is taken
      io.to('all_volunteers').emit('case_taken', {
        rescueId: rescue.id,
        assignedTo: volunteerId,
        timestamp: new Date()
      });
    }

    res.json({
      status: 'success',
      message: 'Case accepted successfully',
      data: { rescue }
    });
  } catch (error) {
    console.error('Accept case error:', error);
    res.status(500).json({ status: 'error', message: 'Failed to accept case' });
  }
};

// Update case status
export const updateCaseStatus = async (req, res) => {
  try {
    const { id: volunteerId } = req.user;
    const { rescueId } = req.params;
    const { status } = req.body;

    const rescue = await Rescue.findOne({
      where: { 
        id: rescueId,
        assigned_volunteer_id: volunteerId 
      }
    });

    if (!rescue) {
      return res.status(404).json({ status: 'error', message: 'Case not found or not assigned to you' });
    }

    const validStatuses = ['Assigned', 'In Progress', 'Reached', 'Secured', 'Resolved', 'Closed'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ status: 'error', message: 'Invalid status' });
    }

    const { successful, final_condition, shelter_name, remarks } = req.body;
    const updateData = {
      status,
      updated_at: new Date()
    };
    if (successful !== undefined) updateData.successful = successful;
    if (final_condition !== undefined) updateData.final_condition = final_condition;
    if (shelter_name !== undefined) updateData.shelter_name = shelter_name;
    if (remarks !== undefined) updateData.remarks = remarks;

    await rescue.update(updateData);

    // Create timeline entry
    await RescueTimeline.create({
      rescue_id: rescue.id,
      status,
      timestamp: new Date()
    });

    // Emit socket event for real-time update
    const io = req.app.get('io');
    if (io) {
      io.emit('case_status_update', {
        rescueId: rescue.id,
        status,
        volunteerId: volunteerId,
        timestamp: new Date()
      });
    }

    res.json({
      status: 'success',
      message: 'Case status updated successfully',
      data: { rescue }
    });
  } catch (error) {
    console.error('Update case status error:', error);
    res.status(500).json({ status: 'error', message: 'Failed to update case status' });
  }
};

// Get dashboard charts data
export const getChartsData = async (req, res) => {
  try {
    const { id: volunteerId } = req.user;

    // Weekly rescues (last 7 days)
    const weeklyRescues = await Rescue.findAll({
      where: { 
        assigned_volunteer_id: volunteerId,
        created_at: { [Op.gte]: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
      },
      attributes: ['created_at', 'status']
    });

    // Status breakdown
    const statusBreakdown = await Rescue.findAll({
      where: { assigned_volunteer_id: volunteerId },
      attributes: [
        'status',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: ['status']
    });

    // Animal types distribution
    const animalTypes = await Rescue.findAll({
      where: { assigned_volunteer_id: volunteerId },
      attributes: [
        'category',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: ['category']
    });

    // Monthly activity (last 6 months)
    const monthlyActivity = await Rescue.findAll({
      where: { 
        assigned_volunteer_id: volunteerId,
        created_at: { [Op.gte]: new Date(Date.now() - 6 * 30 * 24 * 60 * 60 * 1000) }
      },
      attributes: [
        [sequelize.fn('MONTH', sequelize.col('created_at')), 'month'],
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: [sequelize.fn('MONTH', sequelize.col('created_at'))]
    });

    res.json({
      status: 'success',
      data: {
        weeklyRescues,
        statusBreakdown,
        animalTypes,
        monthlyActivity
      }
    });
  } catch (error) {
    console.error('Charts data error:', error);
    res.status(500).json({ status: 'error', message: 'Failed to fetch charts data' });
  }
};

// Get activity feed
export const getActivityFeed = async (req, res) => {
  try {
    const { id: volunteerId } = req.user;

    const activities = await Rescue.findAll({
      where: { assigned_volunteer_id: volunteerId },
      attributes: ['id', 'description', 'status', 'created_at', 'updated_at', 'image_url'],
      order: [['updated_at', 'DESC']],
      limit: 20
    });

    const feed = activities.map(rescue => ({
      id: rescue.id,
      type: 'status_update',
      title: `Case ${rescue.status.toLowerCase().replace(' ', '_')}`,
      description: rescue.description,
      image: rescue.image_url,
      timestamp: rescue.updated_at,
      rescueId: rescue.id
    }));

    res.json({
      status: 'success',
      data: { feed }
    });
  } catch (error) {
    console.error('Activity feed error:', error);
    res.status(500).json({ status: 'error', message: 'Failed to fetch activity feed' });
  }
};

// Update volunteer profile/availability
export const updateVolunteerProfile = async (req, res) => {
  try {
    const { id: volunteerId } = req.user;
    const { availability, service_radius_km, location_lat, location_lng, skills, transport, first_aid_certified } = req.body;

    const volunteer = await Volunteer.findByPk(volunteerId);
    if (!volunteer) {
      return res.status(404).json({ status: 'error', message: 'Volunteer not found' });
    }

    const updateData = {};
    if (availability !== undefined) updateData.availability = availability;
    if (service_radius_km !== undefined) updateData.service_radius_km = service_radius_km;
    if (location_lat !== undefined) updateData.location_lat = location_lat;
    if (location_lng !== undefined) updateData.location_lng = location_lng;
    if (skills !== undefined) updateData.skills = skills;
    if (transport !== undefined) updateData.transport = transport;
    if (first_aid_certified !== undefined) updateData.first_aid_certified = first_aid_certified;

    await volunteer.update(updateData);

    res.json({
      status: 'success',
      message: 'Profile updated successfully',
      data: { volunteer }
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ status: 'error', message: 'Failed to update profile' });
  }
};

// Get volunteer profile
export const getVolunteerProfile = async (req, res) => {
  try {
    const { id: volunteerId } = req.user;

    const volunteer = await Volunteer.findByPk(volunteerId, {
      attributes: { exclude: ['password'] }
    });

    if (!volunteer) {
      return res.status(404).json({ status: 'error', message: 'Volunteer not found' });
    }

    res.json({
      status: 'success',
      data: { volunteer }
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ status: 'error', message: 'Failed to fetch profile' });
  }
};

// Upload proof for rescue case
export const uploadProof = async (req, res) => {
  try {
    const { id: volunteerId } = req.user;
    const { rescueId } = req.params;
    const { caption } = req.body;

    // Check if case is assigned to this volunteer
    const rescue = await Rescue.findOne({
      where: { 
        id: rescueId,
        assigned_volunteer_id: volunteerId 
      }
    });

    if (!rescue) {
      return res.status(404).json({ status: 'error', message: 'Case not found or not assigned to you' });
    }

    if (!req.file) {
      return res.status(400).json({ status: 'error', message: 'No file uploaded' });
    }

    // Create media record
    const media = await RescueMedia.create({
      rescue_id: rescueId,
      uploaded_by: volunteerId,
      media_url: `/uploads/${req.file.filename}`,
      media_type: 'volunteer_proof',
      caption: caption || 'Proof of rescue',
      file_size: req.file.size,
      mime_type: req.file.mimetype,
      is_primary: false
    });

    // Emit socket event for real-time update
    req.app.get('io').emit('proof_uploaded', {
      rescueId: rescue.id,
      volunteerId: volunteerId,
      mediaUrl: media.media_url,
      timestamp: new Date()
    });

    res.json({
      status: 'success',
      message: 'Proof uploaded successfully',
      data: { media }
    });
  } catch (error) {
    console.error('Upload proof error:', error);
    res.status(500).json({ status: 'error', message: 'Failed to upload proof' });
  }
};

// Get rescue case with media
export const getRescueWithMedia = async (req, res) => {
  try {
    const { id: volunteerId } = req.user;
    const { rescueId } = req.params;

    const rescue = await Rescue.findOne({
      where: { 
        id: rescueId,
        assigned_volunteer_id: volunteerId 
      },
      include: [
        {
          model: User,
          as: 'reporter',
          attributes: ['full_name', 'phone', 'email']
        },
        {
          model: RescueMedia,
          include: [{
            model: User,
            as: 'uploader',
            attributes: ['full_name']
          }]
        },
        {
          model: RescueTimeline,
          as: 'timelines'
        }
      ]
    });

    if (!rescue) {
      return res.status(404).json({ status: 'error', message: 'Case not found or not assigned to you' });
    }

    res.json({
      status: 'success',
      data: { rescue }
    });
  } catch (error) {
    console.error('Get rescue with media error:', error);
    res.status(500).json({ status: 'error', message: 'Failed to fetch rescue details' });
  }
};
