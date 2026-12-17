import express from "express";
import bcrypt from "bcryptjs";
import rateLimit from "express-rate-limit";
import { validateLogin } from "../middleware/validation.js";
import { verifyJWT } from "../middleware/auth.middleware.js";
import jwt from "jsonwebtoken";
import { User, Volunteer, NGO } from "../models/index.js";
import { sequelize } from "../models/index.js";





const router = express.Router();

/* ============================
   RATE LIMITER

============================ */

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
});

router.get("/me", verifyJWT, async (req, res) => {
  try {
    const { id, role } = req.user;

    if (role === "citizen") {
      const user = await User.findByPk(id);
      if (!user) {
        return res.status(404).json({ status: "error", message: "User not found" });
      }
      return res.json({
        status: "success",
        user: {
          id: user.id,
          name: user.full_name,
          email: user.email,
          phone: user.phone,
          role: "citizen"
        }
      });
    } else if (role === "volunteer") {
      const volunteer = await Volunteer.findByPk(id);
      if (!volunteer) {
        return res.status(404).json({ status: "error", message: "Volunteer not found" });
      }
      return res.json({
        status: "success",
        user: {
          id: volunteer.id,
          name: volunteer.full_name,
          email: volunteer.email,
          phone: volunteer.phone,
          role: "volunteer",
          availability: volunteer.availability,
          serviceRadiusKm: volunteer.service_radius_km,
          skills: volunteer.skills
        }
      });
    } else if (role === "ngo") {
      const ngo = await NGO.findByPk(id);
      if (!ngo) {
        return res.status(404).json({ status: "error", message: "NGO not found" });
      }
      return res.json({
        status: "success",
        user: {
          id: ngo.id,
          name: ngo.contact_person,
          email: ngo.email,
          phone: ngo.phone,
          role: "ngo",
          ngoName: ngo.organization_name,
          address: ngo.address,
          latitude: ngo.latitude,
          longitude: ngo.longitude,
          serviceRadius: ngo.service_radius
        }
      });
    } else {
      return res.status(400).json({ status: "error", message: "Invalid role" });
    }
  } catch (error) {
    console.error("Get /me error:", error);
    return res.status(500).json({ status: "error", message: "Server error" });
  }
});

