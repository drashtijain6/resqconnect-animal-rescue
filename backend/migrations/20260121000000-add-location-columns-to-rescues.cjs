'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Skip - columns already exist from initial migration
    // This migration is deprecated but kept for consistency
  },

  down: async (queryInterface, Sequelize) => {
    // No-op
  },
};
