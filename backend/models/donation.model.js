export default (sequelize, DataTypes) => {
  const Donation = sequelize.define(
    "Donation",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      donor_name: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
      },
      donation_type: {
        type: DataTypes.ENUM("Money", "Food", "Medicine", "Supplies"),
        allowNull: false,
      },
      status: {
        type: DataTypes.ENUM("Pending", "Completed", "Refunded"),
        defaultValue: "Completed",
      },
      date: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
      note: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      ngo_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
    },
    {
      tableName: "donations",
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at'
    }
  );

  return Donation;
};
