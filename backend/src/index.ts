import express from "express";
import http from "http";
import cors from "cors";
import { Server } from "socket.io";
import mongoose from "mongoose";
import dotenv from "dotenv";
import { pollController } from "./controllers/PollController";
import { registerPollSocketHandlers } from "./sockets/PollSocketHandler";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
  },
});

registerPollSocketHandlers(io);

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.post("/api/polls", (req, res) => pollController.createPoll(req, res));
app.get("/api/polls/active", (req, res) => pollController.getActivePoll(req, res));
app.get("/api/polls/:pollId/results", (req, res) =>
  pollController.getPollResults(req, res)
);
app.get("/api/polls", (req, res) => pollController.listPollHistory(req, res));

const PORT = process.env.PORT || 5000;
const MONGO_URI =
  process.env.MONGO_URI || "mongodb://localhost:27017/intervue-polls";

async function start() {
  // Connect to MongoDB first
  try {
    await mongoose.connect(MONGO_URI);
    console.log("✅ Connected to MongoDB");
  } catch (err) {
    console.error("⚠️  MongoDB connection failed:", err instanceof Error ? err.message : err);
    console.log("⚠️  Server is running but database features will not work.");
    console.log("💡 To fix: Install MongoDB locally or use MongoDB Atlas (free cloud option)");
    console.log("💡 MongoDB Atlas: https://www.mongodb.com/cloud/atlas/register");
  }

  // Handle MongoDB reconnection
  mongoose.connection.on("error", (err) => {
    console.error("MongoDB connection error:", err.message);
  });

  mongoose.connection.on("disconnected", () => {
    console.warn("MongoDB disconnected. Attempting to reconnect...");
  });

  // Start server (skip on Vercel - serverless)
  if (process.env.VERCEL !== "1") {
    server.listen(PORT, () => {
      console.log(`Server listening on port ${PORT}`);
    });
  }
}

// Start server for traditional deployments
if (process.env.VERCEL !== "1") {
  start();
}

// Export app for Vercel serverless
export default app;

