import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import AuthLayout from "../../layouts/AuthLayout";
import StatusIcon from "../../components/auth/StatusIcon";
import AuthFeedback from "../../components/auth/AuthFeedback";
import useAuthStore from "../../stores/authStore";

const ForgotPasswordPage = () => {
  const forgotPassword = useAuthStore((state) => state.forgotPassword);
  const isLoading = useAuthStore((state) => state.isLoading);
  const error = useAuthStore((state) => state.error);
  const clearError = useAuthStore((state) => state.clearError);

  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [message, setMessage] = useState("");
  const [localError, setLocalError] = useState(null);

  useEffect(() => {
    clearError();
  }, [clearError]);

  const clearFeedback = () => {
    clearError();
    setLocalError(null);
    setMessage("");
  };

  const handleChange = (event) => {
    setEmail(event.target.value);
    clearFeedback();
  };

  const submit = async (event) => {
    event?.preventDefault();

    clearFeedback();

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      setLocalError({
        message: "Your email address is required.",
        details: ["Enter the email address associated with your account."],
      });
      return;
    }

    try {
      const result = await forgotPassword(normalizedEmail);

      setSent(true);
      setMessage(
        result?.message ||
          "If an account exists for that address, a password reset link has been sent.",
      );
    } catch {
      // The authentication store provides the error.
    }
  };

  const handleDifferentEmail = () => {
    setSent(false);
    setEmail("");
    clearFeedback();
  };

  if (sent) {
    return (
      <AuthLayout
        title="Check your email"
        subtitle="Follow the instructions in the password reset email to continue."
      >
        <div className="auth-form">
          <StatusIcon type="mail" />

          <AuthFeedback
            type="success"
            message={
              message ||
              "If an account exists for that address, a reset link has been sent."
            }
            details={[
              `Email address: ${email.trim().toLowerCase()}`,
              "Check your inbox and spam or junk folder.",
              "Use the latest reset link if you requested more than one.",
              "For security, we do not reveal whether an account exists for an email address.",
            ]}
          />

          <AuthFeedback
            type="error"
            message={error || localError?.message}
            details={localError?.details || []}
          />

          <Link to="/login" className="auth-button">
            Back to sign in
          </Link>

          <p className="auth-switch">
            Didn't receive the email?{" "}
            <button
              type="button"
              className="auth-link-btn"
              onClick={submit}
              disabled={isLoading}
            >
              {isLoading ? "Sending..." : "Resend reset link"}
            </button>
          </p>

          <p className="auth-switch">
            <button
              type="button"
              className="auth-link-btn"
              onClick={handleDifferentEmail}
              disabled={isLoading}
            >
              Use a different email address
            </button>
          </p>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Forgot your password?"
      subtitle="Enter your registered email address and we'll send you a password reset link."
    >
      <form className="auth-form" onSubmit={submit}>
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
            value={email}
            onChange={handleChange}
            placeholder="you@example.com"
            autoComplete="email"
            required
          />
        </div>

        <button className="auth-button" type="submit" disabled={isLoading}>
          {isLoading ? (
            <>
              <span className="spinner" />
              Sending reset link...
            </>
          ) : (
            "Send reset link"
          )}
        </button>

        <p className="auth-switch">
          Remembered your password? <Link to="/login">Back to sign in</Link>
        </p>
      </form>
    </AuthLayout>
  );
};

export default ForgotPasswordPage;
