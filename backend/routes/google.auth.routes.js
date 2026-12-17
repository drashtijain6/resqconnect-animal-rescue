import express from "express";
import jwt from "jsonwebtoken";
import { User } from "../models/index.js";
import { OAuth2Client } from "google-auth-library";

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
const router = express.Router();

router.post("/google", async (req, res) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({
        status: "error",
        message: "Google token is required"
      });
    }

    // Verify token with Google
    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    if (!payload) {
      return res.status(401).json({ status: "error", message: "Invalid Google token" });
    }

    const { email, name, sub: googleId } = payload;

    // Check if user already exists
    let user = await User.findOne({ where: { email } });

    // Create user if not exists (Google user → no password)
    if (!user) {
      user = await User.create({
        full_name: name,
        email,
        password_hash: null,
        auth_provider: "google",
        google_id: googleId,
        role: "citizen"
      });
    }

    // Generate JWT for our app
    const authToken = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    console.log("GOOGLE AUTH SUCCESS. JWT 👉", authToken);

    return res.status(200).json({
      status: "success",
      token: authToken,
      user: {
        id: user.id,
        name: user.full_name,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error("GOOGLE AUTH ERROR:", error);
    return res.status(500).json({
      status: "error",
      message: "Google login failed",
      error: error.message
    });
  }
});

export default router;
