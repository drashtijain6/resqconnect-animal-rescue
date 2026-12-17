export default (sequelize, DataTypes) => {
  const Resource = sequelize.define(
    "Resource",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      name: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },
      category: {
        type: DataTypes.ENUM("Food", "Water", "Medicine", "Blankets", "Pet Supplies", "Transport", "Shelter", "First Aid", "Rescue Equipment", "Other"),
        allowNull: false,
      },
      quantity: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
      unit: {
        type: DataTypes.STRING(32),
        allowNull: false,
      },
      minimum_threshold: {
        type: DataTypes.INTEGER,
        defaultValue: 5,
      },
      status: {
        type: DataTypes.ENUM("Available", "Low Stock", "Out of Stock"),
        defaultValue: "Available",
      },
      ngo_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
    },
    {
      tableName: "resources",
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at'
    }
  );

  return Resource;
};
