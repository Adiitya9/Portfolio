import { useId } from 'react'
import { ArrowUpRight, Github } from 'lucide-react'
import { projects, type Project } from '../content/projects'
import Artwork from '../ui/Artwork'
import Chapter from '../ui/Chapter'
import Highlights from '../ui/Highlights'
import { Link } from '../ui/Links'
import './projects.css'

function ProjectStory({ project }: { project: Project }) {
  const { title, description, techStack, features, demo, github, artwork, category, featured } = project
  const titleId = useId()
  return (
    <article className="story" data-reveal>
      <div className="project-frame" data-artwork={artwork}>
        <Artwork className="project-art" file={artwork} width={1024} height={featured ? 1024 : 576} />
      </div>
      <div className="project-text">
        <p className="category">{category}</p>
        <h3 id={titleId}>{title}</h3>
        <p className="copy">{description}</p>
        <p className="stack">{techStack.join('  /  ')}</p>
        {features && <Highlights label="Key features" points={features} describedBy={titleId} />}
        <div className="actions">
          {demo && (
            <Link className="action" href={demo} aria-describedby={titleId}>
              Live demo <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          )}
          <Link className="action" href={github} aria-describedby={titleId}>
            {featured ? 'View code' : 'GitHub profile'} <Github size={16} aria-hidden="true" />
          </Link>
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
