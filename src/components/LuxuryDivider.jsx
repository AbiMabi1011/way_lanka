export default function LuxuryDivider() {
  return (
    <div className="luxury-divider" aria-hidden="true">
      <span className="luxury-divider__line" />
      <svg width="26" height="26" viewBox="0 0 32 32" fill="none">
        <path
          d="M16 3L19 13L29 16L19 19L16 29L13 19L3 16L13 13L16 3Z"
          stroke="#D6AD65"
          strokeWidth="1.2"
          fill="rgba(214, 173, 101, 0.14)"
        />
        <circle cx="16" cy="16" r="2.2" fill="#D6AD65" />
      </svg>
      <span className="luxury-divider__line" />
    </div>
  );
}
