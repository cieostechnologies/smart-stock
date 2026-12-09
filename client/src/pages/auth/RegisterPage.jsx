import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";

import AuthLayout from "../../layouts/AuthLayout";
import PasswordInput from "../../components/auth/PasswordInput";
import PasswordStrength from "../../components/auth/PasswordStrength";
import useAuthStore from "../../stores/authStore";

const RegisterPage = () => {
  const navigate = useNavigate();

  const register = useAuthStore((state) => state.register);
  const googleLogin = useAuthStore((state) => state.googleLogin);
  const isLoading = useAuthStore((state) => state.isLoading);
  const error = useAuthStore((state) => state.error);
  const clearError = useAuthStore((state) => state.clearError);

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [message, setMessage] = useState("");
  const [submittingGoogle, setSubmittingGoogle] = useState(false);

  useEffect(() => {
    console.log("[REGISTER] Register page mounted.");

    console.log("[REGISTER] Current authentication state:", {
      isAuthenticated: useAuthStore.getState().isAuthenticated,
      isInitialized: useAuthStore.getState().isInitialized,
      hasUser: Boolean(useAuthStore.getState().user),
    });

    clearError();

    return () => {
      console.log("[REGISTER] Register page unmounted.");
    };
  }, [clearError]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    clearError();
    setMessage("");
  };

  // NORMAL EMAIL REGISTRATION
  const handleSubmit = async (event) => {
    event.preventDefault();

    console.group("[REGISTER] EMAIL REGISTRATION");

    clearError();
    setMessage("");

    const firstName = form.firstName.trim();
    const lastName = form.lastName.trim();
    const email = form.email.trim().toLowerCase();
    const phone = form.phone.trim();

    console.log("1. Validating registration form.");

    if (!firstName || !lastName || !email) {
      console.warn("Registration validation failed: missing fields.");
      setMessage("Please complete all required fields.");
      console.groupEnd();
      return;
    }

    if (form.password.length < 12) {
      console.warn("Registration validation failed: password too short.");
      setMessage("Your password must contain at least 12 characters.");
      console.groupEnd();
      return;
    }

    if (form.password.length > 128) {
      console.warn("Registration validation failed: password too long.");
      setMessage("Your password cannot exceed 128 characters.");
      console.groupEnd();
      return;
    }

    if (form.password !== form.confirmPassword) {
      console.warn("Registration validation failed: passwords mismatch.");
      setMessage("Passwords do not match.");
      console.groupEnd();
      return;
    }

    try {
      console.log("2. Sending registration request.", {
        firstName,
        lastName,
        email,
        hasPhone: Boolean(phone),
      });

      const result = await register({
        firstName,
        lastName,
        email,
        phone: phone || undefined,
        password: form.password,
      });

      console.log("3. Registration successful:", result);

      console.log("4. Navigating to email verification page.");

      navigate(`/verify-email?email=${encodeURIComponent(email)}`, {
        replace: true,
        state: {
          message:
            result?.message ||
            "Your account has been created. Please check your email to verify your account.",
          email,
        },
      });

      console.log("5. Verification navigation requested.");
    } catch (err) {
      console.error("[REGISTER] EMAIL REGISTRATION FAILED:", err);
      console.error("Error message:", err.message);
      console.error("HTTP status:", err.response?.status);
      console.error("Backend response:", err.response?.data);

      setMessage(
        err.response?.data?.message ||
          err.message ||
          "Registration failed. Please try again.",
      );
    } finally {
      console.log("[REGISTER] Email registration process finished.");
      console.groupEnd();
    }
  };

  // GOOGLE REGISTRATION / LOGIN
  const handleGoogleSuccess = async (credentialResponse) => {
    console.group("[GOOGLE AUTH] SIGNUP / LOGIN");

    console.log("1. Google success callback triggered.");

    console.log("2. Google response information:", {
      hasCredential: Boolean(credentialResponse?.credential),
      select_by: credentialResponse?.select_by,
    });

    if (!credentialResponse?.credential) {
      console.error("Google did not return a valid credential.");

      setMessage("Google authentication did not return a valid credential.");

      console.groupEnd();
      return;
    }

    clearError();
    setMessage("");
    setSubmittingGoogle(true);

    try {
      console.log("3. Sending Google credential to backend.");

      const result = await googleLogin(credentialResponse.credential);

      console.log("4. Backend Google authentication completed.");

      // Never log Google credentials or authentication tokens.
      console.log("5. BACKEND GOOGLE RESPONSE:", {
        isNewUser: result?.isNewUser,
        isNewUserType: typeof result?.isNewUser,
        hasUser: Boolean(result?.user),
        userId: result?.user?.id,
        email: result?.user?.email,
        emailVerified: result?.user?.emailVerified,
        hasAccessToken: Boolean(result?.accessToken),
        message: result?.message,
      });

      const authState = useAuthStore.getState();

      console.log("6. ZUSTAND AUTHENTICATION STATE:", {
        isAuthenticated: authState.isAuthenticated,
        isInitialized: authState.isInitialized,
        hasUser: Boolean(authState.user),
        userId: authState.user?.id,
        hasAccessToken: Boolean(authState.accessToken),
      });

      if (!authState.isAuthenticated || !authState.accessToken) {
        console.error("Authentication store was not updated correctly.");

        throw new Error(
          "Google login returned, but the authentication store was not updated.",
        );
      }

      // NEW GOOGLE USER
      if (result?.isNewUser === true) {
        console.log("7. RESULT: NEW GOOGLE USER.");
        console.log("8. REDIRECTING TO: /onboarding-welcome");

        navigate("/onboarding-welcome", {
          replace: true,
        });

        console.log("9. Welcome page navigation requested.");

        // EXISTING GOOGLE USER
      } else if (result?.isNewUser === false) {
        console.log("7. RESULT: EXISTING GOOGLE USER.");
        console.log("8. REDIRECTING TO: /dashboard");

        navigate("/dashboard", {
          replace: true,
        });

        console.log("9. Dashboard navigation requested.");
      } else {
        console.error(
          "BACKEND ERROR: isNewUser is missing or is not a boolean.",
          result,
        );

        throw new Error(
          "The backend did not identify whether this is a new Google user.",
        );
      }
    } catch (err) {
      console.error("[GOOGLE AUTH] AUTHENTICATION FAILED.");

      console.error("Error message:", err.message);
      console.error("HTTP status:", err.response?.status);
      console.error("Backend response:", err.response?.data);
      console.error("Full error:", err);

      console.log("Authentication state after failure:", {
        isAuthenticated: useAuthStore.getState().isAuthenticated,
        hasUser: Boolean(useAuthStore.getState().user),
        hasAccessToken: Boolean(useAuthStore.getState().accessToken),
      });

      setMessage(
        err.response?.data?.message ||
          err.message ||
          "Google authentication failed. Please try again.",
      );
    } finally {
      setSubmittingGoogle(false);

      console.log("10. Google authentication process finished.");

      console.groupEnd();
    }
  };

  const handleGoogleError = () => {
    console.error(
      "[GOOGLE AUTH] Google OAuth failed before backend authentication.",
    );

    setMessage("Google sign-in failed. Please try again.");
  };

  const handleGoogleNonOAuthError = (error) => {
    console.error("[GOOGLE AUTH] Non-OAuth error:", error);

    setMessage("Google sign-in was interrupted. Please try again.");
  };

  const mismatch =
    Boolean(form.confirmPassword) && form.password !== form.confirmPassword;

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start managing your stock smarter. It only takes a minute."
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="auth-name-grid">
          <div className="form-group">
            <label htmlFor="firstName">First name</label>

            <input
              id="firstName"
              name="firstName"
              value={form.firstName}
              onChange={handleChange}
              placeholder="John"
              autoComplete="given-name"
              required
              maxLength={50}
            />
          </div>

          <div className="form-group">
            <label htmlFor="lastName">Last name</label>

            <input
              id="lastName"
              name="lastName"
              value={form.lastName}
              onChange={handleChange}
              placeholder="Doe"
              autoComplete="family-name"
              required
              maxLength={50}
            />
          </div>
        </div>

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
          <label htmlFor="phone">
            Phone number <span className="optional">(optional)</span>
          </label>

          <input
            id="phone"
            type="tel"
            name="phone"
            value={form.phone}
            onChange={handleChange}
            placeholder="+234 800 000 0000"
            autoComplete="tel"
          />
        </div>

        <div className="form-group">
          <label htmlFor="password">Password</label>

          <PasswordInput
            id="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Create a strong password"
            autoComplete="new-password"
            minLength={12}
            maxLength={128}
            required
          />

          <PasswordStrength password={form.password} />
        </div>

        <div className="form-group">
          <label htmlFor="confirmPassword">Confirm password</label>

          <PasswordInput
            id="confirmPassword"
            name="confirmPassword"
            value={form.confirmPassword}
            onChange={handleChange}
            placeholder="Re-enter your password"
            autoComplete="new-password"
            className={mismatch ? "invalid" : ""}
            required
          />

          {mismatch && (
            <small className="field-error">Passwords do not match.</small>
          )}
        </div>

        {(error || message) && (
          <div className="auth-error" role="alert">
            {error || message}
          </div>
        )}

        <button
          className="auth-button"
          type="submit"
          disabled={isLoading || submittingGoogle}
        >
          {isLoading ? (
            <>
              <span className="spinner" />
              Creating account...
            </>
          ) : (
            "Create account"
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
              onNonOAuthError={handleGoogleNonOAuthError}
              text="signup_with"
              shape="rectangular"
              width="100%"
              logo_alignment="center"
            />
          )}
        </div>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </form>
    </AuthLayout>
  );
};

export default RegisterPage;
