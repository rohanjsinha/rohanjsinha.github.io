// Original MyTrainLive wordmark. Keep the actual name in the accessibility tree.
export function Wordmark() {
  return (
    <span className="wordmark">
      <span className="brand-name">MyTrainLive</span>
      <svg
        className="lettering"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 198 36"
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
          MyTrain
          <tspan fill="#38bdf8">Live</tspan>
        </text>
        <circle cx="188" cy="11" r="4.5" fill="#22c55e" />
      </svg>
    </span>
  )
}
