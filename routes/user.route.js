const express = require("express");
const { registerUser, loginUser } = require("../controllers/user.controller");
const {
  loginRateLimiter,
  signupRateLimiter,
} = require("../middleware/authRateLimit");

const userRouter = express.Router();

userRouter.post("/register", signupRateLimiter, registerUser);
userRouter.post("/login", loginRateLimiter, loginUser);

module.exports = userRouter;
