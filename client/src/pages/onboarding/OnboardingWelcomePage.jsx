import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { startBusinessOnboarding } from "../../services/businessService";
import logo from "../../assets/logo.png";

import "./onboardingWelcome.css";

const steps = [
  {
    title: "Business details",
    description: "Name, location and currency.",
  },
  {
    title: "Add your products",
    description: "Enter items and starting stock levels.",
  },
  {
    title: "Start managing stock",
    description: "Track sales and low-stock alerts.",
  },
];

const OnboardingWelcomePage = () => {
  const navigate = useNavigate();

  const [isStarting, setIsStarting] = useState(false);
  const [error, setError] = useState("");

  const handleGetStarted = async () => {
    if (isStarting) return;

    setIsStarting(true);
    setError("");

    try {
      // Start business onboarding using the business service.
      const response = await startBusinessOnboarding();

      // Support the possible API response structures.
      const result = response?.data ?? response;

      const business = result?.business || result?.data?.business || result;

      const businessId = business?._id || business?.id;

      if (!businessId) {
        throw new Error(
          "Business setup could not be started because the business ID was not returned.",
        );
      }

      // Navigate to the actual onboarding form.
      navigate(`/onboarding/${businessId}`, {
        replace: true,
      });
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to start your business setup. Please try again.",
      );

      setIsStarting(false);
    }
  };

  const handleSkip = () => {
    if (isStarting) return;

    navigate("/dashboard", {
      replace: true,
    });
  };

  return (
    <main className="ow-page">
      <div className="ow-glow ow-glow-a" aria-hidden="true" />
      <div className="ow-glow ow-glow-b" aria-hidden="true" />

      <section className="ow-card" aria-labelledby="ow-title">
        {/* BRAND */}
        <div className="ow-brand">
          <img className="ow-brand-logo" src={logo} alt="Smart Stock logo" />

          <span className="ow-brand-name">Smart Stock</span>
        </div>

        {/* INTRODUCTION */}
        <h1 id="ow-title">Let's set up your business</h1>

        <p className="ow-lead">
          Add your business details and first products so Smart Stock is ready
          to use. It only takes a few minutes.
        </p>

        {/* ONBOARDING STEPS */}
        <ol className="ow-steps">
          {steps.map((step, index) => (
            <li className="ow-step" key={step.title}>
              <span className="ow-step-number">{index + 1}</span>

              <div>
                <strong>{step.title}</strong>
                <span>{step.description}</span>
              </div>
            </li>
          ))}
        </ol>

        {/* ERROR MESSAGE */}
        {error && (
          <div className="ow-error" role="alert">
            {error}
          </div>
        )}

        {/* ACTIONS */}
        <div className="ow-actions">
          <button
            type="button"
            className="ow-btn ow-btn-primary"
            onClick={handleGetStarted}
            disabled={isStarting}
          >
            {isStarting ? (
              <>
                <span className="ow-spinner" aria-hidden="true" />
                Preparing your setup...
              </>
            ) : (
              "Set up my business"
            )}
          </button>

          <button
            type="button"
            className="ow-btn ow-btn-ghost"
            onClick={handleSkip}
            disabled={isStarting}
          >
            I'll do this later
          </button>
        </div>

        <p className="ow-note">
          Not ready? You can finish setup anytime from your dashboard.
        </p>
      </section>
    </main>
  );
};

export default OnboardingWelcomePage;
