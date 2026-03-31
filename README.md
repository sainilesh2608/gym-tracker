# Smart Gym Discipline Tracker 🏋️

A full-stack web application that helps gym users maintain consistency by tracking workout days, planned rest days, and missed days—not just daily streaks!

## 🎯 Core Concept

Instead of blindly tracking daily streaks that break on rest days, this app intelligently tracks whether you're **following your planned workout routine**.

**Smart Streak Logic:**
- ✅ Workout day + Worked out → Streak continues
- 🛌 Rest day + Rested → Streak continues
- ❌ Workout day + Missed → **Streak breaks**
- 🛌 Rest day + Worked out → Flag as incorrect

---

## 🚀 Quick Start

### Prerequisites
- Node.js (v16+)
- MongoDB (local or Atlas)
- npm or yarn

### Backend Setup

```bash
cd backend
cp .env.example .env
# Edit .env with your MongoDB URI and JWT_SECRET
npm install
npm run dev
```

Backend runs on: **http://localhost:5000**

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on: **http://localhost:5173**

---

## 📁 Project Structure

```
gym-project/
├── backend/              # Express.js + MongoDB
│   ├── config/          # Database connection
│   ├── models/          # User, CheckIn schemas
│   ├── controllers/     # Business logic
│   ├── routes/          # API endpoints
│   ├── middleware/      # JWT authentication
│   └── server.js        # Main server file
│
└── frontend/            # React + Vite
    ├── src/
    │   ├── pages/       # Login, Signup, Dashboard
    │   ├── components/  # Reusable UI components
    │   ├── services/    # API calls
    │   ├── context/     # Auth context
    │   ├── utils/       # Helper functions
    │   └── App.jsx      # Main app
    └── public/          # Static files
```

---

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user profile
- `PUT /api/auth/routine` - Update workout routine

### Check-ins
- `POST /api/checkin` - Create check-in
- `GET /api/checkin/history` - Get check-in history
- `PUT /api/checkin/:id` - Update check-in

### Statistics
- `GET /api/user/stats` - Get user stats and 90-day data

---

## 💾 Database Models

### User Schema
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  workoutDays: [Number], // 0-6 (0=Sunday, 6=Saturday)
  currentStreak: Number,
  longestStreak: Number,
  totalActiveDays: Number,
  disciplineScore: Number,
  timezone: String
}
```

### CheckIn Schema
```javascript
{
  userId: ObjectId,
  date: String (YYYY-MM-DD),
  status: 'workout' | 'rest' | 'missed',
  notes: String,
  isCorrect: Boolean, // Was this the right action?
  createdAt: Date
}
```

---

## 🧠 Smart Streak Logic

The magic is in `calculateStreak()` function in `checkinController.js`:

1. **Fetch all check-ins** sorted by newest first
2. **Iterate through each day:**
   - If day is correct (user did what they were supposed to do) → increment streak
   - If day is missed (user missed a planned workout) → reset streak
3. **Calculate:**
   - `currentStreak` - Consecutive correct days from today backwards
   - `longestStreak` - All-time maximum streak
   - `disciplineScore` - Correct days / Total days × 100

---

## 🎨 Frontend Features

### Dashboard
- **Stats Cards**: Current streak, longest streak, total active days, discipline score
- **Daily Check-in**: Quick buttons for today's status
- **Calendar Heatmap**: 90-day visual calendar (GitHub style)
- **Check-in History**: Recent 14 days of activity
- **Routine Setup**: Edit your workout days

### Color System
- 🟢 **Green** - Workout completed correctly
- 🔵 **Blue** - Rest day taken correctly
- 🔴 **Red** - Missed workout or incorrect action
- ⚫ **Gray** - No check-in

---

## 🔐 Authentication

- **JWT Tokens**: 30-day expiration
- **Password Hashing**: bcryptjs with salt rounds
- **Protected Routes**: Middleware validates tokens on every request
- **Auto-logout**: If token expires, user is redirected to login

---

## 🚨 Key Features Implemented

✅ Smart streak logic (doesn't break on rest days)
✅ JWT-based authentication
✅ User routine customization
✅ Calendar heatmap visualization
✅ Discipline score calculation
✅ Check-in history tracking
✅ Responsive dark mode UI
✅ Prevent duplicate check-ins per day
✅ ISO date format for consistency
✅ Full error handling

---

## 🚀 Deployment

### Frontend (Vercel)
```bash
cd frontend
npm run build
# Deploy 'dist' folder to Vercel
```

### Backend (Render)
```bash
# Set environment variables on Render:
# MONGODB_URI
# JWT_SECRET
# NODE_ENV=production
# FRONTEND_URL=your-vercel-url

# Push to GitHub and connect to Render
```

---

## 🛠️ Development

### Start Both Servers (in separate terminals)

**Terminal 1:**
```bash
cd backend
npm run dev
```

**Terminal 2:**
```bash
cd frontend
npm run dev
```

### Environment Variables

**Backend (.env)**
```
MONGODB_URI=mongodb://localhost:27017/gym-tracker
JWT_SECRET=your-super-secret-key
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

**Frontend (.env.local)** (optional)
```
VITE_API_URL=http://localhost:5000/api
```

---

## 📊 Testing the App

1. **Signup**: Create account with workout days (e.g., Mon, Wed, Fri, Sat)
2. **Check-in**: Mark today as "Worked Out" or "Rest"
3. **Verify Streak**: Should see stats update
4. **Test Logic**: 
   - Mark a workout day as "Worked Out" → streak continues ✅
   - Mark a rest day as "Rest" → streak continues ✅
   - Mark a workout day as "Missed" → streak resets ✅
5. **Calendar**: Check 90-day heatmap visualization

---

## 🐛 Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running locally OR update MONGODB_URI to your Atlas cluster

### CORS Error
- Frontend and backend must have correct URLs in .env files
- Check backend CORS config for frontend origin

### Token Expired
- User should logout and login again to get new token

### Duplicate Check-in Error
- Indexed check-in (userId, date) ensures only one per day

---

## 📝 Future Enhancements

- 📲 Push notifications/reminders
- 📊 Weekly summary reports
- 🎯 Goal setting with targets
- 🏆 Leaderboard system
- 📈 Analytics dashboard
- 🔗 Social sharing
- 📱 Mobile app (React Native)

---

## 📄 License

MIT

---

## 👨‍💻 Built With

- **Frontend**: React 18, Vite, Tailwind CSS, React Router, Axios
- **Backend**: Express.js, MongoDB, Mongoose, JWT, bcryptjs
- **Deployment**: Vercel (Frontend), Render (Backend)

Enjoy building your discipline streak! 🔥
