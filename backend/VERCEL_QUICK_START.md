# Quick Start: Deploy Backend on Vercel

## Steps

1. **Go to [vercel.com](https://vercel.com)** and sign up/login

2. **Click "Add New Project"**

3. **Import your GitHub repository**
   - Select your `intervue` repository
   - Click "Import"

4. **Configure Project**:
   - **Root Directory**: Click "Edit" → Set to `backend`
   - **Framework Preset**: Leave as "Other" or "Node.js"
   - **Build Command**: Leave empty (or `npm install`)
   - **Output Directory**: Leave empty
   - **Install Command**: `npm install`

5. **Add Environment Variables**:
   - Click "Environment Variables"
   - Add:
     - **Key**: `MONGO_URI`
     - **Value**: Your MongoDB Atlas connection string
     - Click "Add"

6. **Deploy**:
   - Click "Deploy"
   - Wait for deployment to complete
   - Copy your deployment URL (e.g., `https://your-app.vercel.app`)

## Test Your Deployment

- Health check: `https://your-app.vercel.app/health`
- API test: `https://your-app.vercel.app/api/polls`

## ⚠️ Important Notes

- **Socket.io will NOT work** on Vercel (serverless limitation)
- Only REST API endpoints will function
- For full Socket.io support, use **Railway** or **Render** instead

## Update Frontend

After backend deployment, update your frontend's `.env`:
```
REACT_APP_API_BASE_URL=https://your-app.vercel.app
```

## Troubleshooting

- **Build fails**: Check that `backend/vercel.json` exists
- **MongoDB connection fails**: Verify `MONGO_URI` is correct and IP is whitelisted
- **Routes not working**: Ensure `vercel.json` routes are configured correctly
