import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import useAuthStore from "../../stores/authStore";

import {
  getBusiness,
  saveBusinessInformation,
} from "../../services/businessService";

import "../../styles/onboarding.css";

const initialForm = {
  name: "",
  phone: "",
  alternativePhone: "",
  website: "",
  description: "",
  logo: "",
};

const OnboardingPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const user = useAuthStore((state) => state.user);

  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;

    const loadBusiness = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getBusiness(id);
        const business = response?.data?.business;

        if (!business) {
          throw new Error("Business information could not be found.");
        }

        if (!active) return;

        setForm({
          name: business.name || "",
          phone: business.phone || "",
          alternativePhone: business.alternativePhone || "",
          website: business.website || "",
          description: business.description || "",
          logo: business.logo || "",
        });
      } catch (err) {
        if (active) {
          setError(
            err?.response?.data?.message ||
              err.message ||
              "Unable to load business information.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadBusiness();

    return () => {
      active = false;
    };
  }, [id]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!form.name.trim()) {
      setError("Please enter your business name.");
      return;
    }

    try {
      setSaving(true);

      await saveBusinessInformation(id, {
        name: form.name.trim(),
        phone: form.phone.trim(),
        alternativePhone: form.alternativePhone.trim(),
        website: form.website.trim(),
        description: form.description.trim(),
        logo: form.logo.trim(),
      });

      setSuccess("Your business information has been saved successfully.");
    } catch (err) {
      const validationErrors = err?.response?.data?.errors;

      setError(
        validationErrors?.[0]?.message ||
          err?.response?.data?.message ||
          "Unable to save business information. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  const accountEmail = user?.email || "";

  if (loading) {
    return (
      <div className="onboarding-loading">
        <div className="loading-spinner" />
        <p>Loading your business information...</p>
      </div>
    );
  }

  return (
    <main className="onboarding-page">
      <header className="onboarding-header">
        <Link to="/dashboard" className="onboarding-brand">
          <span className="brand-mark">S</span>
          <span>Smart Stock</span>
        </Link>

        <Link to="/dashboard" className="onboarding-exit">
          Save and exit
        </Link>
      </header>

      <div className="onboarding-container">
        <div className="onboarding-progress">
          <div className="onboarding-progress-heading">
            <span>BUSINESS SETUP</span>
            <span>STEP 1 OF 6</span>
          </div>

          <div className="onboarding-progress-track">
            <div className="onboarding-progress-fill" />
          </div>

          <div className="onboarding-steps">
            <span className="active">Business information</span>
            <span>Category</span>
            <span>Headquarters</span>
            <span>Settings</span>
            <span>Staff</span>
            <span>Review</span>
          </div>
        </div>

        <section className="onboarding-card">
          <div className="onboarding-card-heading">
            <span className="onboarding-eyebrow">
              LET'S GET TO KNOW YOUR BUSINESS
            </span>

            <h1>Business information</h1>

            <p>
              Tell us a little about your business. You can update these details
              later in your settings.
            </p>
          </div>

          {error && (
            <div className="onboarding-alert error" role="alert">
              {error}
            </div>
          )}

          {success && (
            <div className="onboarding-alert success" role="status">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="onboarding-field">
              <label htmlFor="business-name">
                Business name <span>*</span>
              </label>

              <input
                id="business-name"
                name="name"
                type="text"
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. CIEOS Technologies"
                maxLength={150}
                required
              />
            </div>

            <div className="onboarding-field">
              <label htmlFor="account-email">Your registered email</label>

              <input
                id="account-email"
                type="email"
                value={accountEmail}
                readOnly
                disabled
              />

              <small>
                This is the email associated with your Smart Stock account. You
                don't need to enter it again.
              </small>
            </div>

            <div className="onboarding-form-grid">
              <div className="onboarding-field">
                <label htmlFor="business-phone">Business phone number</label>

                <input
                  id="business-phone"
                  name="phone"
                  type="tel"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="+234 800 000 0000"
                  maxLength={30}
                />

                <small>Optional</small>
              </div>

              <div className="onboarding-field">
                <label htmlFor="alternative-phone">
                  Alternative phone number
                </label>

                <input
                  id="alternative-phone"
                  name="alternativePhone"
                  type="tel"
                  value={form.alternativePhone}
                  onChange={handleChange}
                  placeholder="+234 800 000 0000"
                  maxLength={30}
                />

                <small>Optional</small>
              </div>
            </div>

            <div className="onboarding-field">
              <label htmlFor="business-website">Business website</label>

              <input
                id="business-website"
                name="website"
                type="url"
                value={form.website}
                onChange={handleChange}
                placeholder="https://example.com"
              />

              <small>Optional</small>
            </div>

            <div className="onboarding-field">
              <label htmlFor="business-description">About your business</label>

              <textarea
                id="business-description"
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Briefly describe what your business does..."
                rows={4}
                maxLength={1000}
              />

              <small>Optional. Maximum 1,000 characters.</small>
            </div>

            <div className="onboarding-field">
              <label htmlFor="business-logo">Business logo URL</label>

              <input
                id="business-logo"
                name="logo"
                type="url"
                value={form.logo}
                onChange={handleChange}
                placeholder="https://example.com/logo.png"
              />

              <small>
                Optional. We will add direct image upload support separately.
              </small>
            </div>

            <div className="onboarding-form-footer">
              <button
                type="button"
                className="onboarding-back-button"
                onClick={() => navigate("/dashboard")}
              >
                Exit setup
              </button>

              <button
                type="submit"
                className="onboarding-submit-button"
                disabled={saving}
              >
                {saving ? "Saving..." : "Save and continue"}
                {!saving && <span aria-hidden="true">→</span>}
              </button>
            </div>
          </form>
        </section>

        <p className="onboarding-security-note">
          Your business information is securely saved to your account.
        </p>
      </div>
    </main>
  );
};

export default OnboardingPage;
