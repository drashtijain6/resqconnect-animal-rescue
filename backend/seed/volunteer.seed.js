import bcrypt from 'bcryptjs';
import { Volunteer, User } from '../models/index.js';

const seedVolunteer = async () => {
  try {
    // Create a test user with volunteer role
    const hashedPassword = await bcrypt.hash('password123', 10);
    
    const user = await User.create({
      full_name: 'John Doe',
      email: 'john@volunteer.com',
      phone: '+91-9876543210',
      password_hash: hashedPassword,
      role: 'volunteer',
      auth_provider: 'local'
    });

    // Create volunteer profile
    const volunteer = await Volunteer.create({
      full_name: 'John Doe',
      email: 'john@volunteer.com',
      phone: '+91-9876543210',
      password: hashedPassword,
      status: 'Active',
      availability: true,
      service_radius_km: 15,
      location_lat: 12.9716,
      location_lng: 77.5946,
      skills: ['First Aid', 'Animal Handling'],
      transport: 'Bike',
      first_aid_certified: true
    });

    console.log('✅ Test volunteer created successfully');
    console.log('📧 Email: john@volunteer.com');
    console.log('🔑 Password: password123');
    console.log('🆔 User ID:', user.id);
    console.log('🆔 Volunteer ID:', volunteer.id);

  } catch (error) {
    console.error('❌ Error seeding volunteer:', error);
  }
};

// Run the seed
seedVolunteer().then(() => {
  console.log('🌱 Volunteer seeding completed');
  process.exit(0);
}).catch(error => {
  console.error('💥 Volunteer seeding failed:', error);
  process.exit(1);
});
