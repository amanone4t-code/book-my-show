import express from "express";
import pool from "../db/pool.js";
import { authMiddleware } from "../middleware/auth.js";

const router = express.Router();

// GET /seats - Get all seats (public)
router.get("/seats", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM seats ORDER BY id");
    res.send(result.rows);
  } catch (error) {
    console.error("Error fetching seats:", error);
    res.status(500).send({ error: "Failed to fetch seats" });
  }
});

// PUT /seats/:id/:name - Book a seat (protected)
// Note: :name parameter is kept for backward compatibility but ignored
// User is determined from JWT token
router.put("/seats/:id/:name", authMiddleware, async (req, res) => {
  let conn;
  try {
    const { id } = req.params;
    const userId = req.user.userId; // From JWT token

    // Get connection from pool
    conn = await pool.connect();

    // Begin transaction
    await conn.query("BEGIN");

    // Check if seat is available with row lock
    const checkSql =
      "SELECT * FROM seats WHERE id = $1 AND isbooked = 0 FOR UPDATE";
    const checkResult = await conn.query(checkSql, [id]);

    // If no rows found, seat is already booked
    if (checkResult.rowCount === 0) {
      await conn.query("ROLLBACK");
      conn.release();
      return res.status(400).send({ error: "Seat already booked" });
    }

    // Get user email for the name field (keep backward compatibility)
    const userResult = await conn.query(
      "SELECT email FROM users WHERE id = $1",
      [userId]
    );
    const userEmail = userResult.rows[0]?.email || "Unknown";

    // Book the seat - update with user_id and name (for compatibility)
    const updateSql =
      "UPDATE seats SET isbooked = 1, user_id = $2, name = $3 WHERE id = $1";
    const updateResult = await conn.query(updateSql, [id, userId, userEmail]);

    // Commit transaction
    await conn.query("COMMIT");
    conn.release();

    res.send({
      message: "Seat booked successfully",
      seatId: parseInt(id),
      userId: userId,
    });
  } catch (error) {
    console.error("Booking error:", error);
    if (conn) {
      await conn.query("ROLLBACK");
      conn.release();
    }
    res.status(500).send({ error: "Booking failed" });
  }
});

// GET /seats/:id - Get seat details with booking info (public)
router.get("/seats/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT s.*, u.email as user_email 
       FROM seats s 
       LEFT JOIN users u ON s.user_id = u.id 
       WHERE s.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).send({ error: "Seat not found" });
    }

    res.send(result.rows[0]);
  } catch (error) {
    console.error("Error fetching seat:", error);
    res.status(500).send({ error: "Failed to fetch seat" });
  }
});

export default router;
