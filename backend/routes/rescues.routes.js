import express from 'express';
import { Rescue } from '../models/index.js';
import { Op } from 'sequelize';
import { verifyJWT } from "../middleware/verifyJWT.js";
import multer from "multer";
import path from "path";
import { generateRescueReport } from "../utils/generateRescueReport.js";
import { fileURLToPath } from "url";
import fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// Get all rescues with filtering
router.get("/", verifyJWT, async (req, res) => {
  try {
    const rescues = await Rescue.findAll({
      order: [["created_at", "DESC"]],
    });

    return res.status(200).json({
      status: "success",
      data: rescues,
    });
  } catch (error) {
    console.error("FETCH RESCUES ERROR 👉", error);
    return res.status(500).json({
      status: "error",
      message: error.message
    });
  }
});

// Get a single rescue by ID
router.get("/:id", verifyJWT, async (req, res) => {
  try {
    const { User } = await import('../models/index.js');
    const rescue = await Rescue.findByPk(req.params.id, {
      include: [
        {
          model: User,
          as: 'reporter',
          attributes: ['id', 'full_name', 'email', 'phone']
        }
      ]
    });
    
    if (!rescue) {
      return res.status(404).json({
        status: "error",
        message: "Rescue not found"
      });
    }

    return res.status(200).json({
      status: "success",
      data: rescue,
    });
  } catch (error) {
    console.error("FETCH RESCUE ERROR 👉", error);
    return res.status(500).json({
      status: "error",
      message: error.message
    });
  }
});


const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Go up one directory from routes to get to backend root
    const uploadsDir = path.join(__dirname, "..", "uploads");
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    // Generate unique filename: rescue_TIMESTAMP_RANDOM.ext
    const ext = path.extname(file.originalname);
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    const filename = `rescue_${timestamp}_${random}${ext}`;
    cb(null, filename);
  },
});

const upload = multer({ 
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB max file size
  },
  fileFilter: (req, file, cb) => {
    // Accept image files only
    const allowedMimes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});


/* ---------------- ANALYZE RESCUE IMAGE (AI) ---------------- */
router.post('/analyze-image', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No image file uploaded' });
    }

    const imagePath = req.file.path;
    const base64Data = fs.readFileSync(imagePath).toString('base64');
    const mimeType = req.file.mimetype;

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      console.warn("⚠️ GEMINI_API_KEY is not defined in .env! Returning smart fallback data.");
      // Smart fallback parser based on filename/category search
      const filename = req.file.originalname.toLowerCase();
      let species = "Dog";
      let category = "animal";
      let severity = "medium";
      let description = "Injured stray dog found on street, limping and in visible distress.";

      if (filename.includes("pigeon") || filename.includes("bird") || filename.includes("crow") || filename.includes("parrot")) {
        species = "Pigeon";
        category = "bird";
        severity = "high";
        description = "Injured pigeon found with broken wing, unable to fly and needs immediate protection.";
      } else if (filename.includes("cat") || filename.includes("kitten")) {
        species = "Cat";
        category = "animal";
        severity = "low";
        description = "Stray cat with minor body scratches, alert but scared.";
      } else if (filename.includes("cow") || filename.includes("calf") || filename.includes("bull")) {
        species = "Cow";
        category = "animal";
        severity = "critical";
        description = "Fallen cow on road side, unable to stand, suspected trauma.";
      }

      // Small delay to simulate AI processing in local testing
      await new Promise(resolve => setTimeout(resolve, 800));

      return res.json({
        status: "success",
        data: { species, category, severity, description },
        fallback: true
      });
    }

    // Call real Google Gemini API
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: "Analyze this image of an injured animal or bird. Identify the species (e.g. Pigeon, Crow, Dog, Cat, Cow, etc.), category (must be exactly 'bird' or 'animal'), recommended severity level (must be exactly 'low', 'medium', 'high', or 'critical'), and provide a concise description of the observed injury (max 2 sentences). Return ONLY a raw JSON object with keys: species, category, severity, description. Do not wrap it in markdown block tags."
                },
                {
                  inlineData: {
                    mimeType,
                    data: base64Data
                  }
                }
              ]
            }
          ],
          generationConfig: {
            responseMimeType: "application/json"
          }
        })
      }
    );

    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.error?.message || 'Gemini API call failed');
    }

    const text = result.candidates?.[0]?.content?.parts?.[0]?.text;
    const parsedData = JSON.parse(text);

    return res.json({
      status: "success",
      data: parsedData,
      fallback: false
    });

  } catch (error) {
    console.error("IMAGE ANALYSIS ERROR 👉", error);
    return res.status(500).json({
      status: "error",
      message: error.message
    });
  }
});


