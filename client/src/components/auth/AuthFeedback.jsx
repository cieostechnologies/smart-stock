const AuthFeedback = ({ type = "error", message, details = [] }) => {
  if (!message && (!details || details.length === 0)) {
    return null;
  }

  const isSuccess = type === "success";

  return (
    <div
      className={`auth-feedback ${isSuccess ? "auth-feedback-success" : "auth-feedback-error"}`}
      role={isSuccess ? "status" : "alert"}
      aria-live={isSuccess ? "polite" : "assertive"}
    >
      <div className="auth-feedback-icon">{isSuccess ? "✓" : "!"}</div>

      <div className="auth-feedback-content">
        <strong>{isSuccess ? "Success" : "Something went wrong"}</strong>

        {message && <p>{message}</p>}

        {details.length > 0 && (
          <ul>
            {details.map((detail, index) => (
              <li key={`${detail}-${index}`}>{detail}</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default AuthFeedback;
