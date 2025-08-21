const express = require('express');
const {
  registerUser,
  getAllUser,
  loginUser,
  me,
  logout,
  forgetPassword,
  resetPassword
} = require('../controllers/authControllers');

const { isAuthenticated, hasRole } = require('../middlewares/authMiddleware');

const authRouter = express.Router();

// Register new user
authRouter.post('/register', registerUser);

// Get all users (admin-only)
authRouter.get('/users', isAuthenticated, hasRole(['admin']), getAllUser);

// Login (public)
authRouter.post('/login', loginUser);

// Get own profile (any authenticated user)
authRouter.get('/me', isAuthenticated, me);

// Logout (any authenticated user)
authRouter.get('/logout', isAuthenticated, logout);

// Forget/reset password (public)
authRouter.post('/forget-password', forgetPassword);
authRouter.post('/reset-password/:token', resetPassword);

module.exports = authRouter;
