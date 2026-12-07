import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import AuthLayout from "../../layouts/AuthLayout";
import StatusIcon from "../../components/auth/StatusIcon";
import useAuthStore from "../../stores/authStore";

const VerifyEmailPage = () => {
  const [searchParams] = useSearchParams();

  const token = searchParams.get("token");
  const email = searchParams.get("email") || "";

  const verifyEmail = useAuthStore((state) => state.verifyEmail);
  const isLoading = useAuthStore((state) => state.isLoading);
  const error = useAuthStore((state) => state.error);
  const clearError = useAuthStore((state) => state.clearError);

  const [message, setMessage] = useState("");
  const [verified, setVerified] = useState(false);
  const [verifying, setVerifying] = useState(Boolean(token));

  const attempted = useRef(false);

  useEffect(() => {
    clearError();
  }, [clearError]);

  useEffect(() => {
    // No token, but an email exists:
    // This is the redirect immediately after successful registration.
    // Show the correct instruction instead of a missing-token error.
    if (!token && email) {
      setVerifying(false);
      setMessage(
        `Your account has been created successfully. Please check your inbox at ${email} for the verification email.`,
      );
      return;
    }

    // No token and no email: this is an incomplete verification link.
    if (!token) {
      setVerifying(false);
      return;
    }

    // Prevent duplicate verification requests.
    if (attempted.current) return;

    attempted.current = true;

    const confirmEmail = async () => {
      setVerifying(true);

      try {
        const result = await verifyEmail(token);

        setMessage(
          result?.message || "Your email has been verified successfully.",
        );

        setVerified(true);
      } catch {
        // The authentication store provides the error message.
        setVerified(false);
      } finally {
        setVerifying(false);
      }
    };

    confirmEmail();
  }, [token, email, verifyEmail]);

  // VERIFICATION IN PROGRESS
  if (verifying || (Boolean(token) && isLoading)) {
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

  // EMAIL VERIFIED SUCCESSFULLY
  if (verified) {
    return (
      <AuthLayout
        title="Email verified"
        subtitle="Your account is ready. Sign in to start managing your stock."
      >
        <div className="auth-form">
          <StatusIcon type="check" />

          <p className="status-text">{message}</p>

          <Link
            to="/login"
            state={{
              message: "Email verified successfully. You can now sign in.",
            }}
            className="auth-button"
          >
            Continue to sign in
          </Link>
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

            <p>2. Find the CIEOS Smart Inventory verification email.</p>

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
