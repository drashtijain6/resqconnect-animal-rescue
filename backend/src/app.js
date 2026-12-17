import express from 'express';

// 👇 routes are OUTSIDE src, so use ../
import ngoRoutes from '../routes/ngo.routes.js';

const app = express();

app.use(express.json());

app.use('/api/ngo', ngoRoutes);

export default app;
