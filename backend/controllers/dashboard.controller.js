import * as dashboardService from '../services/dashboard.service.js';

export const getSummary = async (req, res) => {
  try {
    const ngoId = req.user.id;
    const role = req.user.role;

    if (role !== 'ngo') {
      return res.status(403).json({
        status: 'error',
        message: 'Access restricted to NGOs'
      });
    }

    const summary = await dashboardService.getDashboardSummary(ngoId);

    return res.status(200).json({
      status: 'success',
      data: summary
    });
  } catch (error) {
    console.error('Dashboard Error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to fetch dashboard summary',
      error: error.message
    });
  }
};
