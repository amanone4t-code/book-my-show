-- Book My Ticket Database Schema

-- Users table for authentication
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Seats table (modified from original)
-- Note: If seats table already exists, run the ALTER statements below instead
CREATE TABLE IF NOT EXISTS seats (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255),          -- Keep for backward compatibility
    isbooked INT DEFAULT 0,
    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL
);

-- If seats table already exists without user_id column:
-- ALTER TABLE seats ADD COLUMN IF NOT EXISTS user_id INTEGER REFERENCES users(id) ON DELETE SET NULL;

-- Index for faster lookups
CREATE INDEX IF NOT EXISTS idx_seats_user_id ON seats(user_id);

-- Insert initial seats (if empty)
-- INSERT INTO seats (isbooked) SELECT 0 FROM generate_series(1, 20);
