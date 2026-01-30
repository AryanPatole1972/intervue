# Live Polling System - Intervue Assignment

A resilient live polling system with real-time updates using React, Node.js, Express, Socket.io, and MongoDB.

## Features

- **Teacher Persona**: Create polls, view live results, and access poll history
- **Student Persona**: Join polls, answer questions with synchronized timers, view results
- **Resilient State Recovery**: Automatic state recovery on page refresh
- **Real-time Updates**: Live polling results via Socket.io
- **Timer Synchronization**: Server-synced timers for accurate countdowns

## Tech Stack

- **Frontend**: React + TypeScript
- **Backend**: Node.js + Express + TypeScript
- **Real-time**: Socket.io
- **Database**: MongoDB

## Local Development

### Prerequisites
- Node.js (v16+)
- MongoDB (local or Atlas)

### Setup

1. **Backend**:
   ```bash
   cd backend
   npm install
   # Create .env file with:
   # PORT=5000
   # MONGO_URI=your_mongodb_connection_string
   npm run dev
   ```

2. **Frontend**:
   ```bash
   cd frontend
   npm install
   # Create .env file with:
   # REACT_APP_API_BASE_URL=http://localhost:5000
   npm start
   ```

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed deployment instructions.

## Project Structure

```
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── models/
│   │   ├── services/
│   │   ├── sockets/
│   │   └── index.ts
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── hooks/
│   │   └── App.tsx
│   └── package.json
└── README.md
```
