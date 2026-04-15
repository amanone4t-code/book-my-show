// Book My Ticket - Express Server with Authentication
// ChaiCode Cinema Seat Booking System

import "dotenv/config";
import express from "express";
import { dirname } from "path";
import { fileURLToPath } from "url";
import cors from "cors";

import pool from "./src/db/pool.js";
import authRoutes from "./src/routes/auth.js";
import seatsRoutes from "./src/routes/seats.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const port = process.env.PORT || 8080;

const app = express();

// Middleware
app.use(cors());
app.use(express.json()); // Parse JSON body

// Routes
app.use("/auth", authRoutes); // Auth routes: /auth/register, /auth/login
app.use("/", seatsRoutes); // Seat routes: /seats, /seats/:id/:name

// Serve index.html for root path
app.get("/", (req, res) => {
  res.sendFile(__dirname + "/index.html");
});

// Health check endpoint
app.get("/health", (req, res) => {
  res.send({ status: "OK", timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).send({ error: "Internal server error" });
});

// 404 handler
app.use((req, res) => {
  res.status(404).send({ error: "Endpoint not found" });
});

app.listen(port, () => console.log("Server starting on port: " + port));

// Graceful shutdown
process.on("SIGTERM", async () => {
  console.log("SIGTERM received, closing pool...");
  await pool.end();
  process.exit(0);
});
