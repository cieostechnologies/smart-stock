
import asyncHandler from "../utils/asyncHandler.js";
import { successResponse } from "../utils/apiResponse.js";

import {
  registerUser,
  verifyEmail,
  loginUser,
  googleLoginUser,
  refreshUserSession,
  logoutUser,
  logoutAllDevices,
  requestPasswordReset,
  resetPassword,
  getCurrentUser,
} from "../services/authService.js";

const COOKIE_NAME = "cieos_refresh";

const isMobileClient = (req) =>
  req.get("x-client-type") === "mobile";

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite:
    process.env.NODE_ENV === "production" ? "none" : "lax",
  path: "/api/v1/auth",
  maxAge: 7 * 24 * 60 * 60 * 1000,
});

const sendSession = (req, res, session) => {
  if (isMobileClient(req)) {
    return {
      user: session.user,
      accessToken: session.accessToken,
      refreshToken: session.refreshToken,
      refreshTokenExpiresAt: session.refreshTokenExpiresAt,
    };
  }

  res.cookie(COOKIE_NAME, session.refreshToken, cookieOptions());

  return {
    user: session.user,
    accessToken: session.accessToken,
    refreshTokenExpiresAt: session.refreshTokenExpiresAt,
  };
};

const getRefreshToken = (req) =>
  req.cookies?.[COOKIE_NAME] || req.body?.refreshToken;

// REGISTER
export const register = asyncHandler(async (req, res) => {
  const result = await registerUser(req.body);

  return successResponse(
    res,
    result.message,
    {
      user: result.user,
      verificationRequired: result.verificationRequired,
    },
    201
  );
});

// VERIFY EMAIL
export const verifyEmailAddress = asyncHandler(async (req, res) => {
  const result = await verifyEmail(req.body.token);

  return successResponse(res, result.message);
});

// EMAIL/PASSWORD LOGIN
export const login = asyncHandler(async (req, res) => {
  const session = await loginUser(req.body, {
    userAgent: req.get("user-agent"),
    ipAddress: req.ip,
  });

  return successResponse(
    res,
    "Login successful.",
    sendSession(req, res, session)
  );
});

// GOOGLE LOGIN
export const googleLogin = asyncHandler(async (req, res) => {
  const session = await googleLoginUser(
    req.body.credential,
    {
      userAgent: req.get("user-agent"),
      ipAddress: req.ip,
    }
  );

  return successResponse(
    res,
    "Google login successful.",
    sendSession(req, res, session)
  );
});

// REFRESH SESSION
export const refresh = asyncHandler(async (req, res) => {
  const refreshToken = getRefreshToken(req);

  const session = await refreshUserSession(refreshToken, {
    userAgent: req.get("user-agent"),
    ipAddress: req.ip,
  });

  return successResponse(
    res,
    "Session refreshed successfully.",
    sendSession(req, res, session)
  );
});

// LOGOUT
export const logout = asyncHandler(async (req, res) => {
  await logoutUser(getRefreshToken(req));

  res.clearCookie(COOKIE_NAME, {
    ...cookieOptions(),
    maxAge: undefined,
  });

  return successResponse(res, "Logged out successfully.");
});

// LOGOUT ALL DEVICES
export const logoutEverywhere = asyncHandler(async (req, res) => {
  await logoutAllDevices(req.user.id);

  res.clearCookie(COOKIE_NAME, {
    ...cookieOptions(),
    maxAge: undefined,
  });

  return successResponse(
    res,
    "All active sessions have been terminated."
  );
});

// FORGOT PASSWORD
export const forgotPassword = asyncHandler(async (req, res) => {
  const result = await requestPasswordReset(req.body.email);

  return successResponse(res, result.message);
});

// RESET PASSWORD
export const resetPasswordController = asyncHandler(
  async (req, res) => {
    const result = await resetPassword(
      req.body.token,
      req.body.newPassword
    );

    return successResponse(res, result.message);
  }
);

// CURRENT USER
export const currentUser = asyncHandler(async (req, res) => {
  const user = await getCurrentUser(req.user.id);

  return successResponse(
    res,
    "User profile retrieved successfully.",
    user
  );
});