/* ---------------- REPORT RESCUE ---------------- */
router.post(
  "/report",
  verifyJWT,
  upload.single("image"),
  async (req, res) => {
    try {
      console.log("REPORT RESCUE REQUEST RECEIVED");
      console.log("Body:", req.body);
      console.log("File:", req.file);
      
      const {
        species,
        category,
        severity,
        description,
        address,
        area,
        city,
        state,
        pincode,
      } = req.body;

      const { latitude, longitude } = req.body;

      if (!req.file) {
        return res.status(400).json({ 
          status: "error",
          message: "Image file is required" 
        });
      }

      // Normalize severity to capitalized (e.g. "high" -> "High")
      let normalizedSeverity = "Medium";
      if (severity) {
        normalizedSeverity = severity.charAt(0).toUpperCase() + severity.slice(1).toLowerCase();
      }

      const rescue = await Rescue.create({
        species,
        category,
        severity: normalizedSeverity,
        description,
        image_url: `/uploads/${req.file.filename}`,
        location_address: address,
        area,
        city,
        state,
        pincode,
        location_lat: latitude,
        location_lng: longitude,
        reported_by: req.user.id,
        status: "New",
      });

      console.log("RESCUE CREATED SUCCESSFULLY:", rescue.id);
      console.log("IMAGE SAVED AT:", `/uploads/${req.file.filename}`);
      
      res.status(201).json({
        status: "success",
        data: {
          ...rescue.toJSON(),
          image_url: `/uploads/${req.file.filename}`
        },
        message: "Rescue reported successfully"
      });
    } catch (err) {
      console.error("REPORT RESCUE ERROR:", err);
      res.status(500).json({ 
        status: "error",
        message: "Failed to report rescue",
        error: err.message
      });
    }
  }
);


// Create a new rescue
router.post('/', async (req, res) => {
  try {
    const newRescue = await Rescue.create({
      ...req.body,
      status: 'New' // Default status matching our enum
    });

    // Emit socket event to nearby volunteers
    const io = req.app.get('io');
    if (io && newRescue.location_lat && newRescue.location_lng) {
      // Find nearby volunteers (simplified - in production, use proper geospatial query)
      const { Volunteer } = await import('../models/index.js');
      const nearbyVolunteers = await Volunteer.findAll({
        where: { 
          availability: true,
          location_lat: { [Op.not]: null },
          location_lng: { [Op.not]: null }
        }
      });

      // Filter by distance and emit to nearby volunteers
      const nearbyVolunteerIds = nearbyVolunteers
        .filter(volunteer => {
          const distance = Math.sqrt(
            Math.pow((volunteer.location_lat - newRescue.location_lat) * 111, 2) +
            Math.pow((volunteer.location_lng - newRescue.location_lng) * 111, 2)
          );
          return distance <= (volunteer.service_radius_km || 10);
        })
        .map(v => v.id);

      if (nearbyVolunteerIds.length > 0) {
        const socketService = await import('../services/socket.service.js');
        socketService.default.emitNewRescueCase(newRescue.toJSON(), nearbyVolunteerIds);
      }
    }

    res.status(201).json({
      status: 'success',
      data: newRescue
    });
  } catch (error) {
    console.error('Error creating rescue:', error);
    res.status(400).json({ message: 'Error creating rescue', error: error.message });
  }
});

// Update a rescue
router.put('/:id', async (req, res) => {
  try {
    const [updated] = await Rescue.update(req.body, {
      where: { id: req.params.id },
      returning: true
    });

    if (!updated) {
      return res.status(404).json({ message: 'Rescue not found' });
    }

    const updatedRescue = await Rescue.findByPk(req.params.id);
    res.json(updatedRescue);
  } catch (error) {
    console.error('Error updating rescue:', error);
    res.status(400).json({ message: 'Error updating rescue', error: error.message });
  }
});

// Generate a PDF rescue report for an existing rescue
router.post('/:id/generate-report', verifyJWT, async (req, res) => {
  try {
    const rescueId = req.params.id;
    const reportData = req.body || {};

    console.log('GENERATE REPORT REQUEST:', { rescueId, reportData, user: req.user?.id });

    // Generate PDF and save to uploads
    const filePath = await generateRescueReport({ rescueId, reportData });

    console.log('GENERATE REPORT SAVED:', filePath);

    const publicPath = `/uploads/${path.basename(filePath)}`;
    return res.status(201).json({ status: 'success', data: { path: publicPath }, message: 'Report generated' });
  } catch (err) {
    console.error('GENERATE REPORT ERROR:', err);
    return res.status(500).json({ status: 'error', message: 'Failed to generate report', error: err.message });
  }
});

// Delete a rescue
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Rescue.destroy({
      where: { id: req.params.id }
    });

    if (!deleted) {
      return res.status(404).json({ message: 'Rescue not found' });
    }

    res.json({ message: 'Rescue deleted successfully' });
  } catch (error) {
    console.error('Error deleting rescue:', error);
    res.status(500).json({ message: 'Error deleting rescue', error: error.message });
  }
});

// Assign a rescue to a volunteer (creates assignments table if needed)
router.post('/:id/assign', verifyJWT, async (req, res) => {
  try {
    const rescueId = req.params.id;
    const { volunteerId } = req.body;

    if (!volunteerId) {
      return res.status(400).json({ status: 'error', message: 'volunteerId is required' });
    }

    // Create assignments table if not exists (simple mapping)
    await req.app.get('sequelize').query(
      `CREATE TABLE IF NOT EXISTS assignments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        rescue_id INT NOT NULL,
        volunteer_id INT NOT NULL,
        ngo_id INT NULL,
        assigned_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`);

    // Insert assignment
    await req.app.get('sequelize').query(
      'INSERT INTO assignments (rescue_id, volunteer_id, ngo_id) VALUES (?, ?, ?)',
      { replacements: [rescueId, volunteerId, req.user?.id || null] }
    );

    // Update rescue status to 'assigned'
    await Rescue.update({ status: 'assigned' }, { where: { id: rescueId } });

    return res.json({ status: 'success', message: 'Rescue assigned to volunteer' });
  } catch (err) {
    console.error('ASSIGN RESCUE ERROR:', err);
    return res.status(500).json({ status: 'error', message: 'Failed to assign rescue', error: err.message });
  }
});

export default router;
