// The cord follows a quadratic curve. Position each bulb on that curve
// without stretching the bulbs to the screen's aspect ratio.
export function Holiday() {
  const colors = ["#ed2538", "#ffbb16", "#159951", "#3166ca"];
  return (
    <div className="holiday" aria-hidden="true">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        <path d="M0 0 Q50 115 100 65" fill="none" stroke="#15483b"
          strokeWidth="2" vectorEffect="non-scaling-stroke" />
      </svg>
      {Array.from({ length: 19 }, (_, i) => {
        const x = (i + 1) / 20;
        return <svg key={i} viewBox="0 0 18 30" style={{
          left: x * 100 + "%",
          top: 230 * x - 165 * x * x + "%",
          transform: `translateX(-50%) rotate(${(i-9)*2}deg)`,
        }}>
          <rect x="4" y="-1" width="10" height="9" rx="2" fill="#15483b" />
          <ellipse cx="9" cy="17" rx="7" ry="11" fill={colors[i%4]} />
          <ellipse cx="6" cy="14" rx="1.7" ry="4" fill="white" opacity=".83"/>
        </svg>;
      })}
    </div>
  );
}

export function Notdy() {
  return <svg aria-hidden="true" viewBox="0 0 64 64">
    <circle cx="32" cy="32" r="30" fill="#172e6b" stroke="#fff" strokeWidth="3"/>
    <path d="M32 22V12" stroke="#fff" strokeWidth="3"/>
    <circle cx="32" cy="12" r="4" fill="#ffcb28"/>
    <path d="M23 20H41Q53 20 53 32V36Q53 47 41 47H31L20 54V46Q11 45 11 34Q11 20 23 20" fill="#fff"/>
    <rect x="16" y="25" width="32" height="17" rx="8" fill="#173575"/>
    <g fill="#65efc0"><rect x="23" y="29" width="4" height="9" rx="2"/><rect x="37" y="29" width="4" height="9" rx="2"/></g>
    <path d="M51 6L53 13 60 15 53 17 51 24 49 17 42 15 49 13Z" fill="#ffca1a"/>
  </svg>;
}
