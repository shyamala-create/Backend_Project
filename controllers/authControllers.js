const User = require("../modules/User");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { SECRET_KEY } = require("../utils/config");
const SendEmail = require("../middlewares/sendEmail");

const authControllers = {
  getAllUser: async (req, res) => {
    try {
      const Users = await User.find();
      res.status(200).json({ Users });
    } catch (err) {
      res.status(500).json({ error: "Unable to fetch users" });
    }
  },

  registerUser: async (req, res) => {
    try {
      const { name, email, password, role } = req.body;

      if (!name || !email || !password) {
        return res.status(400).json({ message: "All fields are required" });
      }

      // Check if user exists
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }

      // Allowed roles
      const VALID_ROLES = ["admin", "student", "proctor"];
      let userRole = "student"; // default
      if (role && VALID_ROLES.includes(role)) {
        userRole = role;
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      //new instance is created
      const newUser = new User({
        name,
        email,
        password: hashedPassword,
        role: userRole,
      });

      // Save user
      await newUser.save();

      res.status(201).json({
        message: "User Registered Successfully",
        user: {
          id: newUser._id,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
        },
      });
    } catch (err) {
      console.error("❌ Registration Error:", err);
      res.status(500).json({ message: "User Registration failed" });
    }
  },

  loginUser: async (req, res) => {
    try {
      const { email, password } = req.body;
      const user = await User.findOne({ email });

      if (!user) {
        return res.status(400).json({
          message: "User not in database, Please register and login again",
        });
      }

      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(400).json({ message: "Invalid password" });
      }

      // include role in JWT
      const token = jwt.sign({ id: user._id, role: user.role }, SECRET_KEY, {
        expiresIn: "1h",
      });

      res.cookie("token", token, {
        httpOnly: true,
        secure: false, // change to true in production with HTTPS
        sameSite: "Strict",
      });

      res.status(200).json({
        message: "Login Successful",
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
        token,
      });
    } catch (error) {
      console.error("Login Error:", error);
      res.status(500).json({ message: "Unable to login, please try again" });
    }
  },

  logout: (req, res) => {
    try {
      res.clearCookie("token");
      res.status(200).json({ message: "Logout successful" });
    } catch (err) {
      res.status(400).json({ message: "Failed Logout" });
    }
  },

  me: async (req, res) => {
    try {
      const userId = req.userId; // ✅ from middleware
      const userData = await User.findById(userId).select("-password");

      if (!userData) {
        return res
          .status(404)
          .json({ message: "User details not found in database" });
      }

      res.status(200).json({
        message: "User details fetched successfully",
        user: {
          id: userData._id,
          name: userData.name,
          email: userData.email,
          role: userData.role,
        },
      });
    } catch (err) {
      console.error("Me endpoint error:", err);
      res.status(500).json({ message: "Failed to fetch user details" });
    }
  },

  forgetPassword: async (req, res) => {
    try {
      const { email } = req.body;
      const user = await User.findOne({ email });
      if (!user) return res.status(404).json({ message: "User not found" });

      const token = jwt.sign({ id: user._id }, SECRET_KEY, {
        expiresIn: "15m",
      });
      const resetUrl = `http://localhost:5173/reset-password/${token}`;

      await SendEmail(
        user.email,
        "Reset your password",
        `Click the link to reset your password: ${resetUrl}`
      );

      res.status(200).json({ message: "Password reset email sent" });
    } catch (err) {
      res.status(500).json({ message: "Server error" });
    }
  },

  resetPassword: async (req, res) => {
    const { token } = req.params;
    const { password } = req.body;

    try {
      const decoded = jwt.verify(token, SECRET_KEY);
      const userId = decoded.id;

      const hashedPassword = await bcrypt.hash(password, 10);
      await User.findByIdAndUpdate(userId, { password: hashedPassword });

      res.status(200).json({ message: "Password reset successful" });
    } catch (err) {
      res.status(400).json({ message: "Invalid or expired token" });
    }
  },
};

module.exports = authControllers;
