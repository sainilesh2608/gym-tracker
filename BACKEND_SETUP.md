# Backend Setup & Configuration

## Installation

```bash
npm install
```

## Environment Variables

Create a `.env` file in the backend directory:

```env
MONGODB_URI=mongodb://localhost:27017/gym-tracker
JWT_SECRET=your-secret-key-change-in-production
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

### Database Setup

#### Option 1: Local MongoDB
```bash
# Install MongoDB Community Edition
# Start MongoDB server
mongod
```

#### Option 2: MongoDB Atlas (Cloud)
1. Go to https://www.mongodb.com/cloud/atlas
2. Create a free account
3. Create a cluster
4. Get connection string
5. Replace `MONGODB_URI` in .env

## Running the Server

**Development (with auto-reload):**
```bash
npm run dev
```

**Production:**
```bash
npm start
```

Server will start on: http://localhost:5000

## API Documentation

### Authentication Endpoints

#### POST /api/auth/signup
Register a new user
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "workoutDays": [1, 2, 4, 5]
}
```

Response:
```json
{
  "message": "User registered successfully",
  "token": "jwt_token_here",
  "user": { ... }
}
```

#### POST /api/auth/login
Login user
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

#### GET /api/auth/me
Get current user profile (requires authentication)

Response:
```json
{
  "message": "Profile retrieved successfully",
  "user": {
    "_id": "...",
    "name": "John Doe",
    "email": "john@example.com",
    "workoutDays": [1, 2, 4, 5],
    "currentStreak": 5,
    "longestStreak": 10,
    "totalActivedays": 25,
    "disciplineScore": 92
  }
}
```

#### PUT /api/auth/routine
Update workout routine (requires authentication)
```json
{
  "workoutDays": [1, 3, 5, 6]
}
```

### Check-in Endpoints

#### POST /api/checkin
Create a check-in (requires authentication)
```json
{
  "date": "2024-03-31",
  "status": "workout",
  "notes": "Great workout today!"
}
```

Response includes updated stats.

#### GET /api/checkin/history
Get check-in history (requires authentication)

Query parameters:
- `start` (optional): Start date (YYYY-MM-DD)
- `end` (optional): End date (YYYY-MM-DD)
- `limit` (optional): Number of records (default: 30)

#### PUT /api/checkin/:id
Update a check-in (requires authentication)
```json
{
  "status": "rest",
  "notes": "Rested today"
}
```

### Statistics Endpoints

#### GET /api/user/stats
Get current user statistics (requires authentication)

Response:
```json
{
  "message": "Stats retrieved successfully",
  "stats": {
    "currentStreak": 5,
    "longestStreak": 10,
    "totalActiveDays": 25,
    "disciplineScore": 92,
    "totalCheckIns": 27,
    "correctCheckIns": 25,
    "workoutDays": [1, 2, 4, 5]
  },
  "last7Days": [ ... ]
}
```

## Authentication

All endpoints except `/auth/signup` and `/auth/login` require a JWT token in the Authorization header:

```
Authorization: Bearer <jwt_token>
```

The token is valid for 30 days.

## Error Handling

All errors follow this format:

```json
{
  "message": "Error description"
}
```

Common HTTP status codes:
- `200`: Success
- `201`: Created
- `400`: Bad request
- `401`: Unauthorized
- `404`: Not found
- `409`: Conflict (e.g., duplicate email)
- `500`: Server error

## Key Features

### Smart Streak Calculation
- Streaks continue when user follows their routine
- Streaks only break on missed workout days
- Rest days don't affect streaks

### Discipline Score
Calculated as: `(correct_days / total_days) × 100`

Where "correct" means:
- User worked out on a planned workout day ✅
- User rested on a planned rest day ✅

### Input Validation
- Dates must be in YYYY-MM-DD format
- Status must be "workout", "rest", or "missed"
- Workout days must be 0-6 (0=Sunday, 6=Saturday)
- Only one check-in per user per day

## Database Indexes

The following indexes are automatically created:
- `User.email` (unique)
- `CheckIn.userId, CheckIn.date` (unique compound)

## Deployment

See [README.md](README.md) for deployment instructions.
