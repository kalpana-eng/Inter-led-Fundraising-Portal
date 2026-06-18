require("dotenv").config();
const express = require("express");
const http = require("http");
const cors = require("cors");
const mongoose = require("mongoose");
const socketio = require("socket.io");
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");

const authRoutes = require("./routes/auth");
const apiRoutes = require("./routes/api");
const User = require("./models/User");

const app = express();
const server = http.createServer(app);
const allowedOrigins = (process.env.FRONTEND_URL || "http://localhost:3000,http://localhost:3001")
  .split(",")
  .map(origin => origin.trim())
  .filter(Boolean);
const requestBuckets = new Map();

const io = socketio(server, {
  cors: { origin: allowedOrigins, credentials: true }
});

app.disable("x-powered-by");

app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "same-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  next();
});

app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json({ limit: "100kb" }));

app.use((req, res, next) => {
  const ip = req.ip || req.socket.remoteAddress || "unknown";
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  const bucket = requestBuckets.get(ip) || { count: 0, resetAt: now + windowMs };

  if (now > bucket.resetAt) {
    bucket.count = 0;
    bucket.resetAt = now + windowMs;
  }

  bucket.count += 1;
  requestBuckets.set(ip, bucket);

  if (bucket.count > 300) {
    return res.status(429).json({ message: "Too many requests. Please try again later." });
  }

  next();
});

app.use("/auth", authRoutes);
app.use("/api", apiRoutes);

app.get("/health", (req, res) => {
  res.json({ ok: true });
});

app.post("/emit/leaderboard", async (req, res) => {
  try {
    const users = await User.find()
      .select("name email amountRaised donors")
      .sort({ amountRaised: -1 })
      .limit(100);
    io.emit("leaderboard:update", users);
    return res.json({ ok: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ ok: false });
  }
});

io.on("connection", (socket) => {
  console.log("Socket connected:", socket.id);
  socket.on("request:leaderboard", async () => {
    const users = await User.find()
      .select("name email amountRaised donors")
      .sort({ amountRaised: -1 })
      .limit(100);
    socket.emit("leaderboard:update", users);
  });
  socket.on("disconnect", () => console.log("Socket disconnected:", socket.id));
});

const PORT = process.env.PORT || 5000;

if (!process.env.MONGO_URI) {
  console.error("Mongo connect error: MONGO_URI is missing in .env");
  process.exit(1);
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function isLocalMongoUri(uri) {
  return /^mongodb:\/\/(127\.0\.0\.1|localhost)(:27017)?\//i.test(uri);
}

function findLocalMongod() {
  const candidates = [
    process.env.MONGOD_PATH,
    "C:\\Program Files\\MongoDB\\Server\\8.0\\bin\\mongod.exe",
    "C:\\Program Files\\MongoDB\\Server\\7.0\\bin\\mongod.exe",
    "C:\\Program Files\\MongoDB\\Server\\6.0\\bin\\mongod.exe"
  ].filter(Boolean);

  return candidates.find(candidate => fs.existsSync(candidate));
}

function startLocalMongo() {
  const mongodPath = findLocalMongod();
  if (!mongodPath) {
    console.error("MongoDB Server was not found. Install MongoDB Community Server or set MONGOD_PATH in backend/.env.");
    return false;
  }

  const rootDir = path.resolve(__dirname, "..");
  const dbPath = path.join(rootDir, "mongodb-data");
  const logDir = path.join(rootDir, "mongodb-logs");
  const logPath = path.join(logDir, "mongod.log");

  fs.mkdirSync(dbPath, { recursive: true });
  fs.mkdirSync(logDir, { recursive: true });

  const child = spawn(mongodPath, [
    "--dbpath", dbPath,
    "--logpath", logPath,
    "--bind_ip", "127.0.0.1",
    "--port", "27017"
  ], {
    detached: true,
    stdio: "ignore",
    windowsHide: true
  });

  child.unref();
  console.log("Started local MongoDB on mongodb://127.0.0.1:27017");
  return true;
}

async function connectMongo() {
  const mongoUri = process.env.MONGO_URI;
  const connectOptions = { serverSelectionTimeoutMS: 3000 };

  try {
    await mongoose.connect(mongoUri, connectOptions);
    return;
  } catch (err) {
    if (!isLocalMongoUri(mongoUri)) throw err;
    console.log("MongoDB is not running yet. Starting local MongoDB...");
    if (!startLocalMongo()) throw err;
  }

  for (let attempt = 1; attempt <= 8; attempt += 1) {
    try {
      await sleep(1000);
      await mongoose.connect(mongoUri, connectOptions);
      return;
    } catch (err) {
      if (attempt === 8) throw err;
    }
  }
}

connectMongo()
  .then(() => {
    server.listen(PORT, () => console.log(`Server running on ${PORT}`));
  })
  .catch(err => {
    console.error("Mongo connect error:", err.message);
    process.exit(1);
  });
