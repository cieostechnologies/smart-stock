import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

import AuthLayout from "../../layouts/AuthLayout";
import StatusIcon from "../../components/auth/StatusIcon";
import useAuthStore from "../../stores/authStore";

const VerifyEmailPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const token = searchParams.get("token");
  const email = searchParams.get("email") || "";

  const verifyEmail = useAuthStore((state) => state.verifyEmail);
  const error = useAuthStore((state) => state.error);
  const clearError = useAuthStore((state) => state.clearError);

  const [message, setMessage] = useState("");
  const [verifying, setVerifying] = useState(Boolean(token));

  const attempted = useRef(false);

  useEffect(() => {
    clearError();
  }, [clearError]);

  useEffect(() => {
    if (!token) {
      setVerifying(false);

      if (email) {
        setMessage(
          `Your account has been created successfully. Please check your inbox at ${email} for the verification email.`,
        );
      }

      return;
    }

    // Avoid duplicate verification requests.
    if (attempted.current) return;

    attempted.current = true;

    const confirmEmail = async () => {
      setVerifying(true);
      clearError();

      try {
        await verifyEmail(token);

        // verifyEmail has already saved the session in Zustand.
        navigate("/onboarding-welcome", {
          replace: true,
        });
      } catch {
        // The store exposes the error message.
      } finally {
        setVerifying(false);
      }
    };

    confirmEmail();
  }, [token, email, verifyEmail, navigate, clearError]);

  // VERIFICATION IN PROGRESS
  if (verifying) {
    return (
      <AuthLayout
        title="Verifying your email"
        subtitle="Hold on while we confirm your email address."
      >
        <div className="auth-form">
          <StatusIcon type="mail" />

          <p className="status-text">
            <span className="spinner spinner-accent" />
            Verifying your email...
          </p>
        </div>
      </AuthLayout>
    );
  }

  // REGISTRATION SUCCESSFUL: WAITING FOR EMAIL VERIFICATION
  if (!token && email) {
    return (
      <AuthLayout
        title="Check your email"
        subtitle="Your account has been created successfully. One more step is required."
      >
        <div className="auth-form">
          <StatusIcon type="mail" />

          <p className="status-text">{message}</p>

          <div className="auth-info">
            <p>
              <strong>What to do next:</strong>
            </p>

            <p>1. Open your email inbox.</p>

            <p>2. Find the Smart Stock verification email.</p>

            <p>3. Click the verification link inside the email.</p>

            <p>If you cannot find the email, check your spam or junk folder.</p>
          </div>

          <Link to="/login" className="auth-button">
            Back to sign in
          </Link>

          <p className="auth-switch">
            Already verified? <Link to="/login">Sign in here</Link>
          </p>
        </div>
      </AuthLayout>
    );
  }

  // INVALID OR INCOMPLETE VERIFICATION LINK
  return (
    <AuthLayout
      title="Verify your email"
      subtitle="We need to verify your email before you can sign in."
    >
      <div className="auth-form">
        <StatusIcon type="mail" />

        {!token && (
          <div className="auth-error" role="alert">
            Verification token is missing. Please open the original verification
            link from your email.
          </div>
        )}

        {error && (
          <div className="auth-error" role="alert">
            {error}
          </div>
        )}

        <Link to="/login" className="auth-button">
          Back to sign in
        </Link>

        <p className="auth-switch">
          Need another account? <Link to="/register">Register here</Link>
        </p>
      </div>
    </AuthLayout>
  );
};

export default VerifyEmailPage;
