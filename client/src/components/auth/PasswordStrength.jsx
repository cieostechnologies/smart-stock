const rules = [
  { label: "12+ characters", test: (p) => p.length >= 12 },
  { label: "Uppercase letter", test: (p) => /[A-Z]/.test(p) },
  { label: "Lowercase letter", test: (p) => /[a-z]/.test(p) },
  { label: "Number", test: (p) => /\d/.test(p) },
  { label: "Special character", test: (p) => /[^A-Za-z0-9]/.test(p) },
];

const levels = ["", "Weak", "Weak", "Fair", "Good", "Strong"];

const PasswordStrength = ({ password }) => {
  if (!password) {
    return (
      <small className="hint">
        Use 12+ characters with uppercase, lowercase, number and symbol.
      </small>
    );
  }

  const passed = rules.filter((r) => r.test(password)).length;

  return (
    <div className="strength">
      <div className="strength-top">
        <div className={`strength-bar level-${passed}`}>
          {[1, 2, 3, 4, 5].map((n) => (
            <span key={n} className={n <= passed ? "on" : ""} />
          ))}
        </div>
        <b className={`strength-label level-${passed}`}>{levels[passed]}</b>
      </div>

      <ul className="strength-rules">
        {rules.map((r) => (
          <li key={r.label} className={r.test(password) ? "ok" : ""}>
            {r.label}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default PasswordStrength;
