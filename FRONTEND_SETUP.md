# Frontend Setup & Configuration

## Installation

```bash
npm install
```

## Project Structure

```
src/
├── App.jsx                    # Main app component
├── main.jsx                   # Entry point
├── index.css                  # Global styles (Tailwind)
├── pages/
│   ├── Login.jsx             # Login page
│   ├── Signup.jsx            # Signup page
│   └── Dashboard.jsx         # Main dashboard
├── components/
│   ├── Navbar.jsx            # Top navigation
│   ├── StreakCard.jsx        # Stats cards
│   ├── CheckInButton.jsx     # Daily check-in
│   ├── CheckInHistory.jsx    # Recent check-ins
│   ├── CalendarHeatmap.jsx   # 90-day calendar
│   ├── RoutineSetup.jsx      # Routine configuration
│   └── ProtectedRoute.jsx    # Auth guard
├── services/
│   └── api.js                # API calls (Axios)
├── context/
│   └── AuthContext.jsx       # Auth state management
└── utils/
    └── dates.js              # Date utilities
```

## Running the App

**Development:**
```bash
npm run dev
```

App will be available at: http://localhost:5173

**Production Build:**
```bash
npm run build
npm run preview
```

## Configuration

### Environment Variables

Create `.env.local` (optional):
```
VITE_API_URL=http://localhost:5000/api
```

If not set, defaults to `http://localhost:5000/api`

### Tailwind CSS

Customizations are in `tailwind.config.js`:
- Color scheme: Dark mode with custom primary/secondary colors
- Font: System fonts (no custom imports)
- Responsive: Mobile-first design

## Components

### Navbar
Displays user information and logout button.

```jsx
<Navbar user={user} onLogout={handleLogout} />
```

### StreakCard
Displays stats with icon and value.

```jsx
<StreakCard
  label="Current Streak"
  value={5}
  icon="🔥"
  color="bg-orange-900"
/>
```

### CheckInButton
Daily check-in buttons for workout/rest/missed.

```jsx
<CheckInButton
  onCheckIn={handleCheckIn}
  workoutDays={[1, 2, 4, 5]}
  lastCheckIn={checkIn}
/>
```

### CalendarHeatmap
90-day GitHub-style calendar visualization.

```jsx
<CalendarHeatmap
  checkIns={checkIns}
  workoutDays={[1, 2, 4, 5]}
/>
```

### RoutineSetup
Configure which days are workout days.

```jsx
<RoutineSetup
  currentWorkoutDays={[1, 2, 4, 5]}
  onSave={handleSave}
  loading={false}
/>
```

### CheckInHistory
Display recent check-ins.

```jsx
<CheckInHistory
  checkIns={checkIns}
  workoutDays={[1, 2, 4, 5]}
  limit={10}
/>
```

## Services

### API Service (`src/services/api.js`)

#### Authentication
```javascript
import { authAPI } from './services/api';

// Signup
authAPI.signup({
  name: 'John',
  email: 'john@example.com',
  password: 'pass123',
  workoutDays: [1, 2, 4, 5]
});

// Login
authAPI.login({
  email: 'john@example.com',
  password: 'pass123'
});

// Get profile
authAPI.getProfile();

// Update routine
authAPI.updateRoutine([1, 3, 5, 6]);
```

#### Check-ins
```javascript
import { checkinAPI } from './services/api';

// Create check-in
checkinAPI.create({
  date: '2024-03-31',
  status: 'workout',
  notes: 'Great session!'
});

// Get history
checkinAPI.getHistory({
  start: '2024-03-01',
  end: '2024-03-31',
  limit: 30
});

// Update check-in
checkinAPI.update(checkInId, {
  status: 'rest',
  notes: 'Updated'
});
```

#### Statistics
```javascript
import { statsAPI } from './services/api';

// Get stats
statsAPI.getStats();
```

## Context (State Management)

### AuthContext
Manages user authentication and profile.

```javascript
import { useAuth } from './context/AuthContext';

function MyComponent() {
  const { user, token, signup, login, logout, updateRoutine } = useAuth();
  
  return <div>{user?.name}</div>;
}
```

Available properties:
- `user` - Current user object
- `token` - JWT token
- `loading` - Loading state
- `isAuthenticated` - Boolean flag
- `signup(name, email, password, workoutDays)` - Register
- `login(email, password)` - Login
- `logout()` - Logout
- `updateRoutine(workoutDays)` - Update routine

## Utilities

### Date Utilities (`src/utils/dates.js`)

```javascript
import {
  getDayName,
  getFullDayName,
  getDayOfWeek,
  formatDate,
  getDateString,
  getTodayString,
  getYesterdayString,
  getDateRange
} from './utils/dates';

getDayName(1);           // "Mon"
getFullDayName(1);       // "Monday"
getDayOfWeek('2024-03-31'); // 0-6
formatDate('2024-03-31');    // "Sun, Mar 31, 2024"
getDateString();         // "2024-03-31"
getTodayString();        // "2024-03-31"
getYesterdayString();    // "2024-03-30"
getDateRange(90);        // Array of 90 dates
```

## Pages

### Login Page
Email and password login. Links to signup.

### Signup Page
Registration with:
- Name, email, password
- Workout day selection (7 buttons)
- Default routine: Mon, Tue, Thu, Fri

### Dashboard
Main app with:
- Stats cards (4 columns)
- Daily check-in buttons
- 90-day calendar heatmap
- Recent check-in history
- Routine management (sidebar)
- Info card with instructions

## Styling

### Tailwind CSS
- Dark theme with custom colors
- Responsive grid layouts
- Hover and focus states
- Utility-first CSS

### Global Styles (`src/index.css`)
- Form input styling
- Button transitions
- Dark background
- Focus ring styles

## Protected Routes

Routes require authentication:
- `/dashboard` - Main dashboard
- `/` - Redirects to dashboard

Public routes:
- `/login` - Login page
- `/signup` - Signup page

Unauthenticated users are redirected to `/login`.

## Local Storage

The app stores in browser's localStorage:
- `token` - JWT token for API calls
- `user` - Current user object (JSON)

These persist across page refreshes until user logs out.

## Deployment to Vercel

1. **Push to GitHub**
```bash
git push origin main
```

2. **Import to Vercel**
- Go to https://vercel.com/new
- Select GitHub repository
- Build command: `npm run build`
- Output directory: `dist`
- Environment: `VITE_API_URL=your-backend-url`

3. **Configuration**
```
Build Command: npm run build
Output Directory: dist
Environment Variables:
  VITE_API_URL=https://your-backend.render.com/api
```

The app will auto-deploy on every push to main branch!

## Troubleshooting

### API Calls Failing
- Check if backend is running on port 5000
- Verify `VITE_API_URL` in environment
- Check browser console for CORS errors

### Login Page Loop
- Ensure token is being saved to localStorage
- Check token expiration (30 days)
- Verify JWT_SECRET matches between frontend and backend

### Dashboard Not Loading
- Verify user is authenticated
- Check if backend `/api/user/stats` endpoint works
- Look at Network tab for failed requests

### Styles Not Applying
- Run `npm run dev` to rebuild Tailwind
- Clear browser cache
- Check if PostCSS is processing correctly
