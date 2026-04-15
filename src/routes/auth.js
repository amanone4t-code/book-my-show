import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import pool from "../db/pool.js";
import { JWT_SECRET, JWT_EXPIRES_IN } from "../middleware/auth.js";

const router = express.Router();

// Password validation: min 8 chars + at least 1 number
const validatePassword = (password) => {
  if (password.length < 8) return false;
  if (!/\d/.test(password)) return false;
  return true;
};

// Email validation regex
const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// POST /auth/register - Register new user
router.post("/register", async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).send({ error: "Email and password are required" });
    }

    if (!validateEmail(email)) {
      return res.status(400).send({ error: "Invalid email format" });
    }

    if (!validatePassword(password)) {
      return res.status(400).send({
        error: "Password must be at least 8 characters with at least 1 number",
      });
    }

    // Check if email already exists
    const existingUser = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [email]
    );

    if (existingUser.rows.length > 0) {
      return res.status(400).send({ error: "Email already registered" });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Create user
    const result = await pool.query(
      "INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id, email, created_at",
      [email, passwordHash]
    );

    res.status(201).send({
      message: "User registered successfully",
      userId: result.rows[0].id,
    });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).send({ error: "Registration failed" });
  }
});

// POST /auth/login - Login user and return JWT
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).send({ error: "Email and password are required" });
    }

    // Find user
    const result = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(401).send({ error: "Invalid credentials" });
    }

    const user = result.rows[0];

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password_hash);

    if (!isValidPassword) {
      return res.status(401).send({ error: "Invalid credentials" });
    }

    // Generate JWT
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    res.send({
      token,
      userId: user.id,
      email: user.email,
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).send({ error: "Login failed" });
  }
});

export default router;
