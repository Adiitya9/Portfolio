import { Download } from 'lucide-react'
import { personalInfo, socialLinks } from '../data/data'

export function Socials() {
  return (
    <div className="socials">
      {socialLinks.map(({ name, url, icon: Icon }) => {
        const external = url.startsWith('http')
        return (
          <a
            key={name}
            href={url}
            target={external ? '_blank' : undefined}
            rel={external ? 'noopener noreferrer' : undefined}
            aria-label={name}
          >
            <Icon size={20} strokeWidth={1.6} aria-hidden="true" />
          </a>
        )
      })}
    </div>
  )
}

export function Resume() {
  return (
    <a className="action" href={personalInfo.resumeUrl} download="Aditya_Anant_Resume.pdf">
      Download resume <Download size={17} aria-hidden="true" />
    </a>
  )
}
