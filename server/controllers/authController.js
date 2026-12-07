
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

// ============================================
// CLIENT TYPE
// ============================================

const isMobileClient = (req) =>
  req.get("x-client-type") === "mobile";

// ============================================
// REFRESH COOKIE OPTIONS
// ============================================

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite:
    process.env.NODE_ENV === "production" ? "none" : "lax",
  path: "/api/v1/auth",
  maxAge: 7 * 24 * 60 * 60 * 1000,
});

// ============================================
// SEND AUTHENTICATION SESSION
// ============================================

const sendSession = (req, res, session) => {
  const response = {
    user: session.user,
    accessToken: session.accessToken,
    refreshTokenExpiresAt: session.refreshTokenExpiresAt,

    // Present for Google login responses.
    ...(typeof session.isNewUser === "boolean"
      ? { isNewUser: session.isNewUser }
      : {}),
  };

  // Mobile clients receive the refresh token in the response.
  if (isMobileClient(req)) {
    return {
      ...response,
      refreshToken: session.refreshToken,
    };
  }

  // Web clients receive the refresh token through an HTTP-only cookie.
  res.cookie(
    COOKIE_NAME,
    session.refreshToken,
    cookieOptions()
  );

  return response;
};

// ============================================
// GET REFRESH TOKEN
// ============================================

const getRefreshToken = (req) =>
  req.cookies?.[COOKIE_NAME] || req.body?.refreshToken;

// ============================================
// REGISTER
// ============================================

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

// ============================================
// VERIFY EMAIL
// VERIFY AND AUTOMATICALLY CREATE SESSION
// ============================================

export const verifyEmailAddress = asyncHandler(
  async (req, res) => {
    const session = await verifyEmail(req.body.token, {
      userAgent: req.get("user-agent"),
      ipAddress: req.ip,
    });

    return successResponse(
      res,
      session.message,
      sendSession(req, res, session)
    );
  }
);

// ============================================
// EMAIL/PASSWORD LOGIN
// ============================================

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

// ============================================
// GOOGLE LOGIN
// ============================================

export const googleLogin = asyncHandler(
  async (req, res) => {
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
  }
);

// ============================================
// REFRESH SESSION
// ============================================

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

// ============================================
// LOGOUT
// ============================================

export const logout = asyncHandler(async (req, res) => {
  await logoutUser(getRefreshToken(req));

  res.clearCookie(COOKIE_NAME, {
    ...cookieOptions(),
    maxAge: undefined,
  });

  return successResponse(
    res,
    "Logged out successfully."
  );
});

// ============================================
// LOGOUT ALL DEVICES
// ============================================

export const logoutEverywhere = asyncHandler(
  async (req, res) => {
    await logoutAllDevices(req.user.id);

    res.clearCookie(COOKIE_NAME, {
      ...cookieOptions(),
      maxAge: undefined,
    });

    return successResponse(
      res,
      "All active sessions have been terminated."
    );
  }
);

// ============================================
// FORGOT PASSWORD
// ============================================

export const forgotPassword = asyncHandler(
  async (req, res) => {
    const result = await requestPasswordReset(
      req.body.email
    );

    return successResponse(
      res,
      result.message
    );
  }
);

// ============================================
// RESET PASSWORD
// ============================================

export const resetPasswordController = asyncHandler(
  async (req, res) => {
    const result = await resetPassword(
      req.body.token,
      req.body.newPassword
    );

    return successResponse(
      res,
      result.message
    );
  }
);

// ============================================
// CURRENT USER
// ============================================

export const currentUser = asyncHandler(
  async (req, res) => {
    const user = await getCurrentUser(req.user.id);

    return successResponse(
      res,
      "User profile retrieved successfully.",
      user
    );
  }
);
