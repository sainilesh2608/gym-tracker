# Project Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│  FRONTEND (React + Vite)                                       │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  User Interface                                         │   │
│  │  ├─ Signup/Login Pages                                 │   │
│  │  ├─ Dashboard (Stats, Check-in, Calendar)             │   │
│  │  └─ Routine Configuration                              │   │
│  │                                                         │   │
│  │  State Management (Context API)                        │   │
│  │  └─ AuthContext (User, Token, Auth Functions)         │   │
│  │                                                         │   │
│  │  HTTP Client (Axios)                                  │   │
│  │  └─ API Service with interceptors                      │   │
│  └─────────────────────────────────────────────────────────┘   │
│                            │                                    │
│                  (HTTPS/API Calls)                             │
│                            │                                    │
│                            ▼                                    │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  BACKEND (Express.js)                                         │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  API Routes                                             │   │
│  │  ├─ /api/auth/* (signup, login, profile, routine)     │   │
│  │  ├─ /api/checkin/* (create, history, update)          │   │
│  │  └─ /api/user/stats (get stats)                        │   │
│  │                                                         │   │
│  │  Controllers (Business Logic)                          │   │
│  │  ├─ authController                                     │   │
│  │  │  └─ Signup, Login, Profile, Update Routine         │   │
│  │  └─ checkinController                                  │   │
│  │     ├─ createCheckIn                                   │   │
│  │     ├─ calculateStreak [SMART LOGIC ⭐]               │   │
│  │     ├─ getHistory                                      │   │
│  │     └─ getUserStats                                    │   │
│  │                                                         │   │
│  │  Middleware                                            │   │
│  │  └─ JWT Authentication & Verification                 │   │
│  │                                                         │   │
│  │  Models (Mongoose)                                     │   │
│  │  ├─ User (email, password, routine, stats)            │   │
│  │  └─ CheckIn (date, status, isCorrect)                 │   │
│  └─────────────────────────────────────────────────────────┘   │
│                            │                                    │
│                  (MongoDB Connection)                          │
│                            │                                    │
│                            ▼                                    │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  DATABASE (MongoDB)                                           │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  Collections                                            │   │
│  │  ├─ users (indexes: email unique)                      │   │
│  │  └─ checkins (indexes: userId+date unique)             │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## Data Flow

### Authentication Flow
```
1. User submits email/password → Frontend
2. Frontend calls POST /api/auth/login → Backend
3. Backend:
   - Find user by email
   - Compare password hash (bcryptjs)
   - Generate JWT token (30-day expiry)
   - Return token + user data
4. Frontend:
   - Store token in localStorage
   - Store user in localStorage
   - Redirect to dashboard
5. All future requests include: Authorization: Bearer <token>
```

### Check-in Flow
```
1. User clicks "✅ Worked Out" or "🛌 Rest Day" → Frontend
2. Frontend calls POST /api/checkin with {date, status} → Backend
3. Backend:
   - Validate date/status format
   - Check if check-in already exists (409 if yes)
   - Get user's workout routine
   - Calculate if action was correct
   - Save check-in to database
   - Calculate new streak
   - Calculate new discipline score
   - Update user stats
   - Return updated stats
4. Frontend:
   - Show confirmation
   - Update stats display
   - Refresh check-in history
   - Show calendar update
```

### Streak Calculation Flow
```
1. User creates check-in with status "workout", "rest", or "missed"
2. Backend calls calculateStreak(userId):
   a. Fetch all check-ins for user (sorted newest first)
   b. For each check-in:
      - Determine expected action (based on workout schedule)
      - Check if actual action matches expected
      - If correct: increment currentStreak, add to totalCorrect
      - If missed: reset currentStreak to 0
   c. Return currentStreak, longestStreak, totalCorrect
3. Calculate disciplineScore = (totalCorrect / totalCheckIns) × 100
4. Update user document with new stats
```

---

## Database Schema

### Users Collection
```javascript
{
  _id: ObjectId,
  name: String,
  email: String (unique index),
  password: String (bcrypt hashed),
  workoutDays: [Number], // 0-6 (Sunday-Saturday)
  timezone: String,
  
  // Cached stats (updated on each check-in)
  currentStreak: Number,
  longestStreak: Number,
  totalActivedays: Number,
  disciplineScore: Number,
  
  createdAt: Date,
  updatedAt: Date
}
```

### CheckIns Collection
```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref User),
  date: String, // "YYYY-MM-DD" format
  status: String, // "workout" | "rest" | "missed"
  notes: String,
  isCorrect: Boolean, // Was this the right action?
  createdAt: Date,
  updatedAt: Date
}

// Unique index on (userId, date) - one per day per user
```

---

## API Architecture

### REST Endpoints
```
Public:
  POST   /api/auth/signup          → User registration
  POST   /api/auth/login           → User login

Protected (JWT Required):
  GET    /api/auth/me              → Current user profile
  PUT    /api/auth/routine         → Update workout routine
  
  POST   /api/checkin              → Create check-in
  GET    /api/checkin/history      → Get check-in history
  PUT    /api/checkin/:id          → Update check-in
  
  GET    /api/user/stats           → Get user statistics
```

### Response Format
```json
{
  "message": "Description",
  "data": { /* response data */ }
}
```

### Error Format
```json
{
  "message": "Error description"
}
```

---

## Key Algorithms

### Smart Streak Calculation ⭐

**Algorithm:**
```
INPUT: userId
OUTPUT: {currentStreak, longestStreak, totalCorrect}

