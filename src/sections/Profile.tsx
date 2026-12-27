import { ArrowUpRight } from 'lucide-react'
import { highlights, personalInfo } from '../content/profile'
import { skillCategories } from '../content/skills'
import Chapter from '../ui/Chapter'
import { Resume } from '../ui/Links'
import Orbit from '../ui/Orbit'
import './profile.css'

export function About() {
  return (
    <Chapter
      id="about"
      label="01 / About me"
      title={
        <>
          I build <em>and test.</em>
        </>
      }
    >
      <div className="bio" data-reveal>
        <div>
          <p className="copy">{personalInfo.about}</p>
          <p className="copy">{personalInfo.education}</p>
          <div className="actions">
            <Resume />
            <a className="action" href="#projects">
              View projects <ArrowUpRight size={17} aria-hidden="true" />
            </a>
          </div>
        </div>
        <div className="facts">
          {highlights.map(({ label, sublabel, icon: Icon }) => (
            <div key={label}>
              <Icon size={24} strokeWidth={1.4} aria-hidden="true" />
              <h3>{label}</h3>
              <p>{sublabel}</p>
            </div>
          ))}
        </div>
      </div>
    </Chapter>
  )
}

export function Skills() {
  return (
    <Chapter
      id="skills"
      label="02 / Skills"
      title={
        <>
          Inside my <em>stack</em>
        </>
      }
    >
      <div className="toolkit">
        <div className="tools-intro" data-reveal>
          <p className="copy">{personalInfo.intro}</p>
          <Orbit />
        </div>
        <dl>
          {skillCategories.map(({ title, skills, icon: Icon }) => (
            <div className="skill" key={title} data-reveal>
              <dt>
                <Icon size={20} strokeWidth={1.5} aria-hidden="true" />
                {title}
              </dt>
              <dd>{skills.join('  ·  ')}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Chapter>
  )
}
