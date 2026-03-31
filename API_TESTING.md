# API Testing Guide

This guide helps you test all API endpoints using tools like Postman, Insomnia, or curl.

## Base URL
```
http://localhost:5000/api
```

## 1. Authentication Endpoints

### 1.1 Signup (POST)
**Endpoint:** `/auth/signup`

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "MySecurePassword123",
  "workoutDays": [1, 3, 5, 6]
}
```

**Expected Response (201):**
```json
{
  "message": "User registered successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "5f9d9c9c9c9c9c9c9c9c9c9c",
    "name": "John Doe",
    "email": "john@example.com",
    "workoutDays": [1, 3, 5, 6],
    "currentStreak": 0,
    "longestStreak": 0,
    "totalActivedays": 0,
    "disciplineScore": 0
  }
}
```

### 1.2 Login (POST)
**Endpoint:** `/auth/login`

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "MySecurePassword123"
}
```

**Expected Response (200):**
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": { ... }
}
```

**Save the token from response for authenticated endpoints**

### 1.3 Get Profile (GET)
**Endpoint:** `/auth/me`

**Headers:**
```
Authorization: Bearer <token_from_login>
```

**Expected Response (200):**
```json
{
  "message": "Profile retrieved successfully",
  "user": {
    "_id": "...",
    "name": "John Doe",
    "email": "john@example.com",
    "workoutDays": [1, 3, 5, 6],
    "currentStreak": 0,
    "longestStreak": 0,
    "totalActivedays": 0,
    "disciplineScore": 0,
    "createdAt": "2024-03-31T10:00:00.000Z",
    "updatedAt": "2024-03-31T10:00:00.000Z"
  }
}
```

### 1.4 Update Routine (PUT)
**Endpoint:** `/auth/routine`

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "workoutDays": [0, 2, 4, 6]
}
```

**Expected Response (200):**
```json
{
  "message": "Routine updated successfully",
  "user": {
    "_id": "...",
    "workoutDays": [0, 2, 4, 6],
    ...
  }
}
```

---

## 2. Check-in Endpoints

### 2.1 Create Check-in (POST)
**Endpoint:** `/checkin`

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "date": "2024-03-31",
  "status": "workout",
  "notes": "Great session, 60 minutes of cardio"
}
```

**Note:** Status must be one of: `workout`, `rest`, `missed`

**Expected Response (201):**
```json
{
  "message": "Check-in created successfully",
  "checkIn": {
    "_id": "...",
    "userId": "...",
    "date": "2024-03-31",
    "status": "workout",
    "notes": "Great session, 60 minutes of cardio",
    "isCorrect": true
  },
  "stats": {
    "currentStreak": 3,
    "longestStreak": 5,
    "totalActivedays": 10,
    "disciplineScore": 95
  }
}
```

**Error if duplicate (409):**
```json
{
  "message": "Check-in already exists for this date"
}
```

### 2.2 Get History (GET)
**Endpoint:** `/checkin/history`

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters (all optional):**
- `start` - Start date (YYYY-MM-DD)
- `end` - End date (YYYY-MM-DD)
- `limit` - Number of records (default: 30)

**Example:**
```
GET /api/checkin/history?start=2024-03-01&end=2024-03-31&limit=50
```

**Expected Response (200):**
```json
{
  "message": "History retrieved successfully",
  "count": 5,
  "checkIns": [
    {
      "_id": "...",
      "userId": "...",
      "date": "2024-03-31",
      "status": "workout",
      "notes": "Great session",
      "isCorrect": true,
      "createdAt": "2024-03-31T10:00:00.000Z"
    },
    ...
  ]
}
```

### 2.3 Update Check-in (PUT)
**Endpoint:** `/checkin/:id`

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "status": "rest",
  "notes": "Updated: rested instead"
}
```

**Expected Response (200):**
```json
{
  "message": "Check-in updated successfully",
  "checkIn": {
    "_id": "...",
    "date": "2024-03-31",
    "status": "rest",
    "notes": "Updated: rested instead",
    "isCorrect": true
  },
  "stats": { ... }
}
```

---

## 3. Statistics Endpoints

### 3.1 Get User Stats (GET)
**Endpoint:** `/user/stats`

**Headers:**
```
Authorization: Bearer <token>
```

**Expected Response (200):**
```json
{
  "message": "Stats retrieved successfully",
  "stats": {
    "currentStreak": 5,
    "longestStreak": 12,
    "totalActiveDays": 25,
    "disciplineScore": 92,
    "totalCheckIns": 27,
    "correctCheckIns": 25,
    "workoutDays": [1, 3, 5, 6]
  },
  "last7Days": [
    {
      "_id": "...",
      "date": "2024-03-31",
      "status": "workout",
      "isCorrect": true
    },
    ...
  ]
}
```

---

## Testing Scenarios

### Scenario 1: Complete User Journey

**Step 1: Create Account**
```bash
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jane Smith",
    "email": "jane@example.com",
    "password": "Pass123!",
    "workoutDays": [1, 2, 4, 5]
  }'
```
Save the returned `token`

**Step 2: Create Today's Check-in (Workout Day)**
```bash
curl -X POST http://localhost:5000/api/checkin \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "date": "2024-03-31",
    "status": "workout",
    "notes": "Morning cardio session"
  }'
```
Response should show `"isCorrect": true`

**Step 3: Create Yesterday's Check-in (Rest Day - not scheduled)**
```bash
curl -X POST http://localhost:5000/api/checkin \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "date": "2024-03-30",
    "status": "rest",
    "notes": "Rest day"
  }'
```
Response should show `"isCorrect": true` if 2024-03-30 is not a workout day

**Step 4: Get Stats**
```bash
curl -X GET http://localhost:5000/api/checkin/history \
  -H "Authorization: Bearer <token>"
```

### Scenario 2: Test Streak Logic

Create check-ins for multiple days and verify:
- Correct days increase streak and discipline score
- Missed workout days reset streak
- Rest days on non-workout days maintain streak

---

## Common Error Responses

### 400 Bad Request
```json
{
  "message": "Date and status are required"
}
```

### 401 Unauthorized
```json
{
  "message": "No token provided"
}
```

### 409 Conflict
```json
{
  "message": "Email already registered"
}
```

### 500 Server Error
```json
{
  "message": "Server error creating check-in"
}
```

---

## Testing with Postman

1. **Create Environment**
   - Variable: `token`
   - Variable: `baseUrl` = `http://localhost:5000/api`
   - Variable: `date` = (current date in YYYY-MM-DD)

2. **Signup Request**
   - Method: POST
   - URL: `{{baseUrl}}/auth/signup`
   - Body: Use JSON from examples
   - Tests: `pm.environment.set("token", pm.response.json().token);`

3. **Subsequent Requests**
   - Add header: `Authorization: Bearer {{token}}`

4. **Check Results**
   - Verify response codes (201, 200, 400, 401, 409, 500)
   - Check JSON structure matches examples
   - Validate business logic (streak, discipline score)

---

## Notes

- All dates must be in `YYYY-MM-DD` format
- All timestamps are in UTC/ISO format
- Tokens expire after 30 days
- Only one check-in per user per day (enforced by unique index)
- Streak logic works backwards from today, not chronologically
