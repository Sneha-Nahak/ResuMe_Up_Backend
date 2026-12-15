const express = require("express");

const {
  saveResume,
  autoSaveResume,
  getResume,
  deleteResume,
} = require("../controllers/resume.controller");
const { protect } = require("../middleware/authMiddleware");
const {
  resumeSaveRateLimiter,
  autoSaveRateLimiter,
} = require("../middleware/resumeRateLimit");

const resumeRouter = express.Router();

resumeRouter
  .route("/")
  .post(resumeSaveRateLimiter, protect, saveResume)
  .put(resumeSaveRateLimiter, protect, saveResume)
  .patch(protect, autoSaveRateLimiter, autoSaveResume)
  .get(protect, getResume)
  .delete(protect, deleteResume);

module.exports = resumeRouter;
