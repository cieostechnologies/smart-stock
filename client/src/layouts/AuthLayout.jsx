import logo from "../assets/logo.png";
import "../styles/auth.css";

const APP_NAME = "Smart Stock";

const features = [
  "Real-time stock levels across every branch",
  "Low-stock alerts before you run out",
  "Sales, purchases and profit in one view",
  "etc.",
];

const AuthLayout = ({ title, subtitle, children }) => {
  return (
    <div className="auth-page">
      <aside className="auth-showcase">
        <div className="showcase-glow showcase-glow-a" />
        <div className="showcase-glow showcase-glow-b" />

        <div className="auth-brand">
          <img src={logo} alt={`${APP_NAME} logo`} className="brand-logo" />
          <span className="brand-name">{APP_NAME}</span>
        </div>

        <div className="showcase-body">
          <span className="showcase-pill">Smart inventory management</span>
          <h2>
            Know every item.
            <br />
            <span>Control every naira.</span>
          </h2>
          <p>
            Track stock, sales and suppliers from one clean dashboard built for
            growing businesses.
          </p>

          <ul className="showcase-features">
            {features.map((item) => (
              <li key={item}>
                <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <circle cx="10" cy="10" r="10" fill="rgba(34,211,85,0.15)" />
                  <path
                    d="m6 10.2 2.6 2.6L14 7.4"
                    stroke="#22d355"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="showcase-card" aria-hidden="true">
          <div className="showcase-card-head">
            <div>
              <small>Total stock value</small>
              <strong>₦12,480,500</strong>
            </div>
            <span className="trend">+12.4%</span>
          </div>

          <div className="mini-bars">
            {[38, 56, 44, 72, 60, 88, 68].map((h, i) => (
              <span key={i} style={{ height: `${h}%` }} />
            ))}
          </div>

          <div className="showcase-card-foot">
            <div>
              <small>Items</small>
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
        </div>
      </aside>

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

        <p className="auth-footer">
          © {new Date().getFullYear()} {APP_NAME}. All rights reserved.
        </p>
      </main>
    </div>
  );
};

export default AuthLayout;
