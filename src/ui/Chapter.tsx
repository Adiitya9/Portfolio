import type { ReactNode } from 'react'

interface ChapterProps {
  id: string
  label: string
  title: ReactNode
  children: ReactNode
}

export default function Chapter({ id, label, title, children }: ChapterProps) {
  return (
    <section className="chapter" id={id} tabIndex={-1} aria-labelledby={id + '-title'}>
      <div className="wrap">
        <div data-reveal>
          <p className="label">{label}</p>
          <h2 className="chapter-title" id={id + '-title'}>
            {title}
          </h2>
        </div>
        {children}
      </div>
    </section>
  )
}
