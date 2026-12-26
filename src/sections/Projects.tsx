import { ArrowUpRight, Github, Plus } from 'lucide-react'
import { projects, type Project } from '../data/data'
import Chapter from '../ui/Chapter'
import './projects.css'

function ProjectStory({ project }: { project: Project }) {
  const { title, description, techStack, features, demo, github, artwork, category, featured } = project
  const src = import.meta.env.BASE_URL + artwork
  return (
    <article className="story" data-reveal>
      <div className="project-frame" data-artwork={artwork}>
        <div className="art-depth">
          <img
            className="project-art"
            width="1024"
            height={featured ? 1024 : 576}
            decoding="async"
            src={src}
            alt=""
          />
        </div>
      </div>
      <div className="project-text">
        <p className="category">{category}</p>
        <h3>{title}</h3>
        <p className="copy">{description}</p>
        <p className="stack">{techStack.join('  /  ')}</p>
        {features && (
          <details>
            <summary>
              Key features <Plus size={18} aria-hidden="true" />
            </summary>
            <ul className="points">
              {features.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
          </details>
        )}
        <div className="actions">
          {demo && (
            <a className="action" href={demo} target="_blank" rel="noopener noreferrer">
              Live demo <ArrowUpRight size={18} aria-hidden="true" />
            </a>
          )}
          <a className="action" href={github} target="_blank" rel="noopener noreferrer">
            {featured ? 'View code' : 'GitHub profile'} <Github size={16} aria-hidden="true" />
          </a>
        </div>
      </div>
    </article>
  )
}

const featuredProjects = projects.filter((p) => p.featured)
const otherProjects = projects.filter((p) => !p.featured)

export default function Projects() {
  return (
    <Chapter
      id="projects"
      label="04 / Projects"
      title={
        <>
          Selected <em>work</em>
        </>
      }
    >
      {featuredProjects.map((project) => (
        <ProjectStory key={project.title} project={project} />
      ))}
      <h3 className="label" data-reveal>
        Experiments &amp; testing
      </h3>
      <div className="other-work">
        {otherProjects.map((project) => (
          <ProjectStory key={project.title} project={project} />
        ))}
      </div>
    </Chapter>
  )
}