1. Get user's workoutDays: [1, 2, 4, 5] (example)
2. Fetch all checkIns for user (sorted by date DESC)
3. Initialize: currentStreak = 0, longestStreak = 0, totalCorrect = 0

4. FOR EACH checkIn in checkIns (newest first):
     dayOfWeek = getDayOfWeek(checkIn.date)
     isExpectedWorkout = workoutDays.includes(dayOfWeek)
     
     IF checkIn.status == "workout":
       isCorrect = isExpectedWorkout
     ELSE IF checkIn.status == "rest":
       isCorrect = NOT isExpectedWorkout
     ELSE IF checkIn.status == "missed":
       isCorrect = isExpectedWorkout  // Missing a workout is wrong
     
     IF isCorrect:
       currentStreak += 1
       totalCorrect += 1
     ELSE IF checkIn.status == "missed":
       longestStreak = MAX(longestStreak, currentStreak)
       currentStreak = 0

5. longestStreak = MAX(longestStreak, currentStreak)

6. RETURN {currentStreak, longestStreak, totalCorrect}
```

**Key Points:**
- Streaks are calculated backwards from today
- Streaks reset ONLY on missed workouts, not on rest days
- "Correct" is determined by expected action vs actual action
- Stats cached on user document for quick read

---

## Authentication Flow

### JWT Token Structure
```
Header: {
  "alg": "HS256",
  "typ": "JWT"
}

Payload: {
  "userId": "ObjectId",
  "iat": 1640000000,
  "exp": 1700000000  // 30 days from issued at
}

Signature: HMAC(Header.Payload, JWT_SECRET)
```

### Protected Route Middleware
```javascript
authenticate(req, res, next) {
  1. Extract token from Authorization header
  2. Verify token with JWT_SECRET
  3. Extract userId from token payload
  4. Attach to req.user = {userId}
  5. Call next() to proceed
  6. If invalid/expired: return 401
}
```

---

## Frontend Architecture

### Component Hierarchy
```
App
├── AuthProvider (Context)
├── Router
│   ├── /login → Login page
│   ├── /signup → Signup page
│   └── /dashboard → Protected route
│       └── Dashboard
│           ├── Navbar
│           ├── StreakCard (×4 stats)
│           ├── CheckInButton
│           ├── CalendarHeatmap
│           ├── CheckInHistory
│           └── RoutineSetup (sidebar)
```

### State Management
```
AuthContext (Global):
├── user (current user object)
├── token (JWT token)
├── loading (auth check in progress)
├── isAuthenticated (boolean)
├── signup() → register user
├── login() → authenticate user
├── logout() → clear auth
└── updateRoutine() → update workout days

Component State:
├── Dashboard: stats, checkIns, loading, showRoutineSetup
├── CheckInButton: notes, showNotes, loading
└── CalendarHeatmap: (no component state, computed from props)
```

### Service Layer
```
api.js
├── Axios instance with interceptors
├── Auto add Authorization header
├── Handle 401 errors (auto logout)
└── Error handling

