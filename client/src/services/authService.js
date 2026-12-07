
import api from "./api";

// Register a new user
export const register = async (userData) => {
  const response = await api.post("/auth/register", userData);
  return response.data;
};

// Verify email address
export const verifyEmail = async (token) => {
  const response = await api.post("/auth/verify-email", { token });
  return response.data;
};

// Login with email and password
export const login = async (credentials) => {
  const response = await api.post("/auth/login", credentials);
  return response.data;
};

// Login with Google
export const googleLogin = async (credential) => {
  const response = await api.post("/auth/google", {
    credential,
  });
  return response.data;
};

// Get authenticated user
export const getCurrentUser = async (accessToken) => {
  const response = await api.get("/auth/me", {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  return response.data;
};

// Refresh session using HTTP-only cookie
export const refreshSession = async () => {
  const response = await api.post("/auth/refresh");
  return response.data;
};

// Logout current session
export const logout = async () => {
  const response = await api.post("/auth/logout");
  return response.data;
};

// Logout all devices
export const logoutAllDevices = async () => {
  const response = await api.post("/auth/logout-all");
  return response.data;
};

// Request password reset
export const forgotPassword = async (email) => {
  const response = await api.post("/auth/forgot-password", {
    email,
  });

  return response.data;
};

// Reset password
export const resetPassword = async (token, newPassword) => {
  const response = await api.post("/auth/reset-password", {
    token,
    newPassword,
  });

  return response.data;
};
