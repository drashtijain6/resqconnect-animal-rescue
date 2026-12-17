export default (sequelize, DataTypes) => {
  const RescueTimeline = sequelize.define(
    "RescueTimeline",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      rescue_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        field: 'rescue_id',
      },
      status: {
        type: DataTypes.STRING(50),
        allowNull: false,
      },
      timestamp: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
    },
    {
      tableName: "rescue_timelines",
      timestamps: false,
    }
  );

  return RescueTimeline;
};