authAPI
├── signup(data)
├── login(data)
├── getProfile()
└── updateRoutine(days)

checkinAPI
├── create(data)
├── getHistory(params)
└── update(id, data)

statsAPI
└── getStats()
```

---

## Key Features & Implementation

| Feature | Frontend | Backend | Logic |
|---------|----------|---------|-------|
| **Auth** | Login/Signup forms | JWT generation | bcrypt password hashing |
| **Routine Setup** | Day selection UI | Store in User model | 7-button grid selector |
| **Daily Check-in** | 3 action buttons | Create CheckIn record | Enable only once per day |
| **Streak Calculation** | Display in card | Complex algorithm | Iterate check-ins, calculate |
| **Discipline Score** | Show percentage | Calculate after each check-in | correct_days / total_days × 100 |
| **Calendar Heatmap** | 90-day grid | Fetch last 90 days | Color code by status |
| **History** | Scrollable list | Query with filters | Sort by date DESC, limit 30 |
| **Stats Dashboard** | 4 cards + sidebar | Query database | All stats in single endpoint |

---

## Tech Stack Details

### Frontend
| Technology | Purpose | Version |
|-----------|---------|---------|
| React | UI library | 18.2 |
| Vite | Build tool & dev server | 4.4 |
| Tailwind CSS | Utility CSS | 3.3 |
| Axios | HTTP client | 1.5 |
| React Router | Navigation | 6.15 |
| Context API | State management | Built-in |

### Backend
| Technology | Purpose | Version |
|-----------|---------|---------|
| Express.js | Web framework | 4.18 |
| MongoDB | Database | 5.0+ |
| Mongoose | ODM | 7.5 |
| JWT | Authentication | 9.1 |
| bcryptjs | Password hashing | 2.4 |
| CORS | Cross-origin | 2.8 |
| Validator | Input validation | 7.0 |

---

## Error Handling

### Frontend
```
User Action → API Call → Response
  │
  ├─ 2xx → Success: Update UI
  ├─ 400 → Bad Request: Show error message
  ├─ 401 → Unauthorized: Logout + Redirect login
  ├─ 409 → Conflict: Show duplicate error
  └─ 5xx → Server Error: Show generic error
```

### Backend
```
Request → Validation → Database Operation
  │
  ├─ Invalid input → 400 Bad Request
  ├─ No token → 401 Unauthorized
  ├─ Email exists → 409 Conflict
  ├─ User not found → 404 Not Found
  └─ Database error → 500 Server Error
```

---

## Performance Considerations

1. **Database Indexing**
   - `user.email` (unique) - Fast email lookup
   - `checkin.userId + date` (unique) - Prevent duplicates

2. **Caching**
   - Stats cached on user document
   - Only recalculated on check-in

3. **Query Optimization**
   - Fetch only necessary fields
   - Limit history queries (30 by default)
   - Use compound indexes

4. **Frontend Optimization**
   - Lazy load check-in history
   - Memoize expensive computations
   - Minimize re-renders with proper key props

---

## Security

1. **Authentication**
   - JWT tokens with 30-day expiry
   - Secure password hashing (bcryptjs)
   - Tokens stored in localStorage (consider httpOnly cookies for production)

2. **Authorization**
   - All endpoints verify JWT token
   - Users can only access own data
   - Check-in update verifies ownership

3. **Input Validation**
   - Email format validation
   - Status enum validation
   - Date format validation (YYYY-MM-DD)
   - Day range validation (0-6)

4. **CORS**
   - Restricted to frontend URL
   - Configurable per environment

---

## Deployment Architecture

```
├─ Vercel (Frontend)
│  └─ Serves static React app
│     └─ Calls API at Render
│
├─ Render (Backend)
│  └─ Node.js/Express server
│     └─ Connects to MongoDB Atlas
│
└─ MongoDB Atlas (Database)
   └─ Hosted MongoDB cluster
```

Each service scales independently!

---

This architecture is designed to be:
- ✅ **Scalable** - Can add caching, background jobs, etc.
- ✅ **Maintainable** - Clear separation of concerns
- ✅ **Secure** - JWT auth, input validation, error handling
- ✅ **Performant** - Indexed queries, cached stats
- ✅ **Flexible** - Easy to add features or change UI
