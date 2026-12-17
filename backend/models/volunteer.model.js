export default (sequelize, DataTypes) => {
  const Volunteer = sequelize.define(
    "Volunteer",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },

      full_name: {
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

      password: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },

      status: {
        type: DataTypes.ENUM("Pending", "Approved", "Active", "Assigned", "Inactive"),
        defaultValue: "Pending",
      },

      availability: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },

      service_radius_km: {
        type: DataTypes.INTEGER,
        defaultValue: 10,
      },

      location_lat: {
        type: DataTypes.FLOAT,
        allowNull: true,
      },

      location_lng: {
        type: DataTypes.FLOAT,
        allowNull: true,
      },

      skills: {
        type: DataTypes.JSON,
        defaultValue: [],
      },

      transport: {
        type: DataTypes.STRING,
        allowNull: true,
      },

      first_aid_certified: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },

      ngo_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
    },
    {
      tableName: "volunteers",
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: false
    }
  );

  return Volunteer;
};

