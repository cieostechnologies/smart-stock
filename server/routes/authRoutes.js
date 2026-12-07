
import express from "express";

import {
  register,
  verifyEmailAddress,
  login,
  googleLogin,
  refresh,
  logout,
  logoutEverywhere,
  forgotPassword,
  resetPasswordController,
  currentUser,
} from "../controllers/authController.js";

import authMiddleware from "../middlewares/authMiddleware.js";
import validateMiddleware from "../middlewares/validateMiddleware.js";

import {
  authRateLimiter,
  passwordResetRateLimiter,
} from "../middlewares/rateLimitMiddleware.js";

import {
  registerValidator,
  loginValidator,
  verifyEmailValidator,
  forgotPasswordValidator,
  resetPasswordValidator,
} from "../validators/authValidators.js";

const router = express.Router();

router.post(
  "/register",
  authRateLimiter,
  registerValidator,
  validateMiddleware,
  register
);

router.post(
  "/verify-email",
  verifyEmailValidator,
  validateMiddleware,
  verifyEmailAddress
);

router.post(
  "/login",
  authRateLimiter,
  loginValidator,
  validateMiddleware,
  login
);

// GOOGLE LOGIN
router.post(
  "/google",
  authRateLimiter,
  googleLogin
);

router.post(
  "/refresh",
  refresh
);

router.post(
  "/logout",
  logout
);

router.post(
  "/logout-all",
  authMiddleware,
  logoutEverywhere
);

router.post(
  "/forgot-password",
  passwordResetRateLimiter,
  forgotPasswordValidator,
  validateMiddleware,
  forgotPassword
);

router.post(
  "/reset-password",
  passwordResetRateLimiter,
  resetPasswordValidator,
  validateMiddleware,
  resetPasswordController
);

router.get(
  "/me",
  authMiddleware,
  currentUser
);

export default router;
