import { ArrowUpRight, Plus } from 'lucide-react'
import type { ReactNode } from 'react'
import { certifications, education, experiences } from '../data/data'
import Chapter from '../ui/Chapter'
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
          <details className="training">
            <summary>
              {job.highlightLabel} <Plus size={16} aria-hidden="true" />
            </summary>
            <ul className="points">
              {job.highlights.map((text) => (
                <li key={text}>{text}</li>
              ))}
            </ul>
          </details>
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
          <p className="copy">{item.description}</p>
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
            <a className="action" target="_blank" href={item.credentialUrl} rel="noopener noreferrer">
              View credential <ArrowUpRight size={18} aria-hidden="true" />
            </a>
          )}
        </Entry>
      ))}
    </Chapter>
  )
}
