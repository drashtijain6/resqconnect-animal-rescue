import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';

dotenv.config();

// Read from .env
const {
  DB_USER,
  DB_PASSWORD,
  DB_NAME,
  DB_HOST,
  DB_PORT
} = process.env;

// Connect WITHOUT selecting a database
const sequelize = new Sequelize(
  '',
  DB_USER,
  DB_PASSWORD,
  {
    host: DB_HOST,
    port: DB_PORT,
    dialect: 'mysql',
    logging: console.log
  }
);

async function setupDatabase() {
  try {
    /* 1. Create database */
    await sequelize.query(
      `CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\`;`
    );
    console.log(`Database '${DB_NAME}' created or already exists.`);

    /* 2. Select database */
    await sequelize.query(`USE \`${DB_NAME}\`;`);

    /* 3. USERS table */
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        full_name VARCHAR(100) NOT NULL,
        email VARCHAR(100) NOT NULL UNIQUE,
        phone VARCHAR(15),
        password_hash VARCHAR(255) NOT NULL,
        role ENUM('citizen', 'ngo', 'volunteer') NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    /* 4. CITIZENS table */
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS citizens (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );
    `);

    /* 5. VOLUNTEERS table */
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS volunteers (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        availability BOOLEAN DEFAULT TRUE,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );
    `);

    /* 6. NGOS table */

    console.log('All tables created successfully in database:', DB_NAME);

    await sequelize.close();
    process.exit(0);
  } catch (error) {
    console.error('Database setup failed:', error);
    await sequelize.close();
    process.exit(1);
  }
}

setupDatabase();
