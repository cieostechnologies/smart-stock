
import crypto from "crypto";
import { OAuth2Client } from "google-auth-library";

import User from "../models/User.js";
import RefreshToken from "../models/RefreshToken.js";
import EmailVerificationToken from "../models/EmailVerificationToken.js";
import PasswordResetToken from "../models/PasswordResetToken.js";

import {
  hashToken,
  createAccessToken,
  createRefreshToken,
} from "./tokenService.js";

import {
  sendVerificationEmail,
  sendPasswordResetEmail,
} from "./emailService.js";

const googleClient = new OAuth2Client(
  process.env.GOOGLE_CLIENT_ID
);

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const createRandomToken = () =>
  crypto.randomBytes(32).toString("hex");

// PUBLIC USER DATA
const publicUser = (user) => ({
  id: user._id,
  firstName: user.firstName,
  lastName: user.lastName,
  email: user.email,
  phone: user.phone,
  profileImage: user.profileImage,
  emailVerified: user.emailVerified,
  platformRole: user.platformRole,
  accountStatus: user.accountStatus,
});

// CREATE AUTHENTICATED SESSION
const createUserSession = async (user, metadata = {}) => {
  user.lastLoginAt = new Date();
  await user.save();

  const accessToken = createAccessToken(user._id);

  const refresh = await createRefreshToken({
    userId: user._id,
    userAgent: metadata.userAgent,
    ipAddress: metadata.ipAddress,
  });

  return {
    user: publicUser(user),
    accessToken,
    refreshToken: refresh.token,
    refreshTokenExpiresAt: refresh.expiresAt,
  };
};

// ============================================
// REGISTER USER
// ============================================

export const registerUser = async (data) => {
  const email = data.email.toLowerCase().trim();

  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw createError(
      "An account with this email already exists.",
      409
    );
  }

  const user = await User.create({
    firstName: data.firstName,
    lastName: data.lastName,
    email,
    password: data.password,
    phone: data.phone || null,
  });

  const rawToken = createRandomToken();

  await EmailVerificationToken.create({
    userId: user._id,
    tokenHash: hashToken(rawToken),
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
  });

  await sendVerificationEmail(user, rawToken);

  return {
    user: publicUser(user),
    verificationRequired: true,
    message: "Account created. Please verify your email address.",
  };
};

// ============================================
// VERIFY EMAIL
// VERIFY EMAIL AND CREATE SESSION
// ============================================

export const verifyEmail = async (rawToken, metadata = {}) => {
  if (!rawToken || typeof rawToken !== "string") {
    throw createError(
      "A valid verification token is required.",
      400
    );
  }

  const tokenHash = hashToken(rawToken);

  const verificationToken = await EmailVerificationToken.findOne({
    tokenHash,
    usedAt: null,
    expiresAt: { $gt: new Date() },
  });

  if (!verificationToken) {
    throw createError(
      "Verification link is invalid or expired.",
      400
    );
  }

  const user = await User.findById(verificationToken.userId);

  if (!user) {
    throw createError("User account not found.", 404);
  }

  if (user.accountStatus !== "ACTIVE") {
    throw createError(
      "Your account is not active.",
      403
    );
  }

  user.emailVerified = true;
  user.emailVerifiedAt = new Date();

  await user.save();

  verificationToken.usedAt = new Date();
  await verificationToken.save();

  await EmailVerificationToken.deleteMany({
    userId: user._id,
    _id: { $ne: verificationToken._id },
  });

  // Automatically authenticate the user after verification.
  const session = await createUserSession(user, metadata);

  return {
    ...session,
    message: "Email address verified successfully.",
  };
};

// ============================================
// EMAIL AND PASSWORD LOGIN
// ============================================

