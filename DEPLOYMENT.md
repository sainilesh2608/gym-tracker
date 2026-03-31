# Deployment Guide

## Prerequisites

- GitHub account with repositories
- Vercel account (free tier available)
- Render account (free tier available) 
- MongoDB Atlas account (free tier available)

---

## Step 1: Setup MongoDB Atlas (Database)

### 1.1 Create MongoDB Atlas Account
1. Go to https://www.mongodb.com/cloud/atlas
2. Sign up for free account
3. Create organization and project

### 1.2 Create Cluster
1. Click "Create Deployment"
2. Choose "Free" tier
3. Select region close to you
4. Name: `gym-tracker`
5. Wait for cluster to deploy

### 1.3 Create Database User
1. Go to "Database Access"
2. Click "Add New Database User"
3. Username: `gym_tracker_user`
4. Password: Generate secure password (save it!)
5. Built-in roles: "Database User"

### 1.4 Configure Network Access
1. Go to "Network Access"
2. Click "Add IP Address"
3. Allow access from anywhere: `0.0.0.0/0` (for testing)
4. In production, restrict to application IP

### 1.5 Get Connection String
1. Go to "Databases"
2. Click "Overview"
3. Click "Connect"
4. Choose "Connect your application"
5. Copy connection string
6. Replace `<password>` with your database user password
7. Replace `<database>` with `gym_tracker`

Example:
```
mongodb+srv://gym_tracker_user:PASSWORD@gym-tracker.xxxxx.mongodb.net/gym_tracker?retryWrites=true&w=majority
```

---

## Step 2: Deploy Backend to Render

### 2.1 Prepare Backend
```bash
cd backend

# Ensure package.json has correct scripts
# Should have: "start": "node server.js"

# Create .env.production (for reference)
# Don't commit this - use Render's environment variables instead
```

### 2.2 Push to GitHub
```bash
cd backend
git init
git add .
git commit -m "Initial backend setup"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/gym-tracker-backend.git
git push -u origin main
```

### 2.3 Connect to Render
1. Go to https://render.com
2. Sign up and login
3. Click "New +" → "Web Service"
4. Connect GitHub account
5. Select `gym-tracker-backend` repository
6. Configure:
   - **Name:** `gym-tracker-backend`
   - **Environment:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** Free (0.5 CPU, 512 MB RAM)

### 2.4 Set Environment Variables
In Render dashboard:
1. Go to your web service
2. Click "Environment"
3. Add variables:
   ```
   MONGODB_URI=mongodb+srv://gym_tracker_user:PASSWORD@gym-tracker.xxxxx.mongodb.net/gym_tracker?retryWrites=true&w=majority
   JWT_SECRET=your-super-secret-jwt-key-here-make-it-very-random
   NODE_ENV=production
   FRONTEND_URL=https://your-vercel-url.vercel.app
   PORT=3000
   ```

### 2.5 Deploy
1. Render auto-deploys when you push to main
2. Check "Logs" tab to see deployment progress
3. Wait for "Build successful"
4. Copy the service URL (e.g., `https://gym-tracker-backend.onrender.com`)

**Note:** Render spins down free tier apps after 15 minutes of inactivity. First request takes ~30 seconds.

---

## Step 3: Deploy Frontend to Vercel

### 3.1 Prepare Frontend
```bash
cd frontend

# Update vite.config.js for production API URL
# Will auto-detect from build environment
```

### 3.2 Push to GitHub
```bash
cd frontend
git init
git add .
git commit -m "Initial frontend setup"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/gym-tracker-frontend.git
git push -u origin main
```

### 3.3 Import to Vercel
1. Go to https://vercel.com/new
2. Select "Import Git Repository"
3. Paste frontend repo URL
4. Select "Create a new team" or existing one
5. Click "Import"

### 3.4 Configure Project
1. **Project Name:** `gym-tracker-frontend`
2. **Framework Preset:** Vite
3. **Build Command:** `npm run build`
4. **Output Directory:** `dist`
5. **Install Command:** `npm install`

