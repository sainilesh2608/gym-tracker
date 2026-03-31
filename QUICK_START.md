# Quick Start Guide

Get the app running in 5 minutes!

## Prerequisites
- Node.js v16+ installed
- MongoDB running locally OR Atlas account
- Code editor (VS Code, etc.)

---

## Local Development Setup

### 1. Clone/Extract Project
```bash
cd gym\ project
```

### 2. Backend Setup
```bash
cd backend

# Copy environment template
cp .env.example .env

# Edit .env with your MongoDB URI
# MONGODB_URI=mongodb://localhost:27017/gym-tracker
# Or use MongoDB Atlas URI

# Install dependencies
npm install

# Start backend
npm run dev
```

✅ Backend runs on: **http://localhost:5000**

### 3. Frontend Setup (New Terminal)
```bash
cd frontend

# Install dependencies
npm install

# Start frontend
npm run dev
```

✅ Frontend runs on: **http://localhost:5173**

---

## First Time Using the App

### Step 1: Signup
1. Open http://localhost:5173
2. Click "Sign Up"
3. Fill in name, email, password
4. **Select workout days** (e.g., Mon, Wed, Fri, Sat)
5. Click "Sign Up"

### Step 2: Dashboard
1. See your stats (all zeros to start)
2. Click **"✅ Worked Out"** or **"🛌 Rest Day"** for today
3. Watch stats update!

### Step 3: Add More Check-ins
1. Click "History" or refresh
2. Click dates in the past
3. Mark them as workout/rest/missed
4. Watch streak and discipline score update

### Step 4: Edit Routine
1. Click "Edit Routine" on dashboard
2. Change your workout days
3. Stats will recalculate based on new routine

---

## Understanding the Dashboard

### 📊 Stats Cards
- **🔥 Current Streak** - Consecutive correct days (resets only on missed workouts)
- **🏆 Longest Streak** - All-time best streak
- **📅 Active Days** - Total check-ins made
- **⚡ Discipline Score** - Percentage of correct check-ins

### 📝 Check-in Buttons
- **✅ Worked Out** - You did the workout today
- **🛌 Rest Day** - You rested today (for rest days)
- **❌ Missed** - You missed a planned workout

### 📅 Calendar Heatmap
- **🟢 Green** - Workout completed correctly
- **🔵 Blue** - Rest day taken correctly
- **🔴 Red** - Missed or incorrect action
- **⚫ Gray** - No check-in

### 📋 Check-in History
Shows recent check-ins with badges showing if they were correct

---

## Smart Streak Logic Examples

### Example 1: Monday-Friday Routine [1, 2, 3, 4, 5]

| Date | Day | Expected | Action | Result | Correct? |
|------|-----|----------|--------|--------|----------|
| Sun 3/31 | Sun | Rest | Rest | ✅ | Yes |
| Mon 4/1 | Mon | Workout | Workout | ✅ | Yes |
| Tue 4/2 | Tue | Workout | Rest | 🔴 | No |
| Wed 4/3 | Wed | Workout | Missed | ❌ | No |
| **Current Streak** | | | | **0** (Reset on Wed) |

### Example 2: Same Routine, Perfect Week

| Date | Day | Expected | Action | Result | Correct? |
|------|-----|----------|--------|--------|----------|
| Mon 4/1 | Mon | Workout | Workout | ✅ | Yes |
| Tue 4/2 | Tue | Workout | Workout | ✅ | Yes |
| Wed 4/3 | Wed | Rest | Rest | ✅ | Yes |
| Thu 4/4 | Thu | Workout | Workout | ✅ | Yes |
| Fri 4/5 | Fri | Workout | Workout | ✅ | Yes |
| **Current Streak** | | | | **5** |
| **Discipline Score** | | | | **100%** |

---

## Common Commands

### Backend
```bash
cd backend
npm run dev        # Start with auto-reload
npm start          # Start for production
npm install        # Install dependencies
```

### Frontend
```bash
cd frontend
npm run dev        # Start dev server
npm run build      # Build for production
npm run preview    # Preview production build
npm install        # Install dependencies
```

---

## File Structure Quick Reference

### Key Backend Files
- `server.js` - Main server entry point
- `controllers/authController.js` - Signup/login logic
- `controllers/checkinController.js` - **Smart streak calculation** ⭐
- `models/User.js` - User schema
- `models/CheckIn.js` - Check-in schema
- `middleware/auth.js` - JWT verification

### Key Frontend Files
- `src/App.jsx` - Main app with routing
- `src/pages/Dashboard.jsx` - Main dashboard (most action here)
- `src/components/CheckInButton.jsx` - Daily check-in UI
- `src/context/AuthContext.jsx` - Authentication state
- `src/services/api.js` - API configuration

---

## Useful Links

| Resource | URL |
|----------|-----|
| View Console Logs | Browser DevTools (F12) → Console |
| Backend Logs | Terminal where `npm run dev` runs |
| Frontend Logs | Browser DevTools → Console |
| API Status | http://localhost:5000/api/health |
| MongoDB Compass | Install to browse local DB |

---

## Testing the Smart Logic

1. **Create account** with days [1, 2, 4, 5] (Mon, Tue, Thu, Fri)
2. **Create check-in for today:**
   - If today is Monday-Fri: Mark as "Workout"
   - If today is Sat-Sun: Mark as "Rest"
3. **Check stats:**
   - Streak should be 1
   - Discipline score should be 100%
4. **Create past check-ins:**
   - Add last 7 days with correct actions
   - Streak should climb to 7
   - Add a missed workout day
   - Streak should reset to 0

---

## Troubleshooting

### Backend won't start
```bash
# Delete node_modules and reinstall
rm -rf node_modules
npm install
npm run dev
```

### Port already in use
```bash
# Backend uses 5000, frontend uses 5173
# If busy, edit vite.config.js (frontend) or server.js (backend)
```

### MongoDB connection fails
```bash
# Make sure MongoDB is running
# macOS: brew services start mongodb-community
# Linux: sudo systemctl start mongod
# Windows: net start MongoDB
```

### "Email already registered" on signup
- Use a different email address
- Or delete the user from MongoDB directly

### CORS errors in browser
- Make sure backend is running on http://localhost:5000
- Check vite.config.js proxy settings

---

## Next Steps After Testing

1. ✅ Understand the streak logic (read `checkinController.js`)
2. ✅ Customize colors/styling (edit `tailwind.config.js`)
3. ✅ Add more features (notifications, export data, etc.)
4. ✅ Deploy to Vercel + Render (see `DEPLOYMENT.md`)
5. ✅ Share with friends!

---

## Pro Tips

- 💡 Use "Add notes" button to track workout details
- 📱 Mobile responsive - works great on phones
- 🌙 Dark mode by default - easy on eyes
- 📊 Calendar shows entire history - scroll to see past
- 🎯 Edit routine anytime - stats auto-recalculate
- 📤 Perfect for sharing progress with friends

---

**Happy tracking! Your discipline 🔥 awaits!**
