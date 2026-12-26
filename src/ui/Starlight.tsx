import './starlight.css'

// Batch stars of the same brightness into a single path.
const sky = [0.45, 0.7, 0.95].map((opacity, layer) => {
  const points = Array.from({ length: 24 }, (_, index) => {
    const i = index * 3 + layer
    const x = Math.round(500 + 488 * Math.sin(i * 97.7))
    const y = Math.round(500 + 485 * Math.sin(i * 37.1 + 1))
    return `M${x} ${y}h.01`
  })
  return <path key={layer} d={points.join('')} opacity={opacity} strokeWidth={layer + 2} />
})

export default function Starlight() {
  return (
    <div className="starlight" aria-hidden="true">
      <svg
        viewBox="0 0 1000 1000"
        preserveAspectRatio="xMidYMid slice"
        stroke="currentColor"
        strokeLinecap="round"
      >
        {sky}
      </svg>
    </div>
  )
}
