import { Op } from 'sequelize';
import { Rescue, Volunteer, Donation, Resource, ActivityLog, NGO, sequelize } from '../models/index.js';

export const getDashboardSummary = async (ngoId) => {
  const now = new Date();
  const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  // 1. NGO Profile
  const ngo = await NGO.findByPk(ngoId, {
    attributes: ['organization_name', 'email', 'address']
  });

  // 2. Summary Stats (KPIs)
  const activeCasesCount = await Rescue.count({
    where: { ngo_id: ngoId, status: { [Op.notIn]: ['Resolved', 'Closed'] } }
  });

  const urgentCasesCount = await Rescue.count({
    where: { ngo_id: ngoId, severity: { [Op.in]: ['High', 'Critical'] }, status: { [Op.notIn]: ['Resolved', 'Closed'] } }
  });

  const availableVolunteersCount = await Volunteer.count({
    where: { ngo_id: ngoId, status: 'Active' }
  });

  const monthlyDonations = await Donation.sum('amount', {
    where: { ngo_id: ngoId, date: { [Op.gte]: firstDayOfMonth }, status: 'Completed', donation_type: 'Money' }
  }) || 0;

  const resolvedThisMonthCount = await Rescue.count({
    where: { ngo_id: ngoId, status: 'Resolved', updated_at: { [Op.gte]: firstDayOfMonth } }
  });

  const lowStockResourcesCount = await Resource.count({
    where: { ngo_id: ngoId, status: 'Low Stock' }
  });

  // 3. Notifications/Priorities
  const pendingVolunteerApprovals = await Volunteer.count({
    where: { ngo_id: ngoId, status: 'Pending' }
  });

  const urgentUnassignedCases = await Rescue.count({
    where: { ngo_id: ngoId, severity: 'Critical', status: 'New' }
  });

  // 4. Urgent Cases (Top 5)
  const urgentCases = await Rescue.findAll({
    where: { ngo_id: ngoId, status: { [Op.in]: ['New', 'Under Review', 'Assigned', 'In Progress'] } },
    order: [
      ['severity', 'DESC'],
      ['created_at', 'ASC']
    ],
    limit: 5
  });

  // 5. Activity Feed (Latest 6)
  const activityFeed = await ActivityLog.findAll({
    where: { ngo_id: ngoId },
    order: [['created_at', 'DESC']],
    limit: 6
  });

  // 6. Low Stock Resources
  const lowStockResources = await Resource.findAll({
    where: { ngo_id: ngoId, status: { [Op.in]: ['Low Stock', 'Out of Stock'] } },
    limit: 5
  });

  // 7. Today's Priorities (Calculated)
  const todaysPriorities = [];
  if (urgentUnassignedCases > 0) {
    todaysPriorities.push({
      type: 'URGENT_CASE',
      message: `${urgentUnassignedCases} critical rescue cases need immediate assignment.`,
      severity: 'Critical'
    });
  }
  if (pendingVolunteerApprovals > 0) {
    todaysPriorities.push({
      type: 'PENDING_VOLUNTEER',
      message: `${pendingVolunteerApprovals} volunteers are pending approval.`,
      severity: 'Warning'
    });
  }
  if (lowStockResourcesCount > 0) {
    todaysPriorities.push({
      type: 'LOW_STOCK',
      message: `${lowStockResourcesCount} resource items are low on stock.`,
      severity: 'Warning'
    });
  }

  // 8. Analytics (Mocked for V1 logic, but structured)
  // Donation Trends (Monthly for chart)
  const donationTrend = [
    { name: 'Oct', amount: 4500 },
    { name: 'Nov', amount: 3200 },
    { name: 'Dec', amount: 5800 },
    { name: 'Jan', amount: 4100 },
    { name: 'Feb', amount: 7200 },
    { name: 'Mar', amount: monthlyDonations }
  ];

  // Resource Distribution
  const resourceDistribution = await Resource.findAll({
    where: { ngo_id: ngoId },
    attributes: ['category', [sequelize.fn('SUM', sequelize.col('quantity')), 'total_quantity']],
    group: ['category']
  });

  return {
    ngo,
    summary: {
      activeCases: activeCasesCount,
      urgentCases: urgentCasesCount,
      volunteersAvailable: availableVolunteersCount,
      monthlyDonations,
      lowStockAlerts: lowStockResourcesCount,
      resolvedThisMonth: resolvedThisMonthCount
    },
    notifications: {
      unreadCount: pendingVolunteerApprovals + urgentUnassignedCases + lowStockResourcesCount,
      pendingVolunteerApprovals,
      urgentUnassignedCases
    },
    urgentCases,
    todaysPriorities,
    activityFeed,
    lowStockResources,
    donationTrend,
    resourceDistribution
  };
};
