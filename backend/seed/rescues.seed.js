require('dotenv').config();
const mongoose = require('mongoose');
const Rescue = require('../models/Rescue');

// Sample rescue data that matches the frontend mock data
const mockRescues = [
  {
    species: 'Pigeon',
    category: 'bird',
    description: 'Found with injured wing near the park',
    severity: 'high',
    status: 'reported',
    location: {
      address: 'Central Park, New York',
      coordinates: { lat: 40.785091, lng: -73.968285 }
    },
    imageUrl: 'https://images.unsplash.com/photo-1522926193341-e04ffdabbd28?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60',
    distance: 2.3
  },
  {
    species: 'Crow',
    category: 'bird',
    description: 'Unable to fly, found near the lake',
    severity: 'medium',
    status: 'in_transit',
    location: {
      address: 'Prospect Park, Brooklyn',
      coordinates: { lat: 40.6602, lng: -73.9690 }
    },
    imageUrl: 'https://images.unsplash.com/photo-1572402230267-d8f3c5d5bdea?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60',
    distance: 5.8
  },
  {
    species: 'Parrot',
    category: 'bird',
    description: 'Domestic parrot found, seems lost',
    severity: 'high',
    status: 'reported',
    location: {
      address: 'Battery Park, Manhattan',
      coordinates: { lat: 40.7033, lng: -74.0170 }
    },
    imageUrl: 'https://images.unsplash.com/photo-1518946222227-364f22132616?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60',
    distance: 9.5
  }
];

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ngo-rescue', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('Connected to MongoDB for seeding...'))
.catch(err => {
  console.error('MongoDB connection error:', err);
  process.exit(1);
});

// Clear existing data and seed new data
const seedDatabase = async () => {
  try {
    // Clear existing data
    await Rescue.deleteMany({});
    console.log('Cleared existing rescue data');

    // Insert mock data
    const createdRescues = await Rescue.insertMany(mockRescues);
    console.log(`Successfully seeded ${createdRescues.length} rescues`);
    
    // Exit the process
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

// Run the seed function
seedDatabase();
