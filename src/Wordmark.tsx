// Original TrainNow wordmark. Keep the actual name in the accessibility tree.
export function Wordmark() {
  return (
    <span className="wordmark">
      <span className="brand-name">TrainNow</span>
      <svg
        className="lettering"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 160 36"
        fill="currentColor"
        aria-hidden="true"
        focusable="false"
      >
        <text
          x="0"
          y="27.5"
          fontFamily='"Manrope Variable", Manrope, "Inter Variable", Inter, system-ui, sans-serif'
          fontSize="31"
          fontWeight="800"
          letterSpacing="-1.2"
          fill="currentColor"
        >
          Train
          <tspan fill="#ff671d">Now</tspan>
        </text>
        <circle cx="149" cy="11" r="4.5" fill="#18d47b" />
      </svg>
    </span>
  )
}
