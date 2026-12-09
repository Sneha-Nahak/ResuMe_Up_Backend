const { rateLimit } = require("express-rate-limit");

const AUTH_RATE_LIMIT_MESSAGE =
  "Too many authentication attempts. Please wait and try again.";

const positiveIntegerOrDefault = (value, fallback) => {
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : fallback;
};

const createAuthRateLimiter = ({ envPrefix, defaultWindowMs, defaultLimit }) =>
  rateLimit({
    windowMs: positiveIntegerOrDefault(
      process.env[envPrefix + "_WINDOW_MS"],
      defaultWindowMs
    ),
    limit: positiveIntegerOrDefault(
      process.env[envPrefix + "_MAX"],
      defaultLimit
    ),
    standardHeaders: true,
    legacyHeaders: false,
    statusCode: 429,
    message: { message: AUTH_RATE_LIMIT_MESSAGE },
  });

const loginRateLimiter = createAuthRateLimiter({
  envPrefix: "AUTH_LOGIN_RATE_LIMIT",
  defaultWindowMs: 15 * 60 * 1000,
  defaultLimit: 5,
});

const signupRateLimiter = createAuthRateLimiter({
  envPrefix: "AUTH_SIGNUP_RATE_LIMIT",
  defaultWindowMs: 60 * 60 * 1000,
  defaultLimit: 5,
});

module.exports = { loginRateLimiter, signupRateLimiter };
