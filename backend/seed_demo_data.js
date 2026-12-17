import 'dotenv/config';
import { sequelize, NGO, User, Volunteer, Rescue, Donation, Resource, ActivityLog } from './models/index.js';
import bcrypt from 'bcryptjs';

async function seedData() {
  try {
    await sequelize.authenticate();
    console.log("Database connected for seeding...");

    // 1. Get or Create an NGO
    let ngo = await NGO.findOne();
    if (!ngo) {
        ngo = await NGO.create({
            organization_name: "PawCare Rescue Intl",
            email: "contact@pawcare.org",
            password: await bcrypt.hash("ngo123", 10),
            address: "123 Animal Lane, Mumbai",
            registration_number: "NGO-12345",
            phone: "9876543210",
            status: "Active"
        });
        console.log("Created demo NGO:", ngo.organization_name);
    }

    const ngoId = ngo.id;

    // 2. Create some Volunteers
    const volunteersData = [
        { full_name: "Amit Sharma", email: "amit@example.com", phone: "9898989898", password: await bcrypt.hash("pass123", 10), status: "Pending", ngo_id: ngoId },
        { full_name: "Sneha Kapoor", email: "sneha@example.com", phone: "9797979797", password: await bcrypt.hash("pass123", 10), status: "Approved", ngo_id: ngoId },
        { full_name: "Raj Malhotra", email: "raj@example.com", phone: "9696969696", password: await bcrypt.hash("pass123", 10), status: "Active", ngo_id: ngoId }
    ];

    for (const v of volunteersData) {
        await Volunteer.findOrCreate({ where: { email: v.email }, defaults: v });
    }
    console.log("Seeded demo volunteers.");

    // 3. Create some Rescue Cases
    const rescuesData = [
        { species: "Dog", category: "Injury", severity: "Critical", status: "New", location: "Andheri West", description: "Fractured leg, needs immediate surgery", ngo_id: ngoId },
        { species: "Cat", category: "Medical", severity: "High", status: "Under Review", location: "Bandra East", description: "Severe dehydration and skin infection", ngo_id: ngoId },
        { species: "Bird", category: "Rescue", severity: "Medium", status: "Assigned", location: "Juhu", description: "Entangled in kite string", ngo_id: ngoId }
    ];

    for (const r of rescuesData) {
        await Rescue.create(r);
    }
    console.log("Seeded demo rescues.");

    // 4. Create some Donations (Real time reflection)
    const donationsData = [
        { donor_name: "John Doe", donor_email: "john@example.com", amount: 5000, donation_type: "Money", date: new Date(), status: "Completed", ngo_id: ngoId },
        { donor_name: "Jane Smith", donor_email: "jane@example.com", amount: 2500, donation_type: "Money", date: new Date(), status: "Completed", ngo_id: ngoId }
    ];

    for (const d of donationsData) {
        await Donation.create(d);
    }
    console.log("Seeded demo donations.");

    // 5. Create some Activity Logs
    const logsData = [
        { action_type: "New Rescue", message: "Critical dog rescue reported in Andheri", entity_type: "Rescue", ngo_id: ngoId, severity: "Critical" },
        { action_type: "Volunteer Joined", message: "Amit Sharma registered as a volunteer", entity_type: "Volunteer", ngo_id: ngoId, severity: "Info" },
        { action_type: "Donation Received", message: "Received ₹5000 donation from John Doe", entity_type: "Donation", ngo_id: ngoId, severity: "Info" }
    ];

    for (const l of logsData) {
        await ActivityLog.create(l);
    }
    console.log("Seeded demo activity logs.");

    console.log("\n✅ Seeding complete! Database is now mission-ready.");
  } catch (err) {
    console.error("Seeding error:", err.message);
  } finally {
    process.exit();
  }
}

seedData();
