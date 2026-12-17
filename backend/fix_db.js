import 'dotenv/config';
import { sequelize } from './models/index.js';

async function fixData() {
  try {
    await sequelize.authenticate();
    console.log("Database connected for fix...");

    // 1. Check if status column exists in rescues
    const [columns] = await sequelize.query("DESCRIBE rescues");
    const hasStatus = columns.map(c => c.Field).includes('status');

    if (hasStatus) {
      console.log("Updating invalid statuses in rescues...");
      await sequelize.query("UPDATE rescues SET status = 'New' WHERE status NOT IN ('New', 'Under Review', 'Assigned', 'In Progress', 'Resolved', 'Closed')");
      console.log("Rescues table updated.");
    }

    // 2. Check if severity column exists in rescues (to avoid similar issues)
    const hasSeverity = columns.map(c => c.Field).includes('severity');
    if (hasSeverity) {
      console.log("Updating invalid severities in rescues...");
      await sequelize.query("UPDATE rescues SET severity = 'Medium' WHERE severity NOT IN ('Low', 'Medium', 'High', 'Critical')");
      console.log("Severities updated.");
    }

    console.log("Data migration complete. Ready for sync.");
  } catch (err) {
    console.error("Migration error:", err.message);
  } finally {
    process.exit();
  }
}

fixData();
