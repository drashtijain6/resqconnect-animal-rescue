const { exec } = require('child_process');
const config = require('./config');

const env = process.env.NODE_ENV || 'development';
const dbConfig = config[env];

// Create the database URL
const dbUrl = `postgres://${dbConfig.username}:${dbConfig.password}@${dbConfig.host}:${dbConfig.port}/postgres`;

console.log('Creating database...');

// Create the database using createdb command
exec(`createdb -h ${dbConfig.host} -p ${dbConfig.port} -U ${dbConfig.username} ${dbConfig.database}`, (error, stdout, stderr) => {
  if (error) {
    if (error.message.includes('already exists')) {
      console.log(`Database '${dbConfig.database}' already exists.`);
      process.exit(0);
    }
    console.error('Error creating database:', error.message);
    process.exit(1);
  }
  console.log(`Database '${dbConfig.database}' created successfully.`);
  process.exit(0);
});
