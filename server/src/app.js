const express = require("express");
const cors = require("cors");
const session = require("express-session");
const passport = require("./config/passport");
const storyRoutes = require("./routes/storyRoutes");
const authRoutes = require("./routes/authRoutes");
const liveRoutes = require("./routes/liveRoutes");
const userRoutes = require("./routes/userRoutes");
const projectRoutes = require("./routes/projectRoutes");
const likeRoutes = require("./routes/likeRoutes");
const commentRoutes = require("./routes/commentRoutes");
const followRoutes = require("./routes/followRoutes");
const feedRoutes = require("./routes/feedRoutes");
const uploadRoutes = require("./routes/uploadRoutes");
const githubRoutes = require("./routes/githubRoutes");
const leetcodeRoutes = require("./routes/leetcodeRoutes");
const app = express();
const webhookRoutes = require("./routes/webhookRoutes");
const conversationRoutes = require("./routes/ConversationRoutes");
const messageRoutes = require("./routes/messageRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const allowedOrigins = [
  process.env.CLIENT_URL,
  "http://localhost:5173",
  "http://localhost:5174",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:5174",
].filter(Boolean);

app.use(express.json());

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },

    credentials: true,

    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  })
);

app.use(
  session({
    secret: process.env.SESSION_SECRET || "cohortx-dev-session-secret",

    resave: false,

    saveUninitialized: false,

    cookie: {
      secure: false,

      httpOnly: true,

      maxAge: 1000 * 60 * 60 * 24,
    },
  })
);

app.use(passport.initialize());

app.use(passport.session());

app.use("/auth", authRoutes);
app.use("/webhooks", webhookRoutes);
app.use("/users", userRoutes);
app.use("/projects", projectRoutes);
app.use("/projects", likeRoutes);
app.use("/projects", commentRoutes);
app.use("/users", followRoutes);
app.use("/feed", feedRoutes);
app.use("/stories", storyRoutes);
app.use("/upload", uploadRoutes);
app.use("/github", githubRoutes);
app.use("/leetcode", leetcodeRoutes);

app.get("/", (req, res) => {
  res.json({ message: "CohortX API Running" });
});
app.use("/messages", messageRoutes);
app.use("/conversations", conversationRoutes);
app.use("/notifications", notificationRoutes);
app.use("/live", liveRoutes);

app.use((err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  if (err?.name === "PrismaClientInitializationError") {
    return res.status(503).json({
      message: "Database is unreachable. Check DATABASE_URL in server/.env.",
    });
  }

  return res.status(err?.status || 500).json({
    message: err?.message || "Internal server error",
  });
});

module.exports = app;