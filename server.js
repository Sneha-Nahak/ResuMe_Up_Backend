const dotenv = require("dotenv");
dotenv.config();

const express = require("express");
const cors = require("cors");
const { connectToDB } = require("./config/db");
const userRouter = require("./routes/user.route");
const resumeRouter = require("./routes/resume.route");

connectToDB();

const app = express();

// Render is the single trusted proxy hop in front of this web service.
app.set("trust proxy", 1);

const allowedOrigins = [
  "https://resu-me-up-website.vercel.app",
  "http://localhost:5173", // Vite local dev
  "http://localhost:3000", // CRA local dev
];

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
    exposedHeaders: [
      "Retry-After",
      "RateLimit-Limit",
      "RateLimit-Remaining",
      "RateLimit-Reset",
      "RateLimit-Policy",
    ],
  })
);
app.use(express.json());

// Root & lightweight health-check routes (no DB query so they respond fast)
app.get("/", (req, res) => res.send("Resume Builder API is running..."));

app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    uptime: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/users", userRouter);
app.use("/api/resumes", resumeRouter);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log("Server is running on http://localhost:" + PORT);
});
