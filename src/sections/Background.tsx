import type { ReactNode } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { certifications, education, experiences } from '../content/background'
import Chapter from '../ui/Chapter'
import Highlights from '../ui/Highlights'
import { Link } from '../ui/Links'
import './background.css'

interface EntryProps {
  title: string
  organization: string
  period?: string
  children?: ReactNode
}

function Entry({ title, organization, period, children }: EntryProps) {
  return (
    <article className="entry" data-reveal>
      <div>
        <p>{organization}</p>
        <small>{period}</small>
      </div>
      <div>
        <h3>{title}</h3>
        {children}
      </div>
    </article>
  )
}

export function Experience() {
  return (
    <Chapter
      id="experience"
      label="03 / Experience"
      title={
        <>
          Work <em>&amp; training</em>
        </>
      }
    >
      {experiences.map((job) => (
        <Entry key={job.company} title={job.role} organization={job.company} period={job.period}>
          {job.description && <p className="copy">{job.description}</p>}
          <Highlights label={job.highlightLabel} points={job.highlights} />
        </Entry>
      ))}
    </Chapter>
  )
}

export function Education() {
  return (
    <Chapter
      id="education"
      label="05 / Education"
      title={
        <>
          Where I <em>studied</em>
        </>
      }
    >
      {education.map((item) => (
        <Entry key={item.degree} title={item.degree} organization={item.institution} period={item.year}>
          {item.description && <p className="copy">{item.description}</p>}
        </Entry>
      ))}
    </Chapter>
  )
}

export function Certifications() {
  return (
    <Chapter id="certifications" label="06 / Achievements" title="Certifications">
      {certifications.map((item) => (
        <Entry key={item.title} title={item.title} organization={item.issuer} period={item.date}>
          {item.credentialUrl && (
            <Link
              className="action"
              href={item.credentialUrl}
              aria-label={`View credential for ${item.title}`}
            >
              View credential <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          )}
        </Entry>
      ))}
    </Chapter>
  )
}
