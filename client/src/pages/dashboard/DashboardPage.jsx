import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import useAuthStore from "../../stores/authStore";

import {
  getMyBusinesses,
  startBusinessOnboarding,
} from "../../services/businessService";

import "../../styles/dashboard.css";

const getDismissKey = (userId) => `smart-stock-welcome-dismissed-${userId}`;

const getUserId = (user) => user?._id || user?.id;

const DashboardPage = () => {
  const navigate = useNavigate();

  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const userId = getUserId(user);

  const [business, setBusiness] = useState(null);
  const [showWelcome, setShowWelcome] = useState(false);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!userId) return;

    let active = true;

    const loadDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getMyBusinesses();
        const businesses = response?.data?.businesses || [];

        if (!active) return;

        const latestBusiness = businesses[0] || null;

        setBusiness(latestBusiness);

        const dismissed =
          localStorage.getItem(getDismissKey(userId)) === "true";

        const hasStartedOnboarding = businesses.some(
          (item) => item.onboardingStatus === "IN_PROGRESS",
        );

        setShowWelcome(
          !dismissed && !hasStartedOnboarding && businesses.length === 0,
        );
      } catch (err) {
        if (active) {
          setError(
            err?.response?.data?.message ||
              "Unable to load your dashboard. Please try again.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadDashboard();

    return () => {
      active = false;
    };
  }, [userId]);

  const dismissWelcome = () => {
    if (userId) {
      localStorage.setItem(getDismissKey(userId), "true");
    }

    setShowWelcome(false);
  };

  const handleStartOnboarding = async () => {
    try {
      setStarting(true);
      setError("");

      const response = await startBusinessOnboarding();
      const newBusiness = response?.data?.business;

      if (!newBusiness?._id) {
        throw new Error("Business information was not returned.");
      }

      if (userId) {
        localStorage.setItem(getDismissKey(userId), "true");
      }

      navigate(`/onboarding/${newBusiness._id}`);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err.message ||
          "Unable to start business setup.",
      );
    } finally {
      setStarting(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch {
      navigate("/login");
    }
  };

  const firstName = user?.firstName || "there";

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner" />
        <p>Preparing your dashboard...</p>
      </div>
    );
  }

  const hasCompletedSetup = business?.onboardingStatus === "COMPLETED";

  return (
    <main className="dashboard-page">
      <header className="dashboard-header">
        <div className="dashboard-header-brand">
          <span className="brand-mark">S</span>
          <span>Smart Stock</span>
        </div>

        <div className="dashboard-user">
          <div className="dashboard-user-info">
            <strong>
              {user?.firstName} {user?.lastName}
            </strong>
            <span>{user?.email}</span>
          </div>

          <button
            type="button"
            className="dashboard-logout"
            onClick={handleLogout}
          >
            Log out
          </button>
        </div>
      </header>

      <section className="dashboard-main">
        <div className="dashboard-heading">
          <div>
            <span className="dashboard-eyebrow">YOUR WORKSPACE</span>
            <h1>Welcome back, {firstName}.</h1>
            <p>Manage your business and inventory from one place.</p>
          </div>
        </div>

        {error && (
          <div className="dashboard-error" role="alert">
            {error}
          </div>
        )}

        {showWelcome && (
          <section className="welcome-card">
            <div className="welcome-card-content">
              <span className="welcome-label">WELCOME TO SMART STOCK</span>

              <h2>Let's set up your business.</h2>

              <p>
                A few quick steps will help us configure Smart Stock for your
                business. You can complete the setup now or explore your
                dashboard first.
              </p>

              <div className="welcome-actions">
                <button
                  type="button"
                  className="dashboard-primary-button"
                  onClick={handleStartOnboarding}
                  disabled={starting}
                >
                  {starting ? "Starting..." : "Get started"}
                  {!starting && <span aria-hidden="true">→</span>}
                </button>

                <button
                  type="button"
                  className="dashboard-secondary-button"
                  onClick={dismissWelcome}
                >
                  Skip for now
                </button>
              </div>
            </div>

            <div className="welcome-illustration" aria-hidden="true">
              <div className="welcome-illustration-icon">✓</div>
              <div className="welcome-illustration-line" />
              <div className="welcome-illustration-line short" />
              <div className="welcome-illustration-box">
                <span>Business setup</span>
                <strong>Ready when you are</strong>
              </div>
            </div>
          </section>
        )}

        {!showWelcome && !hasCompletedSetup && (
          <section className="setup-reminder">
            <div className="setup-reminder-icon">⌂</div>

            <div className="setup-reminder-content">
              <h2>
                {business
                  ? "Continue setting up your business"
                  : "Your workspace is ready"}
              </h2>

              <p>
                {business
                  ? "Your setup is not finished yet. Continue where you left off."
                  : "You haven't added a business yet. Set up your business to start managing products and inventory."}
              </p>
            </div>

            <button
              type="button"
              className="dashboard-primary-button"
              onClick={handleStartOnboarding}
              disabled={starting}
            >
              {starting
                ? "Please wait..."
                : business
                  ? "Continue setup"
                  : "Set up business"}
              <span aria-hidden="true">→</span>
            </button>
          </section>
        )}

        {hasCompletedSetup && (
          <section className="dashboard-business-card">
            <span className="dashboard-eyebrow">YOUR BUSINESS</span>
            <h2>{business.name}</h2>
            <p>Your business setup is complete.</p>
          </section>
        )}

        <section className="dashboard-empty-grid">
          <article className="dashboard-empty-card">
            <span className="empty-card-icon">▦</span>
            <h3>Products</h3>
            <p>Your products will appear here when you add them.</p>
          </article>

          <article className="dashboard-empty-card">
            <span className="empty-card-icon">↗</span>
            <h3>Sales</h3>
            <p>Your sales activity and performance will appear here.</p>
          </article>

          <article className="dashboard-empty-card">
            <span className="empty-card-icon">◷</span>
            <h3>Stock alerts</h3>
            <p>Important inventory alerts will appear here.</p>
          </article>
        </section>
      </section>
    </main>
  );
};

export default DashboardPage;
