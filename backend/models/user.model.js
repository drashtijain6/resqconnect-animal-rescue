export default (sequelize, DataTypes) => {
  const User = sequelize.define(
    "User",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },

      full_name: {
        type: DataTypes.STRING,
        allowNull: false,
      },

      email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },

      phone: {
        type: DataTypes.STRING,
        allowNull: true,
      },

      password_hash: {
        type: DataTypes.STRING,
        allowNull: true,
      },

      auth_provider: {
        type: DataTypes.ENUM("local", "google"),
        allowNull: false,
        defaultValue: "local"
      },
      
      google_id: {
        type: DataTypes.STRING,
        allowNull: true
      },

      role: {
        type: DataTypes.ENUM("citizen", "ngo", "volunteer", "admin"),
        allowNull: false,
        defaultValue: "citizen",
      },
    },
    {
      tableName: "users",
      timestamps: false
    }
  );

  return User;
};
