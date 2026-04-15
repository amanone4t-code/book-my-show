# Book My Ticket

A simplified cinema seat booking platform built with Node.js, Express, PostgreSQL, and JWT authentication.

This is a hackathon project extending the original ChaiCode starter code with a complete authentication layer.

## Features

- **User Authentication**: Register and login with email/password
- **JWT Protection**: Protected booking endpoints using JSON Web Tokens
- **Seat Booking**: Authenticated users can book available seats
- **Transaction Safety**: Uses PostgreSQL transactions with row-level locking to prevent double-booking
- **Password Security**: Bcrypt hashing with validation (8+ chars, 1 number)

## Tech Stack

- **Backend**: Node.js, Express
- **Database**: PostgreSQL with connection pooling
- **Authentication**: JWT (JSON Web Tokens) with 24-hour expiry
- **Security**: bcryptjs for password hashing, parameterized queries for SQL injection prevention

## Prerequisites

- Node.js (v18+)
- PostgreSQL (running on port 5433)
- npm or yarn

## Setup Instructions

### 1. Clone and Install

```bash
git clone https://github.com/yourusername/book-my-ticket.git
cd book-my-ticket
npm install
```

### 2. Database Setup

Start PostgreSQL and create the database:

```bash
# Connect to PostgreSQL (adjust port if needed)
psql -U postgres -p 5433

# In PostgreSQL console:
CREATE DATABASE sql_class_2_db;
\c sql_class_2_db

# Run schema (or copy-paste from schema.sql)
\i schema.sql

# Seed with seats (if empty)
INSERT INTO seats (isbooked) SELECT 0 FROM generate_series(1, 20);
```

### 3. Configuration

Create a `.env` file (optional - uses defaults if not present):

```env
PORT=8080
JWT_SECRET=your-super-secret-key-change-this
```

### 4. Start Server

```bash
node index.mjs
```

Server will start on `http://localhost:8080`

## API Endpoints

### Public Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/` | Serve HTML frontend | No |
| GET | `/seats` | List all seats | No |
| GET | `/seats/:id` | Get seat details | No |
| POST | `/auth/register` | Register new user | No |
| POST | `/auth/login` | Login user, returns JWT | No |

### Protected Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| PUT | `/seats/:id/:name` | Book a seat | Yes (Bearer Token) |

## API Usage Examples

### Register a User

```bash
curl -X POST http://localhost:8080/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "securepass123"
  }'
```

**Response:**
```json
{
  "message": "User registered successfully",
  "userId": 1
}
```

### Login

```bash
curl -X POST http://localhost:8080/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "securepass123"
  }'
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "userId": 1,
  "email": "user@example.com"
}
```

### Get Seats (Public)

```bash
curl http://localhost:8080/seats
```

**Response:**
```json
[
  { "id": 1, "isbooked": 0, "name": null, "user_id": null },
  { "id": 2, "isbooked": 1, "name": "user@example.com", "user_id": 1 }
]
```

### Book a Seat (Protected)

```bash
curl -X PUT http://localhost:8080/seats/1/john \
  -H "Authorization: Bearer YOUR_JWT_TOKEN_HERE"
```

**Response:**
```json
{
  "message": "Seat booked successfully",
  "seatId": 1,
  "userId": 1
}
```

## Authentication Flow

1. **Register** → Create account with email + password
2. **Login** → Receive JWT token (valid for 24 hours)
3. **Book Seat** → Include token in `Authorization: Bearer <token>` header
4. **Backend** → Verifies token, extracts userId, associates booking

## Validation Rules

### Email
- Required, valid format
- Must be unique (no duplicates)

### Password
- Minimum 8 characters
- Must contain at least 1 number
- Stored as bcrypt hash

## Error Responses

```json
// Validation error
{ "error": "Password must be at least 8 characters with at least 1 number" }

// Duplicate email
{ "error": "Email already registered" }

// Invalid credentials
{ "error": "Invalid credentials" }

// Missing auth token
{ "error": "Unauthorized - No token provided" }

// Invalid/expired token
{ "error": "Unauthorized - Invalid token" }

// Seat already booked
{ "error": "Seat already booked" }
```

## Project Structure

```
book-my-ticket/
├── index.mjs              # Entry point
├── package.json           # Dependencies
├── schema.sql             # Database schema
├── README.md              # Documentation
├── src/                   # Source code
│   ├── db/
│   │   └── pool.js        # PostgreSQL connection pool
│   ├── middleware/
│   │   └── auth.js        # JWT verification middleware
│   └── routes/
│       ├── auth.js        # Auth routes (register/login)
│       └── seats.js       # Seat routes
└── index.html             # Frontend (optional)
```

## Security Features

1. **JWT Authentication**: Stateless, scalable token-based auth
2. **Password Hashing**: bcrypt with 10 salt rounds
3. **SQL Injection Prevention**: Parameterized queries using `$1`, `$2`
4. **Transaction Safety**: `BEGIN...COMMIT` with `FOR UPDATE` row locking
5. **Connection Pooling**: Efficient PostgreSQL connection reuse

## Development Notes

- JWT secret defaults to `"chaicode-secret-key"` for development
- In production, always set `JWT_SECRET` environment variable
- PostgreSQL expected on port 5433 (adjust in `db/pool.mjs` if needed)
- The `:name` parameter in booking endpoint is kept for backward compatibility but ignored (user comes from JWT)

## License

ISC

## Credits

Built for ChaiCode SQL Class Hackathon
Extended from [chaicodehq/book-my-ticket](https://github.com/chaicodehq/book-my-ticket)