export const loginUser = async (data, metadata = {}) => {
  const email = data.email.toLowerCase().trim();

  const user = await User.findOne({ email }).select("+password");

  if (
    !user ||
    !user.password ||
    !(await user.comparePassword(data.password))
  ) {
    throw createError("Invalid email or password.", 401);
  }

  if (user.accountStatus !== "ACTIVE") {
    throw createError(
      "Your account is not active.",
      403
    );
  }

  if (!user.emailVerified) {
    throw createError(
      "Please verify your email before logging in.",
      403
    );
  }

  return createUserSession(user, metadata);
};

// ============================================
// GOOGLE LOGIN
// IDENTIFY NEW GOOGLE REGISTRATIONS
// ============================================

export const googleLoginUser = async (
  credential,
  metadata = {}
) => {
  if (!process.env.GOOGLE_CLIENT_ID) {
    throw createError(
      "Google authentication is not configured.",
      500
    );
  }

  if (!credential || typeof credential !== "string") {
    throw createError(
      "Google credential is required.",
      400
    );
  }

  let payload;

  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    payload = ticket.getPayload();
  } catch {
    throw createError(
      "Invalid or expired Google authentication credential.",
      401
    );
  }

  if (!payload || !payload.sub || !payload.email) {
    throw createError(
      "Google account information is incomplete.",
      401
    );
  }

  if (payload.email_verified !== true) {
    throw createError(
      "Your Google email address is not verified.",
      403
    );
  }

  const googleId = payload.sub;
  const email = payload.email.toLowerCase().trim();

  // Only true when a brand-new user account is created.
  let isNewUser = false;

  let user = await User.findOne({ googleId });

  if (user) {
    // A Google account must not silently change its linked email.
    if (user.email.toLowerCase() !== email) {
      throw createError(
        "Google account email does not match the linked account.",
        403
      );
    }
  } else {
    // Check whether this email already has a CIEOS account.
    user = await User.findOne({ email });

    if (user) {
      // Link the verified Google identity to the existing account.
      if (user.googleId && user.googleId !== googleId) {
        throw createError(
          "This email is linked to another Google account.",
          409
        );
      }

      user.googleId = googleId;
      user.emailVerified = true;
      user.emailVerifiedAt =
        user.emailVerifiedAt || new Date();

      if (!user.profileImage && payload.picture) {
        user.profileImage = payload.picture;
      }

      await user.save();
    } else {
      // Create a genuinely new Google account.
      user = await User.create({
        firstName: payload.given_name || "Google",
        lastName: payload.family_name || "User",
        email,
        googleId,
        profileImage: payload.picture || null,
        emailVerified: true,
        emailVerifiedAt: new Date(),
        phone: null,
      });

      isNewUser = true;
    }
  }

  if (user.accountStatus !== "ACTIVE") {
    throw createError(
      "Your account is not active.",
      403
    );
  }

  if (!user.emailVerified) {
    throw createError(
      "Your email address must be verified.",
      403
    );
  }

  const session = await createUserSession(user, metadata);

  return {
    ...session,
    isNewUser,
  };
};

// ============================================
// REFRESH USER SESSION
// ============================================

