# Backend Deployment on Vercel

## ⚠️ Important: Socket.io Limitation

**Vercel is a serverless platform and does NOT support persistent WebSocket connections required by Socket.io.**

### What Works on Vercel:
- ✅ REST API endpoints (`/api/polls`, `/health`, etc.)
- ✅ MongoDB database operations
- ✅ Poll creation, voting, and results

### What Doesn't Work:
- ❌ Real-time Socket.io updates
- ❌ Live polling results via WebSocket
- ❌ Instant question broadcasting

## Solution Options

### Option 1: Use Railway or Render (Recommended for Full Features)
For complete Socket.io support, deploy backend on:
- **Railway**: https://railway.app (Free tier available)
- **Render**: https://render.com (Free tier available)

Both support persistent connections and Socket.io.

### Option 2: Hybrid Approach
- Deploy REST API on Vercel (for static endpoints)
- Deploy Socket.io server on Railway/Render (for real-time features)
- Update frontend to use both URLs

### Option 3: Polling Fallback (Current Setup)
The frontend can fall back to polling the REST API if Socket.io fails:
- Students refresh to see new questions
- Results update via API polling instead of WebSocket

## Deployment Steps for Vercel (REST API Only)

1. **Install Vercel CLI** (optional):
   ```bash
   npm i -g vercel
   ```

2. **Deploy via Vercel Dashboard**:
   - Go to [vercel.com](https://vercel.com)
   - Import your GitHub repository
   - **Root Directory**: `backend`
   - **Build Command**: `npm install && npm run build`
   - **Output Directory**: Leave empty (not needed for serverless)
   - **Install Command**: `npm install`

3. **Environment Variables**:
   - `MONGO_URI` = Your MongoDB Atlas connection string
   - `NODE_ENV` = `production` (optional)

4. **Deploy**

## Testing

After deployment:
- ✅ Test: `https://your-app.vercel.app/health`
- ✅ Test: `https://your-app.vercel.app/api/polls`
- ❌ Socket.io won't work (expected limitation)

## Recommended: Full Deployment on Railway

For the complete live polling system with Socket.io:

1. **Railway Setup**:
   - Sign up at [railway.app](https://railway.app)
   - New Project → Deploy from GitHub
   - Select `backend` folder
   - Add `MONGO_URI` environment variable
   - Deploy

2. **Benefits**:
   - ✅ Full Socket.io support
   - ✅ Real-time updates
   - ✅ Persistent connections
   - ✅ Free tier available

See `DEPLOYMENT.md` for Railway deployment instructions.
