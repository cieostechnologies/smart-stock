import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import useAuthStore from "../../stores/authStore";

import {
  getBusiness,
  getBusinessCategories,
  completeBusinessOnboarding,
} from "../../services/businessService";

import logo from "../../assets/logo.png";
import "../../styles/onboarding.css";

const initialForm = {
  information: {
    name: "",
    phone: "",
    alternativePhone: "",
    website: "",
    description: "",
    logo: "",
  },

  category: {
    categoryId: "",
  },

  headquarters: {
    address: "",
    city: "",
    state: "",
    country: "Nigeria",
    postalCode: "",
  },

  settings: {
    currency: "NGN",
    timezone: "Africa/Lagos",
    lowStockNotifications: true,
    enableStockTracking: true,
    allowNegativeStock: false,
  },

  staff: [],
};

const steps = [
  {
    title: "Business information",
    subtitle: "Tell us about your business.",
    eyebrow: "THE BASICS",
    icon: "▤",
  },
  {
    title: "Business category",
    subtitle: "Choose the category that best describes your business.",
    eyebrow: "YOUR INDUSTRY",
    icon: "▦",
  },
  {
    title: "Headquarters",
    subtitle: "Where is your business located?",
    eyebrow: "BUSINESS LOCATION",
    icon: "⌖",
  },
  {
    title: "Business settings",
    subtitle: "Configure how Smart Stock works for your business.",
    eyebrow: "PREFERENCES",
    icon: "⚙",
  },
  {
    title: "Staff",
    subtitle: "Add the people who will work with your business.",
    eyebrow: "YOUR TEAM",
    icon: "♙",
  },
  {
    title: "Review",
    subtitle: "Check your information before completing setup.",
    eyebrow: "FINAL REVIEW",
    icon: "✓",
  },
];

const getBusinessFromResponse = (response) =>
  response?.data?.business ||
  response?.data?.data?.business ||
  response?.business ||
  response?.data ||
  null;

const getCategoriesFromResponse = (response) => {
  const possibleCategories =
    response?.data?.categories ||
    response?.data?.data?.categories ||
    response?.categories ||
    response?.data?.data ||
    response?.data;

  return Array.isArray(possibleCategories) ? possibleCategories : [];
};

const getErrorMessage = (err, fallback) => {
  const validationError = err?.response?.data?.errors?.[0]?.message;

  return (
    validationError || err?.response?.data?.message || err?.message || fallback
  );
};

const getCategoryName = (category) =>
  category?.name || category?.title || "Unnamed category";

const getCategoryId = (category) => category?._id || category?.id || "";

const OnboardingPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const user = useAuthStore((state) => state.user);

  const [form, setForm] = useState(initialForm);
  const [activeStep, setActiveStep] = useState(0);

  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [categoriesLoading, setCategoriesLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [logoError, setLogoError] = useState(false);

  const nameRef = useRef(null);
  const categoryRef = useRef(null);
  const addressRef = useRef(null);

  const accountEmail = user?.email || "";

  const progress = ((activeStep + 1) / steps.length) * 100;

  const descriptionLength = form.information.description.length;

  const selectedCategory = useMemo(
    () =>
      categories.find(
        (category) =>
          String(getCategoryId(category)) === String(form.category.categoryId),
      ),
    [categories, form.category.categoryId],
  );

  // Load the existing draft business.
  useEffect(() => {
    let active = true;

    const loadBusiness = async () => {
      if (!id) {
        setError("A business ID was not provided. Please restart setup.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const response = await getBusiness(id);
        const business = getBusinessFromResponse(response);

        if (!business) {
          throw new Error("Business information could not be found.");
        }

        if (!active) return;

        // If onboarding is already completed, don't submit it again.
        if (business.onboardingStatus === "completed") {
          navigate("/dashboard", { replace: true });
          return;
        }

        setForm({
          information: {
            name: business.name || "",
            phone: business.phone || "",
            alternativePhone: business.alternativePhone || "",
            website: business.website || "",
            description: business.description || "",
            logo: business.logo || "",
          },

          category: {
            categoryId:
              business.category?._id ||
              business.category?.id ||
              business.category ||
              "",
          },

          headquarters: {
            address: business.headquarters?.address || "",
            city: business.headquarters?.city || "",
            state: business.headquarters?.state || "",
            country: business.headquarters?.country || "Nigeria",
            postalCode: business.headquarters?.postalCode || "",
          },

          settings: {
            currency: business.settings?.currency || "NGN",
            timezone: business.settings?.timezone || "Africa/Lagos",
            lowStockNotifications:
              business.settings?.lowStockNotifications ?? true,
            enableStockTracking: business.settings?.enableStockTracking ?? true,
            allowNegativeStock: business.settings?.allowNegativeStock ?? false,
          },

          staff: Array.isArray(business.staff)
            ? business.staff.map((member) => ({
                fullName: member.fullName || "",
                email: member.email || "",
                role: member.role || "staff",
                phone: member.phone || "",
              }))
            : [],
        });

        // Resume at the first step. All existing saved data is populated.
      } catch (err) {
        if (active) {
          setError(
            getErrorMessage(err, "Unable to load your business information."),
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
  }, [id, navigate]);

  // Load available business categories.
  useEffect(() => {
    let active = true;

    const loadCategories = async () => {
      try {
        setCategoriesLoading(true);

        const response = await getBusinessCategories();
        const result = getCategoriesFromResponse(response);

        if (active) {
          setCategories(result);
        }
      } catch (err) {
        if (active) {
          setError(getErrorMessage(err, "Unable to load business categories."));
        }
      } finally {
        if (active) {
          setCategoriesLoading(false);
        }
      }
    };

    loadCategories();

    return () => {
      active = false;
    };
  }, []);

  const updateInformation = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      information: {
        ...current.information,
        [name]: value,
      },
    }));

    setError("");
    setSuccess("");

    if (name === "logo") {
      setLogoError(false);
    }
  };

  const updateHeadquarters = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      headquarters: {
        ...current.headquarters,
        [name]: value,
      },
    }));

    setError("");
  };

  const updateSetting = (event) => {
    const { name, type, checked, value } = event.target;

    setForm((current) => ({
      ...current,
      settings: {
        ...current.settings,
        [name]: type === "checkbox" ? checked : value,
      },
    }));

    setError("");
  };

  const updateStaff = (index, field, value) => {
    setForm((current) => ({
      ...current,
      staff: current.staff.map((member, memberIndex) =>
        memberIndex === index
          ? {
              ...member,
              [field]: value,
            }
          : member,
      ),
    }));

    setError("");
  };

  const addStaff = () => {
    setForm((current) => ({
      ...current,
      staff: [
        ...current.staff,
        {
          fullName: "",
          email: "",
          role: "staff",
          phone: "",
        },
      ],
    }));
  };

  const removeStaff = (index) => {
    setForm((current) => ({
      ...current,
      staff: current.staff.filter((_, memberIndex) => memberIndex !== index),
    }));
  };

  const validateWebsite = () => {
    if (!form.information.website.trim()) return true;

    try {
      const website = new URL(form.information.website.trim());

      return ["http:", "https:"].includes(website.protocol);
    } catch {
      return false;
    }
  };

  const validateLogo = () => {
    if (!form.information.logo.trim()) return true;

    try {
      const logoUrl = new URL(form.information.logo.trim());

      return ["http:", "https:"].includes(logoUrl.protocol);
    } catch {
      return false;
    }
  };

  const validatePhone = (value) => {
    if (!value.trim()) return true;

    return value.trim().length <= 30 && /^[+0-9()\-\s.]+$/.test(value.trim());
  };

  const validateStep = () => {
    const information = form.information;
    const headquarters = form.headquarters;

    if (activeStep === 0) {
      if (!information.name.trim()) {
        setError("Please enter your business name.");
        nameRef.current?.focus();
        return false;
      }

      if (information.name.trim().length > 150) {
        setError("Business name cannot exceed 150 characters.");
        nameRef.current?.focus();
        return false;
      }

      if (!validatePhone(information.phone)) {
        setError("Enter a valid business phone number.");
        return false;
      }

      if (!validatePhone(information.alternativePhone)) {
        setError("Enter a valid alternative phone number.");
        return false;
      }

      if (!validateWebsite()) {
        setError("Enter a valid website address, including https://.");
        return false;
      }

      if (!validateLogo()) {
        setError("Enter a valid logo image URL, including https://.");
        return false;
      }

      if (information.description.length > 1000) {
        setError("Description cannot exceed 1000 characters.");
        return false;
      }
    }

    if (activeStep === 1) {
      if (!form.category.categoryId) {
        setError("Please select a business category.");
        categoryRef.current?.focus();
        return false;
      }
    }

    if (activeStep === 2) {
      if (!headquarters.address.trim()) {
        setError("Please enter your business address.");
        addressRef.current?.focus();
        return false;
      }

      if (!headquarters.city.trim()) {
        setError("Please enter your business city.");
        return false;
      }

      if (!headquarters.state.trim()) {
        setError("Please enter your business state.");
        return false;
      }

      if (!headquarters.country.trim()) {
        setError("Please enter your business country.");
        return false;
      }
    }

    if (activeStep === 4) {
      for (let index = 0; index < form.staff.length; index += 1) {
        const member = form.staff[index];

        if (!member.fullName.trim()) {
          setError(`Enter the name of staff member ${index + 1}.`);
          return false;
        }

        if (!member.email.trim()) {
          setError(`Enter the email of staff member ${index + 1}.`);
          return false;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(member.email.trim())) {
          setError(`Enter a valid email for staff member ${index + 1}.`);
          return false;
        }

        if (!validatePhone(member.phone || "")) {
          setError(`Enter a valid phone number for staff member ${index + 1}.`);
          return false;
        }
      }
    }

    setError("");
    return true;
  };

  const handleNext = () => {
    if (!validateStep()) return;

    setError("");
    setSuccess("");

    setActiveStep((current) => Math.min(current + 1, steps.length - 1));

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleBack = () => {
    setError("");
    setSuccess("");

    setActiveStep((current) => Math.max(current - 1, 0));

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // This is the only onboarding submission request.
  const handleComplete = async (event) => {
    event.preventDefault();

    if (saving) return;

    if (!validateStep()) return;

    setError("");
    setSuccess("");

    const payload = {
      information: {
        name: form.information.name.trim(),
        phone: form.information.phone.trim(),
        alternativePhone: form.information.alternativePhone.trim(),
        website: form.information.website.trim(),
        description: form.information.description.trim(),
        logo: form.information.logo.trim(),
      },

      category: {
        categoryId: form.category.categoryId,
      },

      headquarters: {
        address: form.headquarters.address.trim(),
        city: form.headquarters.city.trim(),
        state: form.headquarters.state.trim(),
        country: form.headquarters.country.trim(),
        postalCode: form.headquarters.postalCode.trim(),
      },

      settings: {
        ...form.settings,
      },

      staff: form.staff.map((member) => ({
        fullName: member.fullName.trim(),
        email: member.email.trim().toLowerCase(),
        role: member.role.trim() || "staff",
        phone: member.phone.trim(),
      })),
    };

    try {
      setSaving(true);

      await completeBusinessOnboarding(id, payload);

      setSuccess("Your business setup has been completed successfully.");

      navigate("/dashboard", {
        replace: true,
        state: {
          onboardingCompleted: true,
        },
      });
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          "Unable to complete your business setup. Please try again.",
        ),
      );
    } finally {
      setSaving(false);
    }
  };

  const accountName = [user?.firstName, user?.lastName]
    .filter(Boolean)
    .join(" ");

  if (loading) {
    return (
      <main className="onboarding-loading-screen">
        <div className="onboarding-loading-content">
          <img
            src={logo}
            alt="Smart Stock"
            className="onboarding-loading-logo"
          />

          <span className="onboarding-spinner" />

          <p>Preparing your business setup...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="onboarding-page">
      <header className="onboarding-header">
        <Link
          to="/dashboard"
          className="onboarding-brand"
          aria-label="Smart Stock home"
        >
          <img src={logo} alt="Smart Stock" className="onboarding-brand-logo" />
        </Link>

        <div className="onboarding-header-right">
          <span className="onboarding-save-label">
            <span className="onboarding-save-dot" />
            Complete the steps to save your setup
          </span>

          <button
            type="button"
            className="onboarding-exit"
            onClick={() => navigate("/dashboard")}
            disabled={saving}
          >
            Exit setup <span aria-hidden="true">↗</span>
          </button>
        </div>
      </header>

      <div className="onboarding-container">
        <section className="onboarding-intro">
          <div className="onboarding-welcome-tag">
            <span className="onboarding-tag-icon">✦</span>
            BUSINESS SETUP
          </div>

          <h1>
            Let's set up your
            <span> business.</span>
          </h1>

          <p>
            A few details will help Smart Stock organize your inventory around
            the way your business works.
          </p>
        </section>

        <section className="onboarding-progress" aria-label="Setup progress">
          <div className="onboarding-progress-heading">
            <div>
              <span className="onboarding-progress-kicker">
                YOUR SETUP JOURNEY
              </span>

              <strong>
                Step {activeStep + 1} <span>of 6</span>
              </strong>
            </div>

            <span className="onboarding-progress-percent">
              {Math.round(progress)}% complete
            </span>
          </div>

          <div
            className="onboarding-progress-track"
            role="progressbar"
            aria-valuenow={activeStep + 1}
            aria-valuemin={0}
            aria-valuemax={6}
            aria-label="Onboarding progress"
          >
            <div
              className="onboarding-progress-fill"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="onboarding-steps">
            {steps.map((step, index) => (
              <button
                type="button"
                className={`onboarding-step ${
                  index === activeStep ? "active" : ""
                } ${index < activeStep ? "completed" : ""}`}
                key={step.title}
                onClick={() => {
                  if (index < activeStep) {
                    setActiveStep(index);
                    setError("");
                  }
                }}
                disabled={index > activeStep || saving}
                aria-current={index === activeStep ? "step" : undefined}
                title={
                  index < activeStep ? `Return to ${step.title}` : step.title
                }
              >
                <span className="onboarding-step-number">
                  {index < activeStep ? "✓" : index + 1}
                </span>

                <span className="onboarding-step-name">{step.title}</span>
              </button>
            ))}
          </div>
        </section>

        <div className="onboarding-layout">
          <section className="onboarding-card">
            <div className="onboarding-card-heading">
              <div className="onboarding-section-icon">
                <span>{steps[activeStep].icon}</span>
              </div>

              <div>
                <span className="onboarding-eyebrow">
                  STEP {String(activeStep + 1).padStart(2, "0")} ·{" "}
                  {steps[activeStep].eyebrow}
                </span>

                <h2>{steps[activeStep].title}</h2>

                <p>{steps[activeStep].subtitle}</p>
              </div>
            </div>

            {error && (
              <div
                className="onboarding-alert onboarding-alert-error"
                role="alert"
              >
                <span className="onboarding-alert-icon">!</span>
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div
                className="onboarding-alert onboarding-alert-success"
                role="status"
              >
                <span className="onboarding-alert-icon">✓</span>
                <span>{success}</span>
              </div>
            )}

            <form
              onSubmit={
                activeStep === steps.length - 1
                  ? handleComplete
                  : (event) => {
                      event.preventDefault();
                      handleNext();
                    }
              }
              noValidate
            >
              {/* STEP 1: BUSINESS INFORMATION */}

              {activeStep === 0 && (
                <div className="onboarding-form-section">
                  <div className="onboarding-form-section-heading">
                    <h3>Company details</h3>
                    <span>Required information is marked with *</span>
                  </div>

                  <div className="onboarding-field">
                    <label htmlFor="business-name">
                      Business name <span className="required-mark">*</span>
                    </label>

                    <input
                      ref={nameRef}
                      id="business-name"
                      name="name"
                      type="text"
                      value={form.information.name}
                      onChange={updateInformation}
                      placeholder="e.g. CIEOS Technologies"
                      maxLength={150}
                      autoComplete="organization"
                      required
                    />

                    <small>The name your team and customers recognize.</small>
                  </div>

                  <div className="onboarding-field">
                    <label htmlFor="account-email">Account email</label>

                    <div className="onboarding-input-with-icon">
                      <span className="onboarding-input-icon">✉</span>

                      <input
                        id="account-email"
                        type="email"
                        value={accountEmail}
                        readOnly
                        disabled
                      />

                      <span className="onboarding-verified">Verified</span>
                    </div>

                    <small>Your registered Smart Stock account email.</small>
                  </div>

                  {accountName && (
                    <div className="onboarding-field">
                      <label>Account holder</label>
                      <input value={accountName} readOnly disabled />
                    </div>
                  )}

                  <div className="onboarding-form-grid">
                    <div className="onboarding-field">
                      <label htmlFor="business-phone">Business phone</label>

                      <input
                        id="business-phone"
                        name="phone"
                        type="tel"
                        value={form.information.phone}
                        onChange={updateInformation}
                        placeholder="+234 800 000 0000"
                        maxLength={30}
                        autoComplete="tel"
                      />

                      <small>Primary contact number.</small>
                    </div>

                    <div className="onboarding-field">
                      <label htmlFor="alternative-phone">
                        Alternative phone
                      </label>

                      <input
                        id="alternative-phone"
                        name="alternativePhone"
                        type="tel"
                        value={form.information.alternativePhone}
                        onChange={updateInformation}
                        placeholder="+234 800 000 0000"
                        maxLength={30}
                      />

                      <small>Another way to reach your business.</small>
                    </div>
                  </div>

                  <div className="onboarding-field">
                    <div className="onboarding-label-row">
                      <label htmlFor="business-website">Business website</label>
                      <span className="onboarding-optional">OPTIONAL</span>
                    </div>

                    <input
                      id="business-website"
                      name="website"
                      type="url"
                      value={form.information.website}
                      onChange={updateInformation}
                      placeholder="https://yourbusiness.com"
                      autoComplete="url"
                    />

                    <small>Add your website if your business has one.</small>
                  </div>

                  <div className="onboarding-field">
                    <div className="onboarding-label-row">
                      <label htmlFor="business-description">
                        About your business
                      </label>

                      <span className="onboarding-optional">OPTIONAL</span>
                    </div>

                    <textarea
                      id="business-description"
                      name="description"
                      value={form.information.description}
                      onChange={updateInformation}
                      placeholder="Tell us what your business does, what you sell, or the services you provide..."
                      rows={5}
                      maxLength={1000}
                    />

                    <div className="onboarding-textarea-footer">
                      <small>A short introduction to your business.</small>

                      <span>{descriptionLength}/1000</span>
                    </div>
                  </div>

                  <div className="onboarding-form-section onboarding-logo-section">
                    <div className="onboarding-form-section-heading">
                      <h3>Business identity</h3>
                      <span>Optional</span>
                    </div>

                    <div className="onboarding-logo-row">
                      <div className="onboarding-logo-preview">
                        {form.information.logo.trim() && !logoError ? (
                          <img
                            src={form.information.logo.trim()}
                            alt="Business logo preview"
                            onError={() => setLogoError(true)}
                          />
                        ) : (
                          <span className="onboarding-logo-placeholder">
                            {logoError ? "!" : "▧"}
                          </span>
                        )}
                      </div>

                      <div className="onboarding-logo-copy">
                        <strong>Business logo</strong>

                        <p>
                          Add a public image URL to display your business logo
                          in your workspace.
                        </p>

                        {logoError && (
                          <span className="onboarding-logo-error">
                            This image could not be loaded. Check the image URL.
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="onboarding-field">
                      <label htmlFor="business-logo">Logo image URL</label>

                      <input
                        id="business-logo"
                        name="logo"
                        type="url"
                        value={form.information.logo}
                        onChange={updateInformation}
                        placeholder="https://example.com/logo.png"
                      />

                      <small>
                        Use a publicly accessible PNG, JPG, or WebP image.
                      </small>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2: CATEGORY */}

              {activeStep === 1 && (
                <div className="onboarding-form-section">
                  <div className="onboarding-form-section-heading">
                    <h3>Select your industry</h3>
                    <span>Choose one category</span>
                  </div>

                  {categoriesLoading ? (
                    <div className="onboarding-empty-state">
                      <span className="onboarding-spinner" />
                      <p>Loading business categories...</p>
                    </div>
                  ) : categories.length === 0 ? (
                    <div
                      className="onboarding-alert onboarding-alert-error"
                      role="alert"
                    >
                      No business categories are currently available. Please try
                      again later.
                    </div>
                  ) : (
                    <div className="onboarding-category-grid" ref={categoryRef}>
                      {categories.map((category) => {
                        const categoryId = getCategoryId(category);
                        const isSelected =
                          String(form.category.categoryId) ===
                          String(categoryId);

                        return (
                          <button
                            type="button"
                            key={categoryId}
                            className={`onboarding-category-card ${
                              isSelected ? "selected" : ""
                            }`}
                            onClick={() => {
                              setForm((current) => ({
                                ...current,
                                category: {
                                  categoryId,
                                },
                              }));
                              setError("");
                            }}
                            aria-pressed={isSelected}
                          >
                            <span className="onboarding-category-icon">
                              {category.icon || "▦"}
                            </span>

                            <strong>{getCategoryName(category)}</strong>

                            <small>
                              {category.description ||
                                "Select this category for your business."}
                            </small>

                            <span className="onboarding-category-check">
                              {isSelected ? "✓" : ""}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {selectedCategory && (
                    <div className="onboarding-selected-category">
                      <span>✓</span>
                      Selected category:{" "}
                      <strong>{getCategoryName(selectedCategory)}</strong>
                    </div>
                  )}
                </div>
              )}

              {/* STEP 3: HEADQUARTERS */}

              {activeStep === 2 && (
                <div className="onboarding-form-section">
                  <div className="onboarding-form-section-heading">
                    <h3>Business address</h3>
                    <span>Required information is marked with *</span>
                  </div>

                  <div className="onboarding-field">
                    <label htmlFor="headquarters-address">
                      Street address <span className="required-mark">*</span>
                    </label>

                    <input
                      ref={addressRef}
                      id="headquarters-address"
                      name="address"
                      value={form.headquarters.address}
                      onChange={updateHeadquarters}
                      placeholder="Enter your business street address"
                      maxLength={250}
                      required
                    />

                    <small>Your main business or headquarters address.</small>
                  </div>

                  <div className="onboarding-form-grid">
                    <div className="onboarding-field">
                      <label htmlFor="headquarters-city">
                        City <span className="required-mark">*</span>
                      </label>

                      <input
                        id="headquarters-city"
                        name="city"
                        value={form.headquarters.city}
                        onChange={updateHeadquarters}
                        placeholder="e.g. Ikeja"
                        required
                      />
                    </div>

                    <div className="onboarding-field">
                      <label htmlFor="headquarters-state">
                        State <span className="required-mark">*</span>
                      </label>

                      <input
                        id="headquarters-state"
                        name="state"
                        value={form.headquarters.state}
                        onChange={updateHeadquarters}
                        placeholder="e.g. Lagos"
                        required
                      />
                    </div>
                  </div>

                  <div className="onboarding-form-grid">
                    <div className="onboarding-field">
                      <label htmlFor="headquarters-country">
                        Country <span className="required-mark">*</span>
                      </label>

                      <input
                        id="headquarters-country"
                        name="country"
                        value={form.headquarters.country}
                        onChange={updateHeadquarters}
                        placeholder="e.g. Nigeria"
                        required
                      />
                    </div>

                    <div className="onboarding-field">
                      <div className="onboarding-label-row">
                        <label htmlFor="headquarters-postal">Postal code</label>

                        <span className="onboarding-optional">OPTIONAL</span>
                      </div>

                      <input
                        id="headquarters-postal"
                        name="postalCode"
                        value={form.headquarters.postalCode}
                        onChange={updateHeadquarters}
                        placeholder="Postal or ZIP code"
                        maxLength={20}
                      />
                    </div>
                  </div>

                  <div className="onboarding-info-note">
                    <span>ⓘ</span>
                    <p>
                      You can add additional business branches and locations
                      after completing your setup.
                    </p>
                  </div>
                </div>
              )}

              {/* STEP 4: SETTINGS */}

              {activeStep === 3 && (
                <div className="onboarding-form-section">
                  <div className="onboarding-form-section-heading">
                    <h3>Regional preferences</h3>
                    <span>Configure your workspace</span>
                  </div>

                  <div className="onboarding-field">
                    <label htmlFor="business-currency">Business currency</label>

                    <select
                      id="business-currency"
                      name="currency"
                      value={form.settings.currency}
                      onChange={updateSetting}
                    >
                      <option value="NGN">Nigerian Naira (NGN ₦)</option>
                      <option value="USD">US Dollar (USD $)</option>
                      <option value="GBP">British Pound (GBP £)</option>
                      <option value="EUR">Euro (EUR €)</option>
                      <option value="GHS">Ghanaian Cedi (GHS ₵)</option>
                    </select>

                    <small>
                      Used when displaying prices and inventory values.
                    </small>
                  </div>

                  <div className="onboarding-field">
                    <label htmlFor="business-timezone">Business timezone</label>

                    <select
                      id="business-timezone"
                      name="timezone"
                      value={form.settings.timezone}
                      onChange={updateSetting}
                    >
                      <option value="Africa/Lagos">
                        West Africa Time (Africa/Lagos)
                      </option>
                      <option value="Africa/Accra">
                        Ghana Time (Africa/Accra)
                      </option>
                      <option value="Europe/London">
                        London Time (Europe/London)
                      </option>
                      <option value="America/New_York">
                        Eastern Time (America/New_York)
                      </option>
                      <option value="UTC">
                        Coordinated Universal Time (UTC)
                      </option>
                    </select>
                  </div>

                  <div className="onboarding-form-section-heading">
                    <h3>Inventory preferences</h3>
                    <span>Customize your workflow</span>
                  </div>

                  <div className="onboarding-setting-list">
                    <label className="onboarding-setting-item">
                      <span className="onboarding-setting-copy">
                        <strong>Enable stock tracking</strong>
                        <small>
                          Track product quantities and inventory movements.
                        </small>
                      </span>

                      <input
                        type="checkbox"
                        name="enableStockTracking"
                        checked={form.settings.enableStockTracking}
                        onChange={updateSetting}
                      />

                      <span className="onboarding-toggle" />
                    </label>

                    <label className="onboarding-setting-item">
                      <span className="onboarding-setting-copy">
                        <strong>Low-stock notifications</strong>
                        <small>
                          Get notified when products reach low stock levels.
                        </small>
                      </span>

                      <input
                        type="checkbox"
                        name="lowStockNotifications"
                        checked={form.settings.lowStockNotifications}
                        onChange={updateSetting}
                      />

                      <span className="onboarding-toggle" />
                    </label>

                    <label className="onboarding-setting-item">
                      <span className="onboarding-setting-copy">
                        <strong>Allow negative stock</strong>
                        <small>
                          Allow sales to be recorded when available stock
                          reaches zero.
                        </small>
                      </span>

                      <input
                        type="checkbox"
                        name="allowNegativeStock"
                        checked={form.settings.allowNegativeStock}
                        onChange={updateSetting}
                      />

                      <span className="onboarding-toggle" />
                    </label>
                  </div>
                </div>
              )}

              {/* STEP 5: STAFF */}

              {activeStep === 4 && (
                <div className="onboarding-form-section">
                  <div className="onboarding-form-section-heading">
                    <h3>Your team</h3>

                    <span>
                      {form.staff.length} staff member
                      {form.staff.length === 1 ? "" : "s"}
                    </span>
                  </div>

                  <div className="onboarding-info-note">
                    <span>ⓘ</span>
                    <p>
                      Adding staff here records their details for onboarding.
                      Invitations and account creation can be completed
                      separately.
                    </p>
                  </div>

                  {form.staff.length === 0 && (
                    <div className="onboarding-empty-state">
                      <span className="onboarding-empty-icon">♙</span>

                      <strong>No staff members added yet</strong>

                      <p>
                        You can add your team now or skip this step and add them
                        later.
                      </p>
                    </div>
                  )}

                  {form.staff.map((member, index) => (
                    <div className="onboarding-staff-card" key={index}>
                      <div className="onboarding-staff-heading">
                        <strong>Staff member {index + 1}</strong>

                        <button
                          type="button"
                          className="onboarding-remove-staff"
                          onClick={() => removeStaff(index)}
                          disabled={saving}
                        >
                          Remove
                        </button>
                      </div>

                      <div className="onboarding-field">
                        <label htmlFor={`staff-name-${index}`}>
                          Full name <span className="required-mark">*</span>
                        </label>

                        <input
                          id={`staff-name-${index}`}
                          value={member.fullName}
                          onChange={(event) =>
                            updateStaff(index, "fullName", event.target.value)
                          }
                          placeholder="Enter full name"
                          maxLength={150}
                        />
                      </div>

                      <div className="onboarding-field">
                        <label htmlFor={`staff-email-${index}`}>
                          Email address <span className="required-mark">*</span>
                        </label>

                        <input
                          id={`staff-email-${index}`}
                          type="email"
                          value={member.email}
                          onChange={(event) =>
                            updateStaff(index, "email", event.target.value)
                          }
                          placeholder="staff@example.com"
                        />
                      </div>

                      <div className="onboarding-form-grid">
                        <div className="onboarding-field">
                          <label htmlFor={`staff-role-${index}`}>Role</label>

                          <select
                            id={`staff-role-${index}`}
                            value={member.role}
                            onChange={(event) =>
                              updateStaff(index, "role", event.target.value)
                            }
                          >
                            <option value="staff">Staff</option>
                            <option value="manager">Manager</option>
                            <option value="supervisor">Supervisor</option>
                          </select>
                        </div>

                        <div className="onboarding-field">
                          <label htmlFor={`staff-phone-${index}`}>Phone</label>

                          <input
                            id={`staff-phone-${index}`}
                            type="tel"
                            value={member.phone}
                            onChange={(event) =>
                              updateStaff(index, "phone", event.target.value)
                            }
                            placeholder="+234 800 000 0000"
                          />
                        </div>
                      </div>
                    </div>
                  ))}

                  <button
                    type="button"
                    className="onboarding-add-staff"
                    onClick={addStaff}
                    disabled={saving}
                  >
                    <span>+</span>
                    Add another staff member
                  </button>
                </div>
              )}

              {/* STEP 6: REVIEW */}

              {activeStep === 5 && (
                <div className="onboarding-form-section">
                  <div className="onboarding-review-intro">
                    <span className="onboarding-review-check">✓</span>

                    <div>
                      <strong>You're almost there!</strong>
                      <p>
                        Review your information before completing your business
                        setup.
                      </p>
                    </div>
                  </div>

                  <div className="onboarding-review-section">
                    <div className="onboarding-review-heading">
                      <h3>Business information</h3>

                      <button type="button" onClick={() => setActiveStep(0)}>
                        Edit
                      </button>
                    </div>

                    <div className="onboarding-review-item">
                      <small>Business name</small>
                      <strong>{form.information.name || "Not provided"}</strong>
                    </div>

                    <div className="onboarding-review-item">
                      <small>Business phone</small>
                      <strong>
                        {form.information.phone || "Not provided"}
                      </strong>
                    </div>

                    <div className="onboarding-review-item">
                      <small>Alternative phone</small>
                      <strong>
                        {form.information.alternativePhone || "Not provided"}
                      </strong>
                    </div>

                    <div className="onboarding-review-item">
                      <small>Website</small>
                      <strong>
                        {form.information.website || "Not provided"}
                      </strong>
                    </div>

                    <div className="onboarding-review-item">
                      <small>Description</small>
                      <strong>
                        {form.information.description || "Not provided"}
                      </strong>
                    </div>
                  </div>

                  <div className="onboarding-review-section">
                    <div className="onboarding-review-heading">
                      <h3>Business category</h3>

                      <button type="button" onClick={() => setActiveStep(1)}>
                        Edit
                      </button>
                    </div>

                    <div className="onboarding-review-item">
                      <small>Selected category</small>

                      <strong>
                        {selectedCategory
                          ? getCategoryName(selectedCategory)
                          : "Not selected"}
                      </strong>
                    </div>
                  </div>

                  <div className="onboarding-review-section">
                    <div className="onboarding-review-heading">
                      <h3>Headquarters</h3>

                      <button type="button" onClick={() => setActiveStep(2)}>
                        Edit
                      </button>
                    </div>

                    <div className="onboarding-review-item">
                      <small>Address</small>

                      <strong>
                        {form.headquarters.address || "Not provided"}
                      </strong>
                    </div>

                    <div className="onboarding-review-item">
                      <small>Location</small>

                      <strong>
                        {[
                          form.headquarters.city,
                          form.headquarters.state,
                          form.headquarters.country,
                        ]
                          .filter(Boolean)
                          .join(", ") || "Not provided"}
                      </strong>
                    </div>
                  </div>

                  <div className="onboarding-review-section">
                    <div className="onboarding-review-heading">
                      <h3>Business settings</h3>

                      <button type="button" onClick={() => setActiveStep(3)}>
                        Edit
                      </button>
                    </div>

                    <div className="onboarding-review-item">
                      <small>Currency</small>
                      <strong>{form.settings.currency}</strong>
                    </div>

                    <div className="onboarding-review-item">
                      <small>Timezone</small>
                      <strong>{form.settings.timezone}</strong>
                    </div>

                    <div className="onboarding-review-item">
                      <small>Stock tracking</small>
                      <strong>
                        {form.settings.enableStockTracking
                          ? "Enabled"
                          : "Disabled"}
                      </strong>
                    </div>

                    <div className="onboarding-review-item">
                      <small>Low-stock notifications</small>
                      <strong>
                        {form.settings.lowStockNotifications
                          ? "Enabled"
                          : "Disabled"}
                      </strong>
                    </div>
                  </div>

                  <div className="onboarding-review-section">
                    <div className="onboarding-review-heading">
                      <h3>Staff</h3>

                      <button type="button" onClick={() => setActiveStep(4)}>
                        Edit
                      </button>
                    </div>

                    {form.staff.length === 0 ? (
                      <div className="onboarding-review-item">
                        <small>Team members</small>
                        <strong>No staff members added</strong>
                      </div>
                    ) : (
                      form.staff.map((member, index) => (
                        <div
                          className="onboarding-review-item"
                          key={`${member.email}-${index}`}
                        >
                          <small>{member.role || "Staff"}</small>

                          <strong>{member.fullName}</strong>

                          <span>{member.email}</span>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="onboarding-info-note">
                    <span>🔒</span>

                    <p>
                      By completing setup, your business information will be
                      submitted and associated with your Smart Stock account.
                    </p>
                  </div>
                </div>
              )}

              {/* NAVIGATION */}

              <div className="onboarding-form-footer">
                {activeStep === 0 ? (
                  <button
                    type="button"
                    className="onboarding-back-button"
                    onClick={() => navigate("/dashboard")}
                    disabled={saving}
                  >
                    Exit setup
                  </button>
                ) : (
                  <button
                    type="button"
                    className="onboarding-back-button"
                    onClick={handleBack}
                    disabled={saving}
                  >
                    <span aria-hidden="true">←</span>
                    Back
                  </button>
                )}

                <button
                  type="submit"
                  className="onboarding-submit-button"
                  disabled={saving || (activeStep === 1 && categoriesLoading)}
                >
                  {saving ? (
                    <>
                      <span className="onboarding-button-spinner" />
                      Completing setup...
                    </>
                  ) : activeStep === 5 ? (
                    <>
                      Complete setup
                      <span aria-hidden="true">✓</span>
                    </>
                  ) : (
                    <>
                      Continue
                      <span aria-hidden="true">→</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </section>

          {/* RIGHT SIDE PANEL */}

          <aside className="onboarding-side-panel">
            <div className="onboarding-side-visual">
              <div className="onboarding-visual-glow" />

              <div className="onboarding-visual-card">
                <div className="onboarding-visual-top">
                  <span className="onboarding-visual-dot" />
                  <span className="onboarding-visual-dot" />
                  <span className="onboarding-visual-dot" />

                  <span className="onboarding-visual-label">SMART STOCK</span>
                </div>

                <div className="onboarding-visual-title">
                  <span>Inventory overview</span>

                  <span className="onboarding-visual-status">● LIVE</span>
                </div>

                <div className="onboarding-visual-metric">
                  <div>
                    <small>Stock management</small>
                    <strong>Made simpler.</strong>
                  </div>

                  <span className="onboarding-visual-chart">↗</span>
                </div>

                <div className="onboarding-visual-bars">
                  <span />
                  <span />
                  <span />
                  <span />
                  <span />
                  <span />
                  <span />
                </div>

                <div className="onboarding-visual-bottom">
                  <span>Products</span>
                  <span>Stock levels</span>
                  <span>Reports</span>
                </div>
              </div>
            </div>

            <div className="onboarding-side-copy">
              <span className="onboarding-side-eyebrow">
                BUILT FOR YOUR BUSINESS
              </span>

              <h3>Know your stock. Own your growth.</h3>

              <p>
                Smart Stock gives you a clearer view of your products, stock
                levels, and business operations.
              </p>
            </div>

            <div className="onboarding-benefits">
              <div>
                <span className="onboarding-benefit-check">✓</span>
                <span>Organize your products</span>
              </div>

              <div>
                <span className="onboarding-benefit-check">✓</span>
                <span>Keep track of stock levels</span>
              </div>

              <div>
                <span className="onboarding-benefit-check">✓</span>
                <span>Make informed business decisions</span>
              </div>
            </div>

            <div className="onboarding-security">
              <span>◇</span>

              <p>
                Your business information is securely associated with your
                account.
              </p>
            </div>
          </aside>
        </div>

        <footer className="onboarding-footer">
          <span>© {new Date().getFullYear()} Smart Stock</span>

          <span>
            Step {activeStep + 1} of {steps.length}
          </span>
        </footer>
      </div>
    </main>
  );
};

export default OnboardingPage;
