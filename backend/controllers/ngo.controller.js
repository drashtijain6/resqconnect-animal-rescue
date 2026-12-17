import db from '../config/database.js';
import { QueryTypes } from 'sequelize';

export const getNgoProfile = async (req, res) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const userId = req.user.id;
    const userEmail = req.user.email;

    // The NGOs table may not have a user_id FK. Prefer lookup by email when available,
    // otherwise fall back to matching NGO.id === userId.
    let rows = [];
    if (userEmail) {
      const result = await db.query(
        'SELECT organization_name, status FROM ngos WHERE email = ?',
        { replacements: [userEmail], type: QueryTypes.SELECT }
      );
      rows = result;
    }

    if ((!rows || rows.length === 0) && userId) {
      const result2 = await db.query(
        'SELECT organization_name, status FROM ngos WHERE id = ?',
        { replacements: [userId], type: QueryTypes.SELECT }
      );
      rows = result2;
    }

    if (rows.length === 0) {
      return res.status(404).json({ message: 'NGO not found' });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};
