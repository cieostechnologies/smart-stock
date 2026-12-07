import { useRef } from "react";

const OtpInput = ({ length = 6, value, onChange, disabled }) => {
  const refs = useRef([]);
  const digits = Array.from({ length }, (_, i) => value[i] || "");

  const focus = (i) => {
    const index = Math.max(0, Math.min(length - 1, i));
    refs.current[index]?.focus();
  };

  const handleChange = (i, event) => {
    const char = event.target.value.replace(/\D/g, "").slice(-1);
    const next = digits.slice();
    next[i] = char;
    onChange(next.join(""));
    if (char) focus(i + 1);
  };

  const handleKeyDown = (i, event) => {
    if (event.key === "Backspace" && !digits[i]) {
      focus(i - 1);
    } else if (event.key === "ArrowLeft") {
      focus(i - 1);
    } else if (event.key === "ArrowRight") {
      focus(i + 1);
    }
  };

  const handlePaste = (event) => {
    event.preventDefault();
    const pasted = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, length);
    if (!pasted) return;
    onChange(pasted);
    focus(pasted.length >= length ? length - 1 : pasted.length);
  };

  return (
    <div className="otp-row" onPaste={handlePaste}>
      {digits.map((digit, i) => (
        <input
          key={i}
          ref={(el) => (refs.current[i] = el)}
          className={`otp-input ${digit ? "filled" : ""}`}
          type="text"
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          maxLength={1}
          value={digit}
          disabled={disabled}
          onChange={(e) => handleChange(i, e)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onFocus={(e) => e.target.select()}
          aria-label={`Digit ${i + 1}`}
        />
      ))}
    </div>
  );
};

export default OtpInput;
