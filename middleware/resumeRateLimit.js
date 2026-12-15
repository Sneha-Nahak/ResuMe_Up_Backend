const { rateLimit, ipKeyGenerator } = require("express-rate-limit");

const positiveIntegerOrDefault = (value, fallback) => {
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : fallback;
};

const resumeSaveRateLimiter = rateLimit({
  windowMs: positiveIntegerOrDefault(
    process.env.RESUME_SAVE_RATE_LIMIT_WINDOW_MS,
    60 * 1000
  ),
  limit: positiveIntegerOrDefault(
    process.env.RESUME_SAVE_RATE_LIMIT_MAX,
    30
  ),
  standardHeaders: true,
  legacyHeaders: false,
  statusCode: 429,
  message: {
    message: "Too many resume saves. Please wait and try again.",
  },
});

const autoSaveRateLimiter = rateLimit({
  windowMs: positiveIntegerOrDefault(
    process.env.AUTO_SAVE_RATE_LIMIT_WINDOW_MS,
    60 * 1000
  ),
  limit: positiveIntegerOrDefault(process.env.AUTO_SAVE_RATE_LIMIT_MAX, 20),
  keyGenerator: (req) =>
    req.user?._id?.toString() || ipKeyGenerator(req.ip),
  standardHeaders: true,
  legacyHeaders: false,
  statusCode: 429,
  message: {
    message: "Too many resume auto-saves. Please wait and try again.",
  },
});

module.exports = { resumeSaveRateLimiter, autoSaveRateLimiter };
