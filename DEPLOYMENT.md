# Deployment Guide

This guide covers deploying both the backend and frontend of the Live Polling System.

## Option 1: Railway (Recommended - Easy & Free Tier)

### Backend Deployment on Railway

1. **Sign up** at [railway.app](https://railway.app)
2. **Create New Project** → "Deploy from GitHub repo"
3. **Connect your GitHub repository**
4. **Add Service** → Select your repo → Choose `backend` folder
5. **Configure Environment Variables**:
   - `PORT` = `5000` (or leave default)
   - `MONGO_URI` = Your MongoDB Atlas connection string
6. **Deploy**: Railway will auto-detect Node.js and deploy
7. **Note the deployed URL** (e.g., `https://your-app.railway.app`)

### Frontend Deployment on Vercel

1. **Sign up** at [vercel.com](https://vercel.com)
2. **Import Project** → Connect GitHub repo
3. **Configure**:
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `build`
4. **Environment Variables**:
   - `REACT_APP_API_BASE_URL` = Your Railway backend URL (e.g., `https://your-app.railway.app`)
5. **Deploy**

---

## Option 2: Render (Free Tier Available)

### Backend Deployment on Render

1. **Sign up** at [render.com](https://render.com)
2. **New** → **Web Service** → Connect GitHub repo
3. **Configure**:
   - **Name**: `intervue-backend`
   - **Root Directory**: `backend`
   - **Environment**: `Node`
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
4. **Environment Variables**:
   - `PORT` = `5000`
   - `MONGO_URI` = Your MongoDB Atlas connection string
5. **Deploy** → Note the URL (e.g., `https://intervue-backend.onrender.com`)

### Frontend Deployment on Netlify

1. **Sign up** at [netlify.com](https://netlify.com)
2. **Add new site** → **Import an existing project** → Connect GitHub
3. **Configure**:
   - **Base directory**: `frontend`
   - **Build command**: `npm run build`
   - **Publish directory**: `frontend/build`
4. **Environment Variables**:
   - `REACT_APP_API_BASE_URL` = Your Render backend URL
5. **Deploy**

---

## Option 3: Vercel (Full Stack - Both Frontend & Backend)

### ⚠️ Important: Socket.io Limitation on Vercel

**Vercel is serverless and does NOT support Socket.io persistent WebSocket connections.**

- ✅ REST API endpoints will work
- ❌ Real-time Socket.io updates will NOT work
- **Recommendation**: Use Railway or Render for backend if you need Socket.io

### Backend on Vercel (REST API Only)

1. **Deploy via Vercel Dashboard**:
   - Go to [vercel.com](https://vercel.com)
   - Import your GitHub repository
   - **Root Directory**: `backend`
   - **Framework Preset**: Other
   - **Build Command**: `npm install` (or leave empty)
   - **Output Directory**: Leave empty
   - **Install Command**: `npm install`

2. **Environment Variables**:
   - `MONGO_URI` = Your MongoDB Atlas connection string
   - `VERCEL` = `1` (automatically set by Vercel)

3. **Deploy**

4. **Note**: The `vercel.json` file is already configured in the `backend/` folder.

### Frontend on Vercel

1. **Import project** → Select `frontend` folder
2. **Environment Variables**:
   - `REACT_APP_API_BASE_URL` = Your backend Vercel URL
3. **Deploy**

### Alternative: Hybrid Deployment (Recommended)

- **Backend (with Socket.io)**: Deploy on Railway or Render
- **Frontend**: Deploy on Vercel
- This gives you the best of both worlds!

---

## Important Notes

### MongoDB Atlas Setup

1. Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Get connection string: `mongodb+srv://username:password@cluster.mongodb.net/intervue-polls`
3. **Whitelist IP**: Add `0.0.0.0/0` for all IPs (or specific deployment platform IPs)

### CORS Configuration

The backend already has CORS enabled for all origins. For production, you may want to restrict it:

```typescript
// backend/src/index.ts
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "*", // Replace with your frontend URL
  },
});
```

### Environment Variables Checklist

**Backend (.env)**:
- `PORT` (optional, defaults to 5000)
- `MONGO_URI` (required)

**Frontend (.env)**:
- `REACT_APP_API_BASE_URL` (required - your backend URL)

---

## Testing Deployment

1. **Backend Health Check**: Visit `https://your-backend-url/health`
2. **Frontend**: Visit your frontend URL and test:
   - Teacher can create polls
   - Students can join and vote
   - Real-time updates work
   - State recovery on refresh

---

## Troubleshooting

### Backend Issues
- **MongoDB Connection Failed**: Check `MONGO_URI` and IP whitelist
- **Socket.io Not Working**: Ensure WebSocket support on your platform
- **Port Issues**: Use `process.env.PORT` (platforms set this automatically)

### Frontend Issues
- **API Calls Failing**: Check `REACT_APP_API_BASE_URL` matches backend URL
- **Socket Connection Failed**: Verify backend URL is correct and CORS is configured

---

## Quick Deploy Commands

After setting up on your chosen platform, you can also deploy via CLI:

**Railway CLI**:
```bash
npm i -g @railway/cli
railway login
railway init
railway up
```

**Vercel CLI**:
```bash
npm i -g vercel
vercel login
vercel --prod
```

**Netlify CLI**:
```bash
npm i -g netlify-cli
netlify login
netlify deploy --prod
```
