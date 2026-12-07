import { Link } from "react-router-dom";
import logo from "../../assets/logo.png";
import "../../styles/auth.css";

const features = [
  {
    icon: "◫",
    title: "Real-time stock tracking",
    description:
      "Know exactly what is in stock across all your business locations.",
  },
  {
    icon: "✦",
    title: "AI demand predictions",
    description:
      "Use intelligent insights to anticipate demand and plan ahead.",
  },
  {
    icon: "◷",
    title: "Expiry & batch monitoring",
    description: "Track product batches and expiry dates to reduce waste.",
  },
  {
    icon: "↗",
    title: "Smart restocking alerts",
    description: "Get notified when products are running low.",
  },
  {
    icon: "▤",
    title: "Sales & profit analytics",
    description: "Understand your sales, costs and business performance.",
  },
  {
    icon: "⌘",
    title: "Multi-branch management",
    description: "Manage products and stock across all your branches.",
  },
];

const steps = [
  {
    number: "01",
    title: "Set up your business",
    description:
      "Create your account and add your products, branches and suppliers.",
  },
  {
    number: "02",
    title: "Manage your inventory",
    description:
      "Track stock, record sales and monitor purchases in one place.",
  },
  {
    number: "03",
    title: "Make smarter decisions",
    description: "Use reports and AI-powered insights to grow your business.",
  },
];

function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M5 12h14m-6-6 6 6-6 6"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="m5 12 4 4L19 6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function DashboardPreview() {
  return (
    <div className="home-dashboard">
      <div className="dashboard-topbar">
        <div className="dashboard-brand">
          <span className="dashboard-brand-dot" />
          Smart Stock
        </div>
        <span className="dashboard-demo-label">LIVE DASHBOARD PREVIEW</span>
      </div>

      <div className="dashboard-content">
        <div className="dashboard-welcome">
          <div>
            <span className="dashboard-eyebrow">OVERVIEW</span>
            <h3>Business overview</h3>
            <p>Here’s what’s happening with your inventory.</p>
          </div>
          <span className="dashboard-period">Last 7 days⌄</span>
        </div>

        <div className="dashboard-stats">
          <div className="dashboard-stat">
            <span>Total products</span>
            <strong>1,284</strong>
            <small>Across all categories</small>
          </div>
          <div className="dashboard-stat">
            <span>Inventory value</span>
            <strong>₦12.4M</strong>
            <small className="stat-positive">↗ 12.4% this month</small>
          </div>
          <div className="dashboard-stat">
            <span>Low stock items</span>
            <strong>14</strong>
            <small className="stat-warning">Needs attention</small>
          </div>
        </div>

        <div className="dashboard-lower">
          <div className="dashboard-chart">
            <div className="chart-heading">
              <div>
                <span>SALES PERFORMANCE</span>
                <strong>₦4,850,000</strong>
              </div>
              <small>+18.6%</small>
            </div>

            <svg viewBox="0 0 520 160" preserveAspectRatio="none">
              <defs>
                <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#16a36a" stopOpacity=".2" />
                  <stop offset="100%" stopColor="#16a36a" stopOpacity="0" />
                </linearGradient>
              </defs>
              {[35, 75, 115].map((y) => (
                <line
                  key={y}
                  x1="0"
                  y1={y}
                  x2="520"
                  y2={y}
                  stroke="#e9eee9"
                  strokeDasharray="4 5"
                />
              ))}
              <path
                d="M0 125 C35 115 45 95 85 105 S145 70 180 85 S235 105 270 65 S335 75 365 45 S430 60 465 28 S495 35 520 12 V160 H0 Z"
                fill="url(#salesFill)"
              />
              <path
                d="M0 125 C35 115 45 95 85 105 S145 70 180 85 S235 105 270 65 S335 75 365 45 S430 60 465 28 S495 35 520 12"
                fill="none"
                stroke="#16a36a"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
            <div className="chart-days">
              <span>Mon</span>
              <span>Tue</span>
              <span>Wed</span>
              <span>Thu</span>
              <span>Fri</span>
              <span>Sat</span>
              <span>Sun</span>
            </div>
          </div>

          <div className="dashboard-alerts">
            <span>STOCK ALERTS</span>
            <div className="alert-item">
              <i className="alert-dot warning-dot" />
              <div>
                <strong>14 products</strong>
                <small>Running low</small>
              </div>
            </div>
            <div className="alert-item">
              <i className="alert-dot danger-dot" />
              <div>
                <strong>3 products</strong>
                <small>Expiring soon</small>
              </div>
            </div>
            <div className="alert-item">
              <i className="alert-dot success-dot" />
              <div>
                <strong>Stock updated</strong>
                <small>All branches synced</small>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="dashboard-footnote">Illustrative dashboard data</div>
    </div>
  );
}

