import { Model, DataTypes } from "sequelize";

export default class Rescue extends Model {
  static initModel(sequelize) {
    Rescue.init(
      {
        id: {
          type: DataTypes.INTEGER,
          autoIncrement: true,
          primaryKey: true,
        },

        species: {
          type: DataTypes.STRING,
          allowNull: true,
        },

        category: {
          type: DataTypes.STRING,
          allowNull: false,
        },

        description: {
          type: DataTypes.TEXT,
          allowNull: false,
        },

        severity: {
          type: DataTypes.ENUM("Low", "Medium", "High", "Critical"),
          allowNull: false,
        },

        status: {
          type: DataTypes.ENUM("New", "Under Review", "Assigned", "In Progress", "Reached", "Secured", "Resolved", "Closed"),
          defaultValue: "New",
        },

        image_url: {
          type: DataTypes.STRING,
        },

        location_address: {
          type: DataTypes.STRING,
          field: 'location_address',
        },

        area: {
          type: DataTypes.STRING,
        },

        city: {
          type: DataTypes.STRING,
        },

        state: {
          type: DataTypes.STRING,
        },

        pincode: {
          type: DataTypes.STRING,
        },

        location_lat: {
          type: DataTypes.FLOAT,
          field: 'location_lat',
        },

        location_lng: {
          type: DataTypes.FLOAT,
          field: 'location_lng',
        },

        distance: {
          type: DataTypes.FLOAT,
          defaultValue: 0,
        },

        reported_by: {
          type: DataTypes.INTEGER,
        },

        assigned_volunteer_id: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },

        ngo_id: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },

        successful: {
          type: DataTypes.BOOLEAN,
          allowNull: true,
        },

        final_condition: {
          type: DataTypes.STRING,
          allowNull: true,
          field: 'final_condition',
        },

        shelter_name: {
          type: DataTypes.STRING,
          allowNull: true,
          field: 'shelter_name',
        },

        remarks: {
          type: DataTypes.TEXT,
          allowNull: true,
        },
      },
      {
        sequelize,
        modelName: "Rescue",
        tableName: "rescues",
        underscored: true,
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
      }
    );

    return Rescue;
  }
}