export const refreshUserSession = async (
  rawToken,
  metadata = {}
) => {
  if (!rawToken) {
    throw createError(
      "Refresh token is required.",
      401
    );
  }

  const tokenHash = hashToken(rawToken);

  const storedToken = await RefreshToken.findOne({
    tokenHash,
  }).select("+tokenHash");

  if (!storedToken) {
    throw createError("Invalid refresh token.", 401);
  }

  if (storedToken.revokedAt) {
    await RefreshToken.updateMany(
      {
        familyId: storedToken.familyId,
        revokedAt: null,
      },
      {
        $set: { revokedAt: new Date() },
      }
    );

    throw createError(
      "Refresh token reuse detected. Please log in again.",
      401
    );
  }

  if (storedToken.expiresAt <= new Date()) {
    storedToken.revokedAt = new Date();
    await storedToken.save();

    throw createError(
      "Refresh token has expired.",
      401
    );
  }

  const user = await User.findById(storedToken.userId);

  if (
    !user ||
    user.accountStatus !== "ACTIVE" ||
    !user.emailVerified
  ) {
    storedToken.revokedAt = new Date();
    await storedToken.save();

    throw createError(
      "Account is unavailable.",
      403
    );
  }

  const nextRefresh = await createRefreshToken({
    userId: user._id,
    familyId: storedToken.familyId,
    userAgent: metadata.userAgent,
    ipAddress: metadata.ipAddress,
  });

  const rotation = await RefreshToken.updateOne(
    {
      _id: storedToken._id,
      revokedAt: null,
      expiresAt: { $gt: new Date() },
    },
    {
      $set: {
        revokedAt: new Date(),
        replacedByTokenHash: hashToken(nextRefresh.token),
      },
    }
  );

  if (rotation.modifiedCount !== 1) {
    await RefreshToken.updateOne(
      { tokenHash: hashToken(nextRefresh.token) },
      { $set: { revokedAt: new Date() } }
    );

    throw createError(
      "Session refresh failed. Please log in again.",
      401
    );
  }

  return {
    user: publicUser(user),
    accessToken: createAccessToken(user._id),
    refreshToken: nextRefresh.token,
    refreshTokenExpiresAt: nextRefresh.expiresAt,
  };
};

// ============================================
// LOGOUT
// ============================================

export const logoutUser = async (rawToken) => {
  if (!rawToken) return;

  const tokenHash = hashToken(rawToken);

  await RefreshToken.updateOne(
    {
      tokenHash,
      revokedAt: null,
    },
    {
      $set: { revokedAt: new Date() },
    }
  );
};

// ============================================
// LOGOUT ALL DEVICES
// ============================================

export const logoutAllDevices = async (userId) => {
  await RefreshToken.updateMany(
    {
      userId,
      revokedAt: null,
    },
    {
      $set: { revokedAt: new Date() },
    }
  );

  return {
    message: "All sessions have been terminated.",
  };
};

// ============================================
// REQUEST PASSWORD RESET
// ============================================

export const requestPasswordReset = async (email) => {
  const user = await User.findOne({
    email: email.toLowerCase().trim(),
  });

  if (!user) {
    return {
      message:
        "If an account exists, password reset instructions have been sent.",
    };
  }

  await PasswordResetToken.deleteMany({
    userId: user._id,
  });

  const rawToken = createRandomToken();

  await PasswordResetToken.create({
    userId: user._id,
    tokenHash: hashToken(rawToken),
    expiresAt: new Date(Date.now() + 15 * 60 * 1000),
  });

  await sendPasswordResetEmail(user, rawToken);

  return {
    message:
      "If an account exists, password reset instructions have been sent.",
  };
};

// ============================================
// RESET PASSWORD
// ============================================

export const resetPassword = async (rawToken, newPassword) => {
  const tokenHash = hashToken(rawToken);

  const resetToken = await PasswordResetToken.findOne({
    tokenHash,
    usedAt: null,
    expiresAt: { $gt: new Date() },
  });

  if (!resetToken) {
    throw createError(
      "Password reset link is invalid or expired.",
      400
    );
  }

  const user = await User.findById(resetToken.userId)
    .select("+password");

  if (!user) {
    throw createError(
      "User account not found.",
      404
    );
  }

  user.password = newPassword;
  user.passwordChangedAt = new Date();

  await user.save();

  resetToken.usedAt = new Date();
  await resetToken.save();

  await PasswordResetToken.deleteMany({
    userId: user._id,
    _id: { $ne: resetToken._id },
  });

  await logoutAllDevices(user._id);

  return {
    message:
      "Password reset successfully. Please log in again.",
  };
};

// ============================================
// GET CURRENT USER
// ============================================

export const getCurrentUser = async (userId) => {
  const user = await User.findById(userId);

  if (!user) {
    throw createError(
      "User account not found.",
      404
    );
  }

  return publicUser(user);
};
