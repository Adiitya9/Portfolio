import { Plus } from 'lucide-react'

interface HighlightsProps {
  label: string
  points: readonly string[]
  describedBy?: string
}

export default function Highlights({ label, points, describedBy }: HighlightsProps) {
  return (
    <details>
      <summary aria-describedby={describedBy}>
        {label} <Plus aria-hidden="true" />
      </summary>
      <ul className="points">
        {points.map((point) => <li key={point}>{point}</li>)}
      </ul>
    </details>
  )
}
