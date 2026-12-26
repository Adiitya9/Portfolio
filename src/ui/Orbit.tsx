// The orbit follows the same scroll timeline as the list of tools.
export default function Orbit() {
  return (
    <svg className="orbit" viewBox="-180 -128 360 256" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="core">
          <stop stopColor="#ffdfbe" stopOpacity=".45" />
          <stop offset=".34" stopColor="#de8f6f" stopOpacity=".22" />
          <stop offset="1" stopColor="#6d89db" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="thread" gradientTransform="rotate(35 .5 .5)">
          <stop stopColor="#ffcdac" />
          <stop offset=".6" stopColor="#7396cb" stopOpacity=".25" />
          <stop offset="1" stopColor="#afcaff" />
        </linearGradient>
      </defs>
      <circle r="118" fill="url(#core)" />
      <g stroke="url(#thread)" strokeWidth=".8">
        {Array.from({ length: 11 }, (_, i) => (
          <ellipse key={i} rx="112" ry="46" transform={`rotate(${i * 16.36})`} />
        ))}
      </g>
      <g transform="rotate(-19)">
        <ellipse rx="166" ry="35" stroke="#ffcea4" strokeWidth=".75" opacity=".65" />
        <circle cx="-166" r="3" fill="#f6ae82" />
        <circle cx="166" r="2" fill="#fff9e6" />
      </g>
      <path d="M0 -22 Q1 -1 22 0 Q1 1 0 22 Q-1 1 -22 0 Q-1 -1 0 -22Z" fill="#fff8dc" />
    </svg>
  )
}
