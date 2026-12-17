import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

console.log("Starting test server...");

// Basic middleware
app.use(cors({ origin: true }));
app.use(express.json({ limit: '10kb' }));

console.log("Middleware configured");

// Health endpoint
app.get('/health', (req, res) => {
  console.log("Health endpoint called");
  res.status(200).json({ status: 'ok' });
});

console.log("Routes configured");

// Static files
console.log("Uploads dir:", path.join(__dirname, "uploads"));
const uploadsPath = path.join(__dirname, "uploads");
app.use("/uploads", express.static(uploadsPath));

console.log("Static files configured");

// Error handler
app.use((err, req, res, next) => {
  console.error("Error caught:", err);
  res.status(500).json({ error: err.message });
});

// Start server
const PORT = 5000;
const server = app.listen(PORT, () => {
  console.log(`✅ Test server running on port ${PORT}`);
});

// Graceful error handling
server.on('error', (err) => {
  console.error('Server error:', err);
  process.exit(1);
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught exception:', err);
  process.exit(1);
});

process.on('unhandledRejection', (err) => {
  console.error('Unhandled rejection:', err);
  process.exit(1);
});
