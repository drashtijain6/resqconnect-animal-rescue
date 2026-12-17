export default (sequelize, DataTypes) => {
  const RescueMedia = sequelize.define(
    "RescueMedia",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },

      rescue_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: 'rescues',
          key: 'id'
        }
      },

      uploaded_by: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id'
        }
      },

      media_url: {
        type: DataTypes.STRING,
        allowNull: false,
      },

      media_type: {
        type: DataTypes.ENUM('citizen_report', 'volunteer_proof', 'ngo_document'),
        allowNull: false,
        defaultValue: 'citizen_report',
      },

      caption: {
        type: DataTypes.STRING,
        allowNull: true,
      },

      file_size: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },

      mime_type: {
        type: DataTypes.STRING,
        allowNull: true,
      },

      is_primary: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },

      created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
    },
    {
      tableName: "rescue_media",
      timestamps: false,
    }
  );

  return RescueMedia;
};
