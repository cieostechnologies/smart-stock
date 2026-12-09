import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";

import AuthLayout from "../../layouts/AuthLayout";
import PasswordInput from "../../components/auth/PasswordInput";
import AuthFeedback from "../../components/auth/AuthFeedback";
import useAuthStore from "../../stores/authStore";

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const login = useAuthStore((state) => state.login);
  const googleLogin = useAuthStore((state) => state.googleLogin);
  const isLoading = useAuthStore((state) => state.isLoading);
  const error = useAuthStore((state) => state.error);
  const clearError = useAuthStore((state) => state.clearError);

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [localError, setLocalError] = useState(null);
  const [submittingGoogle, setSubmittingGoogle] = useState(false);

  const notice = location.state?.message || "";

  useEffect(() => {
    clearError();
  }, [clearError]);

  const clearFeedback = () => {
    clearError();
    setLocalError(null);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    clearFeedback();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    clearFeedback();

    const email = form.email.trim().toLowerCase();

    if (!email || !form.password) {
      setLocalError({
        message: "Please enter your login details.",
        details: [
          "Your email address is required.",
          "Your password is required.",
        ],
      });
      return;
    }

    try {
      await login({
        email,
        password: form.password,
      });

      navigate("/dashboard", { replace: true });
    } catch {
      // The authentication store provides the error.
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    clearFeedback();

    const credential = credentialResponse?.credential;

    if (!credential) {
      setLocalError({
        message: "Google did not return a valid authentication credential.",
        details: ["Please try again or sign in with your email and password."],
      });
      return;
    }

    setSubmittingGoogle(true);

    try {
      console.log("[GOOGLE LOGIN] Starting Google authentication...");

      const result = await googleLogin(credential);

      const authState = useAuthStore.getState();

      console.log("[GOOGLE LOGIN] Backend response:", {
        isNewUser: result?.isNewUser,
        user: result?.user?.email,
        authenticated: authState.isAuthenticated,
      });

      if (!authState.isAuthenticated || !authState.accessToken) {
        throw new Error("Google authentication was not completed.");
      }

      if (result?.isNewUser === true) {
        console.log("[GOOGLE LOGIN] New user → onboarding welcome");

        navigate("/onboarding-welcome", { replace: true });
      } else if (result?.isNewUser === false) {
        console.log("[GOOGLE LOGIN] Existing user → dashboard");

        navigate("/dashboard", { replace: true });
      } else {
        throw new Error("Unable to determine the Google account status.");
      }
    } catch (err) {
      console.error("[GOOGLE LOGIN] Failed:", err);

      if (!error) {
        setLocalError({
          message: err.message || "Google sign-in failed.",
          details: ["Please try again."],
        });
      }
    } finally {
      setSubmittingGoogle(false);
    }
  };

  const handleGoogleError = () => {
    setLocalError({
      message: "Google sign-in could not be completed.",
      details: [
        "Check your internet connection.",
        "Try again.",
        "You can also sign in using your email and password.",
      ],
    });
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to see what's happening with your stock today."
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        {notice && <AuthFeedback type="success" message={notice} />}

        <AuthFeedback
          type="error"
          message={localError?.message || error}
          details={localError?.details || []}
        />

        <div className="form-group">
          <label htmlFor="email">Email address</label>
          <input
            id="email"
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="you@example.com"
            autoComplete="email"
            required
          />
        </div>

        <div className="form-group">
          <div className="label-row">
            <label htmlFor="password">Password</label>
            <Link to="/forgot-password" className="auth-forgot-link">
              Forgot password?
            </Link>
          </div>

          <PasswordInput
            id="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Enter your password"
            autoComplete="current-password"
            required
          />
        </div>

        <button
          className="auth-button"
          type="submit"
          disabled={isLoading || submittingGoogle}
        >
          {isLoading ? (
            <>
              <span className="spinner" />
              Signing you in...
            </>
          ) : (
            "Sign in"
          )}
        </button>

        <div className="auth-divider">
          <span>OR</span>
        </div>

        <div className="google-login-wrapper">
          {submittingGoogle ? (
            <button className="auth-button" type="button" disabled>
              <span className="spinner" />
              Signing in with Google...
            </button>
          ) : (
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={handleGoogleError}
              theme="outline"
              size="large"
              shape="rectangular"
              text="signin_with"
              width="100%"
              logo_alignment="center"
            />
          )}
        </div>

        <p className="auth-switch">
          Don't have an account? <Link to="/register">Create an account</Link>
        </p>
      </form>
    </AuthLayout>
  );
};

export default LoginPage;
