'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('rescues', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      species: {
        type: Sequelize.STRING,
        allowNull: false
      },
      category: {
        type: Sequelize.ENUM('bird', 'mammal', 'reptile', 'amphibian', 'other'),
        allowNull: false
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: false
      },
      severity: {
        type: Sequelize.ENUM('low', 'medium', 'high', 'critical'),
        allowNull: false,
        defaultValue: 'medium'
      },
      status: {
        type: Sequelize.ENUM('reported', 'in_progress', 'in_transit', 'completed', 'cancelled'),
        allowNull: false,
        defaultValue: 'reported'
      },
      image_url: {
        type: Sequelize.STRING,
        allowNull: true
      },
      distance: {
        type: Sequelize.FLOAT,
        defaultValue: 0
      },
      location_address: {
        type: Sequelize.STRING,
        allowNull: false
      },
      location_lat: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      location_lng: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      created_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updated_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      }
    });

    // Add indexes for better query performance
    await queryInterface.addIndex('rescues', ['status']);
    await queryInterface.addIndex('rescues', ['category']);
    await queryInterface.addIndex('rescues', ['severity']);
    await queryInterface.addIndex('rescues', ['location_lat', 'location_lng']);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('rescues');
  }
};
