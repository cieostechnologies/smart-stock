import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import AuthLayout from "../../layouts/AuthLayout";
import PasswordInput from "../../components/auth/PasswordInput";
import PasswordStrength from "../../components/auth/PasswordStrength";
import StatusIcon from "../../components/auth/StatusIcon";
import AuthFeedback from "../../components/auth/AuthFeedback";
import useAuthStore from "../../stores/authStore";

const ResetPasswordPage = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const resetPassword = useAuthStore((state) => state.resetPassword);
  const isLoading = useAuthStore((state) => state.isLoading);
  const error = useAuthStore((state) => state.error);
  const clearError = useAuthStore((state) => state.clearError);

  const [form, setForm] = useState({
    password: "",
    confirmPassword: "",
  });

  const [localError, setLocalError] = useState(null);
  const [done, setDone] = useState(false);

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

    if (!token) {
      setLocalError({
        message: "Your password reset link is incomplete.",
        details: ["Request a new password reset link and try again."],
      });
      return;
    }

    if (form.password.length < 12) {
      setLocalError({
        message: "Your new password is too short.",
        details: ["Use at least 12 characters."],
      });
      return;
    }

    if (form.password.length > 128) {
      setLocalError({
        message: "Your new password is too long.",
        details: ["Your password cannot exceed 128 characters."],
      });
      return;
    }

    if (form.password !== form.confirmPassword) {
      setLocalError({
        message: "Your passwords do not match.",
        details: ["Enter the same password in both fields."],
      });
      return;
    }

    try {
      // The store should accept (token, newPassword).
      await resetPassword(token, form.password);
      setDone(true);
    } catch {
      // The authentication store provides the error.
    }
  };

  const mismatch =
    Boolean(form.confirmPassword) && form.password !== form.confirmPassword;

  if (!token) {
    return (
      <AuthLayout
        title="Invalid reset link"
        subtitle="This password reset link is missing its security token."
      >
        <div className="auth-form">
          <StatusIcon type="alert" tone="danger" />

          <AuthFeedback
            type="error"
            message="We cannot reset your password using this link."
            details={[
              "The link may be incomplete or incorrectly formatted.",
              "Request a new password reset link to continue.",
            ]}
          />

          <Link to="/forgot-password" className="auth-button">
            Request a new link
          </Link>

          <p className="auth-switch">
            <Link to="/login">Back to sign in</Link>
          </p>
        </div>
      </AuthLayout>
    );
  }

  if (done) {
    return (
      <AuthLayout
        title="Password updated"
        subtitle="Your password has been changed successfully."
      >
        <div className="auth-form">
          <StatusIcon type="check" />

          <AuthFeedback
            type="success"
            message="Your password has been updated."
            details={[
              "You can now sign in using your new password.",
              "Your previous password will no longer work.",
            ]}
          />

          <Link
            to="/login"
            state={{
              message: "Password updated. Sign in with your new password.",
            }}
            className="auth-button"
          >
            Continue to sign in
          </Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Set a new password"
      subtitle="Choose a strong password you haven't used before."
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        <AuthFeedback
          type="error"
          message={localError?.message || error}
          details={localError?.details || []}
        />

        <div className="form-group">
          <label htmlFor="password">New password</label>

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
          <label htmlFor="confirmPassword">Confirm new password</label>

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
            <small className="field-error">
              Your passwords do not match. Check both fields.
            </small>
          )}
        </div>

        <button className="auth-button" type="submit" disabled={isLoading}>
          {isLoading ? (
            <>
              <span className="spinner" />
              Updating password...
            </>
          ) : (
            "Update password"
          )}
        </button>

        <p className="auth-switch">
          <Link to="/login">Back to sign in</Link>
        </p>
      </form>
    </AuthLayout>
  );
};

export default ResetPasswordPage;