### 3.5 Set Environment Variables
In Vercel dashboard:
1. Go to "Settings" → "Environment Variables"
2. Add variables for each environment:
   ```
   VITE_API_URL=https://gym-tracker-backend.onrender.com/api
   ```
3. Apply to: Production, Preview, Development

### 3.6 Deploy
1. Click "Deploy"
2. Vercel auto-builds and deploys
3. Wait for "Ready" status
4. Click "Visit" to see your live app!

Vercel URL: `https://your-project-name.vercel.app`

---

## Step 4: Update Backend Configuration

After getting Vercel URL:

1. Go to Render dashboard
2. Edit backend service
3. Update `FRONTEND_URL`:
   ```
   FRONTEND_URL=https://your-project-name.vercel.app
   ```
4. Render auto-redeploys

---

## Post-Deployment Testing

### Test Web App
1. Go to `https://your-vercel-url.vercel.app`
2. Signup with test account
3. Create check-ins
4. Verify stats update

### Test Backend Health
```bash
curl https://gym-tracker-backend.onrender.com/api/health
```

Should return:
```json
{
  "message": "Server is running"
}
```

### Test API
```bash
# Signup
curl -X POST https://gym-tracker-backend.onrender.com/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "Test123!",
    "workoutDays": [1, 3, 5]
  }'
```

---

## Troubleshooting

### 502 Bad Gateway Error
- Backend service crashed or not responding
- Check Render logs for errors
- Common causes:
  - MongoDB connection string incorrect
  - Missing environment variables
  - Node version incompatibility

### CORS Errors on Frontend
- Backend CORS not configured for Vercel URL
- Update `FRONTEND_URL` in backend env vars
- Wait for Render redeploy

### Database Connection Failed
- Check MongoDB Atlas IP whitelist (should include Render IPs)
- Verify connection string is correct
- Ensure database user password doesn't have special chars (URL encode if needed)

### Frontend Shows Blank Page
- Check browser console for errors
- Verify API URL is correct in env vars
- Check if backend is responding

---

## Monitoring

### Render Logs
```
https://dashboard.render.com → Select service → Logs tab
```

### Vercel Analytics
```
https://vercel.com → Select project → Analytics
```

### MongoDB Monitoring
```
https://cloud.mongodb.com → Select cluster → Monitoring
```

---

## Custom Domain (Optional)

### Vercel
1. Go to project settings
2. Click "Domains"
3. Add custom domain
4. Update DNS records as instructed

### Render
1. Go to service settings
2. Click "Custom Domain"
3. Add domain
4. Update DNS records

---

## Continuous Deployment

Both Vercel and Render automatically redeploy when you push to main branch:

```bash
# Backend
cd backend
git add .
git commit -m "Your changes"
git push origin main
# Render auto-deploys

# Frontend
cd frontend
git add .
git commit -m "Your changes"
git push origin main
# Vercel auto-deploys
```

---

## Production Checklist

- [ ] MongoDB Atlas cluster created and secured
- [ ] Backend environment variables set (Render)
- [ ] Frontend environment variables set (Vercel)
- [ ] Backend deployed successfully
- [ ] Frontend deployed successfully
- [ ] CORS configured correctly
- [ ] Database accessible from backend
- [ ] Test signup/login flow
- [ ] Test check-in functionality
- [ ] Monitor logs for errors
- [ ] Set up automated backups (MongoDB)

---

## Cost Estimation (Free Tier)

- **MongoDB Atlas:** Free forever (512MB storage)
- **Render:** Free (auto-sleeps after 15 min inactivity)
- **Vercel:** Free (unlimited requests)

**Total cost:** $0/month on free tier

For production with consistent uptime:
- Render Pro: $7/month per service
- Vercel: Free or Pro ($20/month)
- MongoDB: Free to paid based on usage

---

## Next Steps

1. ✅ Deploy backend to Render
2. ✅ Deploy frontend to Vercel
3. Test thoroughly in production
4. Share URL with friends
5. Gather feedback and iterate
6. Consider paid tiers for better uptime
