const User = require("../models/user.model");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { DB_OPERATION_TIMEOUT_MS } = require("../config/db");

const REGISTRATION_FAILURE_MESSAGE =
  "Unable to register with those details. Please check them and try again.";

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

// Register User
const registerUser = async (req, res) => {
  const { name, email, password } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const existingUser = await User.findOne({ email }).maxTimeMS(
      DB_OPERATION_TIMEOUT_MS
    );
    if (existingUser) {
      return res.status(400).json({ message: REGISTRATION_FAILURE_MESSAGE });
    }

    const user = await User.create({ name, email, password: hashedPassword });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      token: generateToken(user._id),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: REGISTRATION_FAILURE_MESSAGE });
    }
    res.status(500).json({ message: "Registration failed. Please try again." });
  }
};

// Login User
const loginUser = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email }).maxTimeMS(
      DB_OPERATION_TIMEOUT_MS
    );
    if (!user) return res.status(400).json({ message: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      token: generateToken(user._id),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { registerUser, loginUser };
