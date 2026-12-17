import { DataTypes, Sequelize } from 'sequelize';
import sequelize from '../config/database.js';

import UserModel from './user.model.js';
import RescueModel from './rescue.model.js';
import NGOModel from './ngo.model.js';
import VolunteerModel from './volunteer.model.js';
import DonationModel from './donation.model.js';
import ResourceModel from './resource.model.js';
import ActivityLogModel from './activity_log.model.js';
import RescueMediaModel from './rescueMedia.model.js';
import RescueTimelineModel from './rescue_timeline.model.js';

// Initialize models ONCE
const User = UserModel(sequelize, DataTypes);
const Rescue = RescueModel;
Rescue.initModel(sequelize);
const NGO = NGOModel(sequelize, DataTypes);
const Volunteer = VolunteerModel(sequelize, DataTypes);
const Donation = DonationModel(sequelize, DataTypes);
const Resource = ResourceModel(sequelize, DataTypes);
const ActivityLog = ActivityLogModel(sequelize, DataTypes);
const RescueMedia = RescueMediaModel(sequelize, DataTypes);
const RescueTimeline = RescueTimelineModel(sequelize, DataTypes);

// Setup associations
NGO.hasMany(Rescue, { foreignKey: 'ngo_id' });
Rescue.belongsTo(NGO, { foreignKey: 'ngo_id' });

NGO.hasMany(Volunteer, { foreignKey: 'ngo_id' });
Volunteer.belongsTo(NGO, { foreignKey: 'ngo_id' });

NGO.hasMany(Donation, { foreignKey: 'ngo_id' });
Donation.belongsTo(NGO, { foreignKey: 'ngo_id' });

// Rescue associations
User.hasMany(Rescue, { foreignKey: 'reported_by', as: 'reportedRescues' });
Rescue.belongsTo(User, { foreignKey: 'reported_by', as: 'reporter' });

Volunteer.hasMany(Rescue, { foreignKey: 'assigned_volunteer_id' });
Rescue.belongsTo(Volunteer, { foreignKey: 'assigned_volunteer_id' });

// Rescue Media associations
Rescue.hasMany(RescueMedia, { foreignKey: 'rescue_id' });
RescueMedia.belongsTo(Rescue, { foreignKey: 'rescue_id' });

User.hasMany(RescueMedia, { foreignKey: 'uploaded_by' });
RescueMedia.belongsTo(User, { foreignKey: 'uploaded_by', as: 'uploader' });

NGO.hasMany(Resource, { foreignKey: 'ngo_id' });
Resource.belongsTo(NGO, { foreignKey: 'ngo_id' });

NGO.hasMany(ActivityLog, { foreignKey: 'ngo_id' });
ActivityLog.belongsTo(NGO, { foreignKey: 'ngo_id' });

Rescue.hasMany(RescueTimeline, { foreignKey: 'rescue_id', as: 'timelines' });
RescueTimeline.belongsTo(Rescue, { foreignKey: 'rescue_id' });

const models = {
  User,
  Rescue,
  NGO,
  Volunteer,
  Donation,
  Resource,
  ActivityLog,
  RescueMedia,
  RescueTimeline
};

export { sequelize, User, Rescue, NGO, Volunteer, Donation, Resource, ActivityLog, RescueMedia, RescueTimeline };
export default models;


