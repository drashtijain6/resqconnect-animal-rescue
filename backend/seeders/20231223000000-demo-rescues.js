'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const now = new Date();
    
    return queryInterface.bulkInsert('rescues', [
      {
        species: 'Pigeon',
        category: 'bird',
        description: 'Found with injured wing near the park',
        severity: 'high',
        status: 'reported',
        image_url: 'https://images.unsplash.com/photo-1522926193341-e04ffdabbd28?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60',
        distance: 2.3,
        location_address: 'Central Park, New York',
        location_lat: 40.785091,
        location_lng: -73.968285,
        created_at: now,
        updated_at: now
      },
      {
        species: 'Crow',
        category: 'bird',
        description: 'Unable to fly, found near the lake',
        severity: 'medium',
        status: 'in_transit',
        image_url: 'https://images.unsplash.com/photo-1572402230267-d8f3c5d5bdea?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60',
        distance: 5.8,
        location_address: 'Prospect Park, Brooklyn',
        location_lat: 40.6602,
        location_lng: -73.9690,
        created_at: now,
        updated_at: now
      },
      {
        species: 'Parrot',
        category: 'bird',
        description: 'Domestic parrot found, seems lost',
        severity: 'high',
        status: 'reported',
        image_url: 'https://images.unsplash.com/photo-1518946222227-364f22132616?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60',
        distance: 9.5,
        location_address: 'Battery Park, Manhattan',
        location_lat: 40.7033,
        location_lng: -74.0170,
        created_at: now,
        updated_at: now
      }
    ], {});
  },

  down: async (queryInterface, Sequelize) => {
    return queryInterface.bulkDelete('rescues', null, {});
  }
};
