import { sequelize } from './models/index.js';

async function testDatabase() {
  try {
    // Test if ngo_id columns exist
    const [rescueResult] = await sequelize.query(`
      DESCRIBE rescues
    `);
    
    const [volunteerResult] = await sequelize.query(`
      DESCRIBE volunteers
    `);
    
    console.log('Rescues table columns:');
    rescueResult.forEach(col => console.log(`- ${col.Field}: ${col.Type}`));
    
    console.log('\nVolunteers table columns:');
    volunteerResult.forEach(col => console.log(`- ${col.Field}: ${col.Type}`));
    
    // Check if ngo_id exists in both tables
    const rescueHasNgoId = rescueResult.some(col => col.Field === 'ngo_id');
    const volunteerHasNgoId = volunteerResult.some(col => col.Field === 'ngo_id');
    
    console.log(`\nRescues table has ngo_id: ${rescueHasNgoId}`);
    console.log(`Volunteers table has ngo_id: ${volunteerHasNgoId}`);
    
    process.exit(0);
  } catch (error) {
    console.error('Database test error:', error);
    process.exit(1);
  }
}

testDatabase();