router.put("/profile", verifyJWT, async (req, res) => {
  try {
    const { 
      name, 
      email, 
      phone, 
      organizationName, 
      address, 
      availability, 
      serviceRadiusKm, 
      skills,
      latitude,
      longitude,
      serviceRadius
    } = req.body;
    const { id, role } = req.user;

    /* ---------- INPUT VALIDATION ---------- */
    if (!name || !email) {
      return res.status(400).json({
        status: "error",
        message: "Name and email are required fields"
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        status: "error",
        message: "Invalid email format"
      });
    }

    const nameRegex = /^[a-zA-Z\s]{2,100}$/;
    if (!nameRegex.test(name.trim())) {
      return res.status(400).json({
        status: "error",
        message: "Name should contain only letters and spaces (2-100 characters)"
      });
    }

    if (phone) {
      const phoneClean = phone.replace(/[\s-]/g, '');
      const phoneRegex = /^\+?[1-9]\d{1,14}$/;
      if (!phoneRegex.test(phoneClean)) {
        return res.status(400).json({
          status: "error",
          message: "Invalid phone number format"
        });
      }
    }

    if (role === "citizen") {
      const user = await User.findByPk(id);
      if (!user) {
        return res.status(404).json({ status: "error", message: "User not found" });
      }

      if (email && email !== user.email) {
        const existing = await User.findOne({ where: { email } });
        if (existing) {
          return res.status(409).json({ status: "error", message: "Email is already in use" });
        }
        user.email = email;
      }

      user.full_name = name || user.full_name;
      user.phone = phone || user.phone;
      await user.save();
      return res.json({
        status: "success",
        message: "Profile updated successfully",
        user: { id: user.id, name: user.full_name, email: user.email, phone: user.phone, role: "citizen" }
      });
    } else if (role === "volunteer") {
      const volunteer = await Volunteer.findByPk(id);
      if (!volunteer) {
        return res.status(404).json({ status: "error", message: "Volunteer not found" });
      }

      if (email && email !== volunteer.email) {
        const existing = await Volunteer.findOne({ where: { email } });
        if (existing) {
          return res.status(409).json({ status: "error", message: "Email is already in use" });
        }
        volunteer.email = email;
      }

      volunteer.full_name = name || volunteer.full_name;
      volunteer.phone = phone || volunteer.phone;
      if (availability !== undefined) volunteer.availability = availability;
      if (serviceRadiusKm !== undefined) volunteer.service_radius_km = serviceRadiusKm;
      if (skills !== undefined) volunteer.skills = skills;
      await volunteer.save();
      return res.json({
        status: "success",
        message: "Profile updated successfully",
        user: { 
          id: volunteer.id, 
          name: volunteer.full_name, 
          email: volunteer.email, 
          phone: volunteer.phone, 
          role: "volunteer",
          availability: volunteer.availability,
          serviceRadiusKm: volunteer.service_radius_km,
          skills: volunteer.skills
        }
      });
    } else if (role === "ngo") {
      const ngo = await NGO.findByPk(id);
      if (!ngo) {
        return res.status(404).json({ status: "error", message: "NGO not found" });
      }

      if (email && email !== ngo.email) {
        const existing = await NGO.findOne({ where: { email } });
        if (existing) {
          return res.status(409).json({ status: "error", message: "Email is already in use" });
        }
        ngo.email = email;
      }

      ngo.contact_person = name || ngo.contact_person;
      ngo.phone = phone || ngo.phone;
      ngo.organization_name = organizationName || ngo.organization_name;
      ngo.address = address || ngo.address;
      if (latitude !== undefined) ngo.latitude = latitude;
      if (longitude !== undefined) ngo.longitude = longitude;
      if (serviceRadius !== undefined) ngo.service_radius = serviceRadius;
      await ngo.save();
      return res.json({
        status: "success",
        message: "Profile updated successfully",
        user: { 
          id: ngo.id, 
          name: ngo.contact_person, 
          email: ngo.email, 
          phone: ngo.phone, 
          role: "ngo",
          ngoName: ngo.organization_name,
          address: ngo.address,
          latitude: ngo.latitude,
          longitude: ngo.longitude,
          serviceRadius: ngo.service_radius
        }
      });
    } else {
      return res.status(400).json({ status: "error", message: "Invalid role for profile update" });
    }
  } catch (error) {
    console.error("Update profile error:", error);
    return res.status(500).json({ status: "error", message: "Failed to update profile" });
  }
});




/* ============================
   REGISTER
   POST /api/v1/auth/register
============================ */

router.post("/register", authLimiter, async (req, res) => {
  console.log("REGISTER BODY 👉", req.body);
  console.log("ROLE FROM REQUEST 👉", req.body.role);
  const transaction = await sequelize.transaction();

  try {
    const {
      name,          // ✅ from frontend
      email,
      phone,
      password,
      role,

      // optional NGO fields
      ngoName,
      address,
      serviceRadius,
      latitude,
      longitude
    } = req.body;

    /* ---------- BASIC VALIDATION ---------- */
    if (!name || !email || !password) {
      await transaction.rollback();
      return res.status(400).json({
        status: "error",
        message: "Missing required fields"
      });
    }

    /* ---------- ROLE NORMALIZATION ---------- */
    const userRole =
      role === "user" ? "citizen" :
      ["citizen", "ngo", "volunteer"].includes(role)
        ? role
        : "citizen";

    /* ---------- HASH PASSWORD ---------- */
    const hashedPassword = await bcrypt.hash(password, 10);

    let result;

    /* ---------- REGISTER BASED ON ROLE ---------- */
    console.log("NORMALIZED ROLE 👉", userRole);
    
    if (userRole === 'ngo') {
      // Check if NGO email already exists
      const existingNGO = await NGO.findOne({
        where: { email },
        transaction
      });

      if (existingNGO) {
        await transaction.rollback();
        return res.status(409).json({
          status: "error",
          message: "Email already registered"
        });
      }

      // Create NGO directly in ngos table
      const ngo = await NGO.create(
        {
          organization_name: ngoName,
          contact_person: name,
          email: email,
          phone: phone || null,
          password_hash: hashedPassword,
          address: address || null,
          latitude: latitude ? parseFloat(latitude) : null,
          longitude: longitude ? parseFloat(longitude) : null,
          service_radius: serviceRadius || null,
          status: 'pending'
        },
        { transaction }
      );

      result = {
        id: ngo.id,
        name: ngo.contact_person,
        email: ngo.email,
        role: 'ngo'
      };

    } else if (userRole === 'volunteer') {
      console.log("CREATING VOLUNTEER IN VOLUNTEERS TABLE");
      
      // Check if Volunteer email already exists
      const existingVolunteer = await Volunteer.findOne({
        where: { email },
        transaction
      });

      if (existingVolunteer) {
        await transaction.rollback();
        return res.status(409).json({
          status: "error",
          message: "Email already registered"
        });
      }

      // Create Volunteer directly in volunteers table
      const volunteer = await Volunteer.create(
        {
          full_name: name,
          email: email,
          phone: phone || null,
          password: hashedPassword
        },
        { transaction }
      );

      console.log("VOLUNTEER CREATED SUCCESSFULLY 👉", volunteer.id);

      result = {
        id: volunteer.id,
        name: volunteer.full_name,
        email: volunteer.email,
        role: 'volunteer'
      };

    } else {
      // Citizen - save to users table
      // Check if User email already exists
      const existingUser = await User.findOne({
        where: { email },
        transaction
      });

      if (existingUser) {
        await transaction.rollback();
        return res.status(409).json({
          status: "error",
          message: "Email already registered"
        });
      }

      // Create User in users table
      const user = await User.create(
        {
          full_name: name,
          email: email,
          phone: phone || null,
          password_hash: hashedPassword,
          role: 'citizen'
        },
        { transaction }
      );

      result = {
        id: user.id,
        name: user.full_name,
        email: user.email,
        role: 'citizen'
      };
    }

    await transaction.commit();

    return res.status(201).json({
      status: "success",
      message: userRole === 'ngo' 
        ? "NGO registration submitted for approval" 
        : "Registration successful",
      user: result
    });

  } catch (error) {
    await transaction.rollback();
    console.error("REGISTER ERROR:", error);

    return res.status(500).json({
      status: "error",
      message: "Registration failed"
    });
  }
});

