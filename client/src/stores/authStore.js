
import { create } from "zustand";

import {
  login as loginService,
  googleLogin as googleLoginService,
  register as registerService,
  refreshSession,
  logout as logoutService,
  logoutAllDevices as logoutAllService,
  forgotPassword as forgotPasswordService,
  resetPassword as resetPasswordService,
  verifyEmail as verifyEmailService,
} from "../services/authService";

// Extract the actual payload from the API response.
const getPayload = (response) => response?.data ?? response;

// Extract meaningful API errors.
const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message ||
  error?.message ||
  fallback;

export const useAuthStore = create((set) => ({
  user: null,
  accessToken: null,
  isAuthenticated: false,
  isLoading: false,
  isInitialized: false,
  error: null,

  // REGISTER
  register: async (userData) => {
    set({ isLoading: true, error: null });

    try {
      const response = await registerService(userData);
      const data = getPayload(response);

      // Registration does not authenticate the user.
      set({ isLoading: false, error: null });

      return data;
    } catch (error) {
      set({
        isLoading: false,
        error: getErrorMessage(error, "Registration failed."),
      });

      throw error;
    }
  },

  // EMAIL/PASSWORD LOGIN
  login: async (credentials) => {
    set({ isLoading: true, error: null });

    try {
      const response = await loginService(credentials);
      const data = getPayload(response);

      set({
        user: data.user,
        accessToken: data.accessToken,
        isAuthenticated: true,
        isLoading: false,
        isInitialized: true,
        error: null,
      });

      return data;
    } catch (error) {
      set({
        isLoading: false,
        error: getErrorMessage(error, "Login failed."),
      });

      throw error;
    }
  },

  // GOOGLE LOGIN
  googleLogin: async (credential) => {
    set({ isLoading: true, error: null });

    try {
      const response = await googleLoginService(credential);
      const data = getPayload(response);

      set({
        user: data.user,
        accessToken: data.accessToken,
        isAuthenticated: true,
        isLoading: false,
        isInitialized: true,
        error: null,
      });

      // Includes isNewUser from the backend.
      return data;
    } catch (error) {
      set({
        isLoading: false,
        error: getErrorMessage(error, "Google login failed."),
      });

      throw error;
    }
  },

  // VERIFY EMAIL AND AUTHENTICATE USER
  verifyEmail: async (token) => {
    set({ isLoading: true, error: null });

    try {
      const response = await verifyEmailService(token);
      const data = getPayload(response);

      if (!data?.user || !data?.accessToken) {
        throw new Error(
          "Email was verified, but the authentication session was not returned."
        );
      }

      set({
        user: data.user,
        accessToken: data.accessToken,
        isAuthenticated: true,
        isLoading: false,
        isInitialized: true,
        error: null,
      });

      return data;
    } catch (error) {
      set({
        isLoading: false,
        error: getErrorMessage(
          error,
          "Email verification failed."
        ),
      });

      throw error;
    }
  },

  // RESTORE SESSION USING HTTP-ONLY REFRESH COOKIE
  initializeAuth: async () => {
    set({ isLoading: true, error: null });

    try {
      const response = await refreshSession();
      const data = getPayload(response);

      set({
        user: data.user,
        accessToken: data.accessToken,
        isAuthenticated: true,
        isLoading: false,
        isInitialized: true,
        error: null,
      });

      return data;
    } catch {
      set({
        user: null,
        accessToken: null,
        isAuthenticated: false,
        isLoading: false,
        isInitialized: true,
        error: null,
      });

      return null;
    }
  },

  // FORGOT PASSWORD
  forgotPassword: async (email) => {
    set({ isLoading: true, error: null });

    try {
      const response = await forgotPasswordService(email);
      const data = getPayload(response);

      set({ isLoading: false, error: null });

      return data;
    } catch (error) {
      set({
        isLoading: false,
        error: getErrorMessage(
          error,
          "Password reset request failed."
        ),
      });

      throw error;
    }
  },

  // RESET PASSWORD
  resetPassword: async (token, newPassword) => {
    set({ isLoading: true, error: null });

    try {
      const response = await resetPasswordService(
        token,
        newPassword
      );

      const data = getPayload(response);

      set({
        user: null,
        accessToken: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      });

      return data;
    } catch (error) {
      set({
        isLoading: false,
        error: getErrorMessage(
          error,
          "Password reset failed."
        ),
      });

      throw error;
    }
  },

  // LOGOUT CURRENT DEVICE
  logout: async () => {
    set({ isLoading: true, error: null });

    try {
      await logoutService();
    } finally {
      set({
        user: null,
        accessToken: null,
        isAuthenticated: false,
        isLoading: false,
        isInitialized: true,
        error: null,
      });
    }
  },

  // LOGOUT ALL DEVICES
  logoutAllDevices: async () => {
    set({ isLoading: true, error: null });

    try {
      await logoutAllService();
    } finally {
      set({
        user: null,
        accessToken: null,
        isAuthenticated: false,
        isLoading: false,
        isInitialized: true,
        error: null,
      });
    }
  },

  // CLEAR AUTHENTICATION ERROR
  clearError: () => set({ error: null }),
}));

export default useAuthStore;