export default function HomePage() {
  return (
    <main className="home-page">
      <header className="home-header">
        <nav className="home-nav">
          <Link to="/" className="home-logo">
            <img src={logo} alt="Smart Stock logo" />
            <span>Smart Stock</span>
          </Link>

          <div className="home-nav-links">
            <a href="#features">Features</a>
            <a href="#how-it-works">How it works</a>
            <a href="#benefits">Benefits</a>
          </div>

          <div className="home-nav-actions">
            <Link to="/login" className="nav-login">
              Log in
            </Link>
            <Link to="/register" className="button button-primary nav-cta">
              Get started <ArrowIcon />
            </Link>
          </div>
        </nav>
      </header>

      <section className="home-hero">
        <div className="hero-glow" />
        <div className="hero-inner">
          <div className="hero-copy">
            <div className="hero-badge">
              <span /> SMARTER INVENTORY MANAGEMENT
            </div>

            <h1>
              Take control of your inventory.
              <span> Grow your business.</span>
            </h1>

            <p className="hero-description">
              Track stock, predict demand and manage every branch from one
              intelligent platform. Less guesswork. More growth.
            </p>

            <div className="hero-actions">
              <Link to="/register" className="button button-primary hero-cta">
                Get started for free <ArrowIcon />
              </Link>
              <a href="#features" className="button button-secondary">
                Explore features
              </a>
            </div>

            <div className="hero-points">
              <span>
                <CheckIcon /> Easy setup
              </span>
              <span>
                <CheckIcon /> Real-time tracking
              </span>
              <span>
                <CheckIcon /> Business insights
              </span>
            </div>
          </div>

          <div className="hero-visual">
            <div className="visual-decoration visual-decoration-one" />
            <div className="visual-decoration visual-decoration-two" />
            <DashboardPreview />
          </div>
        </div>
      </section>

      <section className="trust-strip">
        <p>EVERYTHING YOU NEED TO MANAGE YOUR INVENTORY</p>
        <div>
          <span>Stock management</span>
          <i />
          <span>Sales tracking</span>
          <i />
          <span>AI insights</span>
          <i />
          <span>Multi-branch control</span>
        </div>
      </section>

      <section className="home-section features-section" id="features">
        <div className="section-heading">
          <span className="section-label">POWERFUL FEATURES</span>
          <h2>
            Everything in stock. <span>Everything under control.</span>
          </h2>
          <p>All the tools you need to run your inventory with confidence.</p>
        </div>

        <div className="features-grid">
          {features.map((feature) => (
            <article className="feature-card" key={feature.title}>
              <div className="feature-icon">{feature.icon}</div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
              <span className="feature-arrow">
                <ArrowIcon />
              </span>
            </article>
          ))}
        </div>
      </section>

      <section className="home-section how-section" id="how-it-works">
        <div className="section-heading">
          <span className="section-label">GET STARTED IN THREE STEPS</span>
          <h2>
            Simple to start. <span>Powerful to use.</span>
          </h2>
          <p>Get your inventory under control without the complexity.</p>
        </div>

        <div className="steps-grid">
          {steps.map((step) => (
            <article className="step-card" key={step.number}>
              <span className="step-number">{step.number}</span>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="home-section benefits-section" id="benefits">
        <div className="benefits-copy">
          <span className="section-label">WORK SMARTER</span>
          <h2>
            Spend less time managing stock. <span>More time growing.</span>
          </h2>
          <p>
            Replace scattered records and manual tracking with one clear view of
            your business.
          </p>

          <ul>
            <li>
              <CheckIcon /> Reduce stock shortages and overstocking
            </li>
            <li>
              <CheckIcon /> Catch expiry dates before they become waste
            </li>
            <li>
              <CheckIcon /> Make decisions with reliable business reports
            </li>
            <li>
              <CheckIcon /> Keep every branch connected
            </li>
          </ul>

          <Link to="/register" className="text-link">
            Start managing smarter <ArrowIcon />
          </Link>
        </div>

        <div className="benefits-visual">
          <div className="benefit-card benefit-card-main">
            <span>INVENTORY CONTROL</span>
            <strong>
              Everything
              <br />
              in one place.
            </strong>
            <div className="benefit-bars">
              <i />
              <i />
              <i />
              <i />
              <i />
              <i />
              <i />
            </div>
            <small>One platform. Better visibility.</small>
          </div>
          <div className="benefit-floating">
            <span className="floating-check">
              <CheckIcon />
            </span>
            <div>
              <strong>Stock updated</strong>
              <small>All branches synced</small>
            </div>
          </div>
        </div>
      </section>

      <section className="home-cta-section">
        <div className="home-cta-content">
          <span className="section-label">READY TO GET STARTED?</span>
          <h2>Make inventory management work for you.</h2>
          <p>Bring your products, sales and business insights together.</p>
          <Link to="/register" className="button button-light">
            Create your free account <ArrowIcon />
          </Link>
        </div>
      </section>

      <footer className="home-footer">
        <Link to="/" className="home-logo">
          <img src={logo} alt="Smart Stock logo" />
          <span>Smart Stock</span>
        </Link>
        <p>Smarter inventory. Better business.</p>
        <div className="footer-links">
          <a href="#features">Features</a>
          <Link to="/login">Log in</Link>
          <Link to="/register">Get started</Link>
        </div>
        <small>
          © {new Date().getFullYear()} Smart Stock. All rights reserved.
        </small>
      </footer>
    </main>
  );
}
