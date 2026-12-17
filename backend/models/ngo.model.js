export default (sequelize, DataTypes) => {
  const NGO = sequelize.define(
    "NGO",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },

      organization_name: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },

      contact_person: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },

      email: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true,
      },

      phone: {
        type: DataTypes.STRING(15),
        allowNull: true,
      },

      password_hash: {
        type: DataTypes.STRING(255),
        allowNull: false,
        field: 'password_hash',
      },

      address: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      latitude: {
        type: DataTypes.DECIMAL(10, 6),
        allowNull: true,
      },

      longitude: {
        type: DataTypes.DECIMAL(10, 6),
        allowNull: true,
      },

      service_radius: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },

      status: {
        type: DataTypes.ENUM('pending', 'approved', 'rejected'),
        allowNull: true,
        defaultValue: 'pending',
      },
    },
    {
      tableName: "ngos",
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: false
    }
  );

  return NGO;
};

