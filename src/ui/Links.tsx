import type { ComponentPropsWithoutRef } from 'react'
import { Download } from 'lucide-react'
import { personalInfo, socialLinks } from '../content/profile'

type LinkProps = Omit<ComponentPropsWithoutRef<'a'>, 'target' | 'rel'> & { href: string }

export function Link({ href, ...props }: LinkProps) {
  const external = href.startsWith('https://')
  return (
    <a
      {...props}
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
    />
  )
}

export function Socials() {
  return (
    <div className="socials">
      {socialLinks.map(({ name, url, icon: Icon }) => (
        <Link key={name} href={url} aria-label={name}>
          <Icon size={20} strokeWidth={1.6} aria-hidden="true" />
        </Link>
      ))}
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
