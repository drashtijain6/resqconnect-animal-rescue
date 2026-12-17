import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import xss from 'xss-clean';
import hpp from 'hpp';
import cookieParser from 'cookie-parser';
import { sequelize } from './models/index.js';
import { errorHandler } from './middleware/error.js';
import googleAuthRoutes from "./routes/google.auth.routes.js";
import path from "path";
import { fileURLToPath } from "url";
import ngoRoutes from "./routes/ngo.routes.js";
import volunteerRoutes from "./routes/volunteer.routes.js";
import app from './src/app.js';
import socketService from './services/socket.service.js';

// Import routes
import authRoutes from './routes/auth.routes.js';
import rescueRoutes from './routes/rescues.routes.js';
import paymentRoutes from "./routes/payment.routes.js";
import locationRoutes from "./routes/location.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);



// Initialize express app

// ============ ESSENTIAL MIDDLEWARE (Before any routes) ============
// NOTE: Configure CORS later with specific options (below).

// Body parsers
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(cookieParser());

// Security middleware - allow cross-origin resource sharing for static assets
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(xss());
app.use(hpp({
  whitelist: [
    'duration', 'ratingsQuantity', 'ratingsAverage', 'maxGroupSize', 'difficulty', 'price'
  ]
}));

// Development logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// ============ DATABASE SETUP ============
await sequelize.authenticate();
console.log("Database connected");

await sequelize.sync({ force: false, alter: false });
console.log("Models synced (without alterations)");

// Sync RescueTimeline explicitly since alter is false
try {
  await sequelize.models.RescueTimeline.sync();
  console.log("RescueTimeline table synced/created");
} catch (error) {
  console.error("Error syncing RescueTimeline table:", error.message);
}

// Add missing ngo_id column to rescues table if it doesn't exist
try {
  await sequelize.query(`
    ALTER TABLE rescues 
    ADD COLUMN ngo_id INT NULL
  `);
  console.log("Added ngo_id column to rescues table");
} catch (error) {
  if (error.message.includes("Duplicate column name")) {
    console.log("ngo_id column already exists in rescues table");
  } else {
    console.log("Error adding ngo_id column to rescues:", error.message);
  }
}

// Add missing completion columns to rescues table if they don't exist
try {
  await sequelize.query(`
    ALTER TABLE rescues 
    ADD COLUMN successful TINYINT(1) NULL
  `);
  console.log("Added successful column to rescues table");
} catch (error) {
  if (!error.message.includes("Duplicate column name")) {
    console.log("Error adding successful column to rescues:", error.message);
  }
}

try {
  await sequelize.query(`
    ALTER TABLE rescues 
    ADD COLUMN final_condition VARCHAR(255) NULL
  `);
  console.log("Added final_condition column to rescues table");
} catch (error) {
  if (!error.message.includes("Duplicate column name")) {
    console.log("Error adding final_condition column to rescues:", error.message);
  }
}

try {
  await sequelize.query(`
    ALTER TABLE rescues 
    ADD COLUMN shelter_name VARCHAR(255) NULL
  `);
  console.log("Added shelter_name column to rescues table");
} catch (error) {
  if (!error.message.includes("Duplicate column name")) {
    console.log("Error adding shelter_name column to rescues:", error.message);
  }
}

try {
  await sequelize.query(`
    ALTER TABLE rescues 
    ADD COLUMN remarks TEXT NULL
  `);
  console.log("Added remarks column to rescues table");
} catch (error) {
  if (!error.message.includes("Duplicate column name")) {
    console.log("Error adding remarks column to rescues:", error.message);
  }
}

// Add missing ngo_id column to volunteers table if it doesn't exist
try {
  await sequelize.query(`
    ALTER TABLE volunteers 
    ADD COLUMN ngo_id INT NULL
  `);
  console.log("Added ngo_id column to volunteers table");
} catch (error) {
  if (error.message.includes("Duplicate column name")) {
    console.log("ngo_id column already exists in volunteers table");
  } else {
    console.log("Error adding ngo_id column to volunteers:", error.message);
  }
}

