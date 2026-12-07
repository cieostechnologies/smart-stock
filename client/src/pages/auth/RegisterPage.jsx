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
    clearError();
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

  const handleSubmit = async (event) => {
    event.preventDefault();

    clearError();
    setMessage("");

    const firstName = form.firstName.trim();
    const lastName = form.lastName.trim();
    const email = form.email.trim().toLowerCase();
    const phone = form.phone.trim();

    if (!firstName || !lastName || !email) {
      setMessage("Please complete all required fields.");
      return;
    }

    if (form.password.length < 12) {
      setMessage("Your password must contain at least 12 characters.");
      return;
    }

    if (form.password.length > 128) {
      setMessage("Your password cannot exceed 128 characters.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    try {
      const result = await register({
        firstName,
        lastName,
        email,
        phone: phone || undefined,
        password: form.password,
      });

      navigate(`/verify-email?email=${encodeURIComponent(email)}`, {
        replace: true,
        state: {
          message:
            result?.message ||
            "Your account has been created. Please check your email to verify your account.",
          email,
        },
      });
    } catch {
      // Authentication store handles the error.
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    if (!credentialResponse?.credential) {
      setMessage("Google authentication did not return a valid credential.");
      return;
    }

    clearError();
    setMessage("");
    setSubmittingGoogle(true);

    try {
      const result = await googleLogin(credentialResponse.credential);

      if (result.isNewUser) {
        navigate("/onboarding-welcome", {
          replace: true,
        });
      } else {
        navigate("/dashboard", {
          replace: true,
        });
      }
    } catch {
      // Authentication store handles the error.
    } finally {
      setSubmittingGoogle(false);
    }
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
              onError={() => {
                setMessage("Google sign-in failed. Please try again.");
              }}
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
