import { useState } from "react";
import { useNavigate } from "react-router-dom";

import AuthLayout from "../../layouts/AuthLayout";
import api from "../../services/api";

import "./onboardingWelcome.css";

const OnboardingWelcomePage = () => {
  const navigate = useNavigate();

  const [isStarting, setIsStarting] = useState(false);
  const [error, setError] = useState("");

  const handleGetStarted = async () => {
    if (isStarting) return;

    setIsStarting(true);
    setError("");

    try {
      // Create a draft business only when the user chooses Get Started.
      const response = await api.post("/businesses/start");

      const result = response.data?.data ?? response.data;

      const businessId =
        result?.business?._id ||
        result?.business?.id ||
        result?._id ||
        result?.id;

      if (!businessId) {
        throw new Error(
          "Business setup could not be started. Please try again.",
        );
      }

      navigate(`/onboarding/${businessId}`, { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Something went wrong. Please try again.",
      );
    } finally {
      setIsStarting(false);
    }
  };

  const handleSkip = () => {
    navigate("/dashboard", { replace: true });
  };

  return (
    <AuthLayout
      title="Let's get your business ready"
      subtitle="Your account is ready. Take a few minutes to set up your business and make Smart Stock work for you."
    >
      <div className="onboarding-welcome">
        <div className="welcome-status">
          <span className="welcome-status-dot" />
          ACCOUNT SUCCESSFULLY VERIFIED
        </div>

        <div className="welcome-heading">
          <h2>
            Welcome to <span>Smart Stock.</span>
          </h2>

          <p>
            You're one step closer to taking control of your inventory, sales
            and business operations.
          </p>
        </div>

        <div className="welcome-setup-card">
          <div className="welcome-card-top">
            <div>
              <span className="welcome-card-label">YOUR NEXT STEP</span>
              <h3>Set up your business</h3>
            </div>

            <div className="welcome-card-icon">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M3 21V7.5L12 3L21 7.5V21H3Z"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
                <path
                  d="M8 21V14H16V21M8 9H8.01M12 9H12.01M16 9H16.01"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>

          <p className="welcome-card-description">
            Tell us a little about your business. We'll use this information to
            organize your workspace.
          </p>

          <div className="welcome-steps">
            <div className="welcome-step">
              <span className="welcome-step-number">01</span>
              <div>
                <strong>Business information</strong>
                <small>Name, business type and contact details</small>
              </div>
            </div>

            <div className="welcome-step">
              <span className="welcome-step-number">02</span>
              <div>
                <strong>Inventory setup</strong>
                <small>Prepare your products and stock records</small>
              </div>
            </div>

            <div className="welcome-step">
              <span className="welcome-step-number">03</span>
              <div>
                <strong>Make it yours</strong>
                <small>Configure your business workspace</small>
              </div>
            </div>
          </div>

          {error && (
            <div className="welcome-error" role="alert">
              {error}
            </div>
          )}

          <button
            type="button"
            className="welcome-primary-button"
            onClick={handleGetStarted}
            disabled={isStarting}
          >
            {isStarting ? (
              <>
                <span className="welcome-button-spinner" />
                Preparing your workspace...
              </>
            ) : (
              <>
                Get Started
                <span aria-hidden="true">→</span>
              </>
            )}
          </button>

          <button
            type="button"
            className="welcome-skip-button"
            onClick={handleSkip}
            disabled={isStarting}
          >
            Skip for now
          </button>
        </div>

        <p className="welcome-footer-note">
          You don't have to finish everything now. You can return to your
          business setup later.
        </p>
      </div>
    </AuthLayout>
  );
};

export default OnboardingWelcomePage;
