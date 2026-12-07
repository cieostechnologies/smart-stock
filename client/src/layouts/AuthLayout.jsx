import logo from "../assets/logo.png";
import "../styles/auth.css";

const APP_NAME = "Smart Stock";

const features = [
  "AI-powered demand predictions",
  "Real-time stock tracking",
  "Expiry & batch monitoring",
  "Smart restocking alerts",
  "Multi-branch management",
  "Sales & profit analytics",
  "Supplier & purchase management",
  "Easy business onboarding",
];

const AuthLayout = ({ title, subtitle, children }) => {
  return (
    <div className="auth-page">
      <aside className="auth-showcase">
        <div className="showcase-glow showcase-glow-a" />
        <div className="showcase-glow showcase-glow-b" />

        {/* BRAND */}
        <div className="auth-brand">
          <img src={logo} alt={`${APP_NAME} logo`} className="brand-logo" />
          <span className="brand-name">{APP_NAME}</span>
        </div>

        {/* MAIN SHOWCASE */}
        <div className="showcase-body">
          <span className="showcase-pill">
            <span className="showcase-pill-dot" />
            Smart inventory. Smarter business.
          </span>

          <h2>
            Your inventory.
            <br />
            <span>Smarter than ever.</span>
          </h2>

          <p className="showcase-description">
            Track stock, predict demand and grow your business — all in one
            place.
          </p>

          {/* FEATURES */}
          <ul className="showcase-features">
            {features.map((feature) => (
              <li key={feature}>
                <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <circle cx="10" cy="10" r="9" fill="rgba(34,211,85,0.13)" />
                  <path
                    d="m6 10 2.6 2.6L14 7.4"
                    stroke="#22d355"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>

                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* ANIMATED DEMO DASHBOARD */}
        <div
          className="showcase-card"
          aria-label="Illustrative inventory dashboard demo"
        >
          <div className="demo-card-heading">
            <div>
              <span className="demo-label">
                <span className="demo-label-dot" />
                DEMO PREVIEW
              </span>
              <small>Illustrative inventory overview</small>
            </div>

            <span className="demo-period">7 DAYS</span>
          </div>

          <div className="showcase-card-head">
            <div>
              <small>Inventory value</small>
              <strong>₦12,480,500</strong>
            </div>

            <span className="trend">↗ 12.4%</span>
          </div>

          {/* ANIMATED LINE CHART */}
          <div className="demo-chart">
            <div className="demo-chart-labels">
              <span>Inventory trend</span>
              <span>Illustrative data</span>
            </div>

            <svg
              className="demo-line-chart"
              viewBox="0 0 500 130"
              preserveAspectRatio="none"
              fill="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient
                  id="demoLineGradient"
                  x1="0"
                  y1="130"
                  x2="0"
                  y2="0"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stopColor="#22d355" />
                  <stop offset="1" stopColor="#86efac" />
                </linearGradient>

                <linearGradient
                  id="demoAreaGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="130"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stopColor="#22d355" stopOpacity="0.2" />
                  <stop offset="1" stopColor="#22d355" stopOpacity="0" />
                </linearGradient>
              </defs>

              {/* GRID */}
              {[20, 55, 90, 125].map((y) => (
                <line
                  key={y}
                  x1="0"
                  y1={y}
                  x2="500"
                  y2={y}
                  stroke="rgba(255,255,255,0.09)"
                  strokeDasharray="4 6"
                />
              ))}

              {/* AREA */}
              <path
                className="demo-chart-area"
                d="M0 110 C35 105 50 90 85 96 S135 76 165 82 S215 60 250 68 S305 40 335 50 S390 28 420 35 S465 12 500 8 L500 130 L0 130 Z"
                fill="url(#demoAreaGradient)"
              />

              {/* LINE */}
              <path
                id="demoTrendPath"
                className="demo-chart-line"
                d="M0 110 C35 105 50 90 85 96 S135 76 165 82 S215 60 250 68 S305 40 335 50 S390 28 420 35 S465 12 500 8"
                stroke="url(#demoLineGradient)"
                strokeWidth="3"
                strokeLinecap="round"
              />

              {/* MOVING INDICATOR */}
              <circle r="5" fill="#22d355" stroke="#ffffff" strokeWidth="2">
                <animateMotion
                  dur="5s"
                  repeatCount="indefinite"
                  rotate="auto"
                  path="M0 110 C35 105 50 90 85 96 S135 76 165 82 S215 60 250 68 S305 40 335 50 S390 28 420 35 S465 12 500 8"
                />
              </circle>
            </svg>

            <div className="demo-chart-axis">
              <span>MON</span>
              <span>TUE</span>
              <span>WED</span>
              <span>THU</span>
              <span>FRI</span>
              <span>SAT</span>
              <span>SUN</span>
            </div>
          </div>

          {/* DEMO METRICS */}
          <div className="showcase-card-foot">
            <div>
              <small>Products</small>
              <b>1,284</b>
            </div>

            <div>
              <small>Low stock</small>
              <b className="warn">14</b>
            </div>

            <div>
              <small>Suppliers</small>
              <b>32</b>
            </div>
          </div>

          <div className="demo-disclaimer">
            Sample data for demonstration purposes only.
          </div>
        </div>

        <p className="showcase-bottom-note">
          Everything in stock. Everything under control.
        </p>
      </aside>

      {/* AUTHENTICATION */}
      <main className="auth-main">
        <div className="auth-brand auth-brand-mobile">
          <img src={logo} alt={`${APP_NAME} logo`} className="brand-logo" />
          <span className="brand-name">{APP_NAME}</span>
        </div>

        <div className="auth-container">
          <div className="auth-heading">
            <h1>{title}</h1>
            <p>{subtitle}</p>
          </div>

          {children}
        </div>

        {/* FOOTER */}
        <p className="auth-footer">
          © {new Date().getFullYear()} {APP_NAME}. All rights reserved.
        </p>
      </main>
    </div>
  );
};

export default AuthLayout;