/* ============================
   LOGIN
   POST /api/v1/auth/login
============================ */

/* ============================
   LOGIN
   POST /api/v1/auth/login
============================ */

router.post("/login", validateLogin, async (req, res) => {
  try {
    console.log("POST /api/v1/auth/login hit with body:", req.body);

    

    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        status: "error",
        message: "Email and password required"
      });
    }

    /* ======================
       VOLUNTEER LOGIN
    ====================== */
    const volunteer = await Volunteer.findOne({ where: { email } });

    if (volunteer) {
      const isMatch = await bcrypt.compare(password, volunteer.password);

      if (!isMatch) {
        return res.status(401).json({
          status: "error",
          message: "Invalid credentials"
        });
      }

      

      const token = jwt.sign(
        { id: volunteer.id, role: "volunteer" },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
      );

      console.log("JWT TOKEN (VOLUNTEER) 👉", token);


      return res.status(200).json({
        status: "success",
        token,
        user: {
          id: volunteer.id,
          name: volunteer.full_name,
          email: volunteer.email,
          role: "volunteer"
        }
      });
    }

    /* ======================
       CITIZEN LOGIN
    ====================== */
    const user = await User.findOne({ where: { email } });

    if (user) {
     const isMatch = await bcrypt.compare(password, user.password_hash);

    if (!isMatch) {
    return res.status(401).json({
      status: "error",
      message: "Invalid credentials"
    });
    }

  const token = jwt.sign(
    { id: user.id, role: "citizen" },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

  console.log("JWT TOKEN (CITIZEN) 👉", token);

  return res.status(200).json({
    status: "success",
    token,
    user: {
      id: user.id,
      name: user.full_name,
      email: user.email,
      role: "citizen"
    }
  });
}


    /* ======================
       NGO LOGIN
    ====================== */
    const ngo = await NGO.findOne({ where: { email } });

    if (ngo) {
      const isMatch = await bcrypt.compare(password, ngo.password_hash);

      if (!isMatch) {
        return res.status(401).json({
          status: "error",
          message: "Invalid credentials"
        });
      }

      const token = jwt.sign(
        { id: ngo.id, role: "ngo" },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
      );

      console.log("JWT TOKEN (NGO) 👉", token);

      return res.status(200).json({
        status: "success",
        token,
        user: {
          id: ngo.id,
          name: ngo.organization_name,
          email: ngo.email,
          role: "ngo"
        }
      });
    }

    return res.status(401).json({
      status: "error",
      message: "Invalid credentials"
    });

  } catch (error) {
    console.error("LOGIN ERROR:", error);
    return res.status(500).json({
      status: "error",
      message: "Login failed"
    });
  }
});


export default router;