// Modify rescues status column enum values to include Reached and Secured
try {
  await sequelize.query(`
    ALTER TABLE rescues 
    MODIFY COLUMN status ENUM('New', 'Under Review', 'Assigned', 'In Progress', 'Reached', 'Secured', 'Resolved', 'Closed') DEFAULT 'New'
  `);
  console.log("Updated status column enum in rescues table");
} catch (error) {
  console.log("Error updating status column enum in rescues:", error.message);
}


// expose sequelize instance to routes via app
app.set('sequelize', sequelize);

// ============ CORS CONFIGURATION ============
const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:3001',
  'http://127.0.0.1:3000',
  'http://127.0.0.1:3001',
  process.env.FRONTEND_URL
].filter(Boolean);

const corsOptions = {
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.indexOf(origin) === -1) {
      const msg = 'The CORS policy for this site does not allow access from the specified Origin.';
      return callback(new Error(msg), false);
    }
    return callback(null, true);
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
  optionsSuccessStatus: 200
};

app.use(cors(corsOptions));

// Ensure preflight requests are handled with the same CORS options
app.options('*', cors(corsOptions));

// Diagnostic middleware: log origin and method for CORS troubleshooting
app.use((req, res, next) => {
  if (req.method === 'OPTIONS' || req.headers.origin) {
    console.log('CORS check - Origin:', req.headers.origin, 'Method:', req.method, 'URL:', req.originalUrl);
  }
  next();
});

// ============ STATIC FILES ============
// Serve uploads with CORS headers
// Serve static files with explicit CORS headers
// Use the request Origin when it's allowed and include credentials header
app.use("/uploads", (req, res, next) => {
  const origin = req.headers.origin;
  if (origin && allowedOrigins.includes(origin)) {
    // Allow only the requesting origin when it's in the allow list
    res.header('Access-Control-Allow-Origin', origin);
    res.header('Access-Control-Allow-Credentials', 'true');
  } else {
    // Fallback to allow all origins for non-credentialed requests
    res.header('Access-Control-Allow-Origin', '*');
  }
  res.header('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
}, express.static(path.join(__dirname, "uploads")));

// ============ RATE LIMITING ============
const limiter = rateLimit({
  max: 1000, // Increased from 100 to 1000 requests
  windowMs: 15 * 60 * 1000, // Changed from 1 hour to 15 minutes
  message: 'Too many requests from this IP, please try again later!',
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api', limiter);

// ============ HEALTH CHECK ============
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: '🚀 API is running',
    environment: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString()
  });
});

// ============ API ROUTES ============
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/rescues', rescueRoutes);
app.use("/api/v1/auth", googleAuthRoutes);
app.use("/api/payment", paymentRoutes);
app.use("/api/v1/location", locationRoutes);
app.use('/api/v1/ngo', ngoRoutes);
app.use('/api/v1/ngo/dashboard', dashboardRoutes);
app.use('/api/v1/volunteer', volunteerRoutes);

// ============ 404 HANDLER ============
app.all('*', (req, res, next) => {
  res.status(404).json({
    status: 'error',
    message: `Can't find ${req.originalUrl} on this server!`
  });
});

// ============ ERROR HANDLING ============
app.use(errorHandler);

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('UNHANDLED REJECTION! 💥 Shutting down...');
  console.error(err.name, err.message);
  server.close(() => {
    process.exit(1);
  });
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('UNCAUGHT EXCEPTION! 💥 Shutting down...');
  console.error(err.name, err.message);
  process.exit(1);
});

// Start server
const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
});

// Initialize Socket.IO
socketService.initialize(server);

// Make socket.io available to routes
app.set('io', socketService.getIO());



// Handle SIGTERM for graceful shutdown
process.on('SIGTERM', () => {
  console.log('👋 SIGTERM RECEIVED. Shutting down gracefully');
  server.close(() => {
    console.log('💥 Process terminated!');
  });
});
