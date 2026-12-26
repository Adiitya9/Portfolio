import { ArrowUp } from 'lucide-react'
import { personalInfo } from '../data/data'
import { Socials } from '../ui/Links'

export default function Footer() {
  return (
    <footer>
      <div className="wrap">
        <small>
          © {new Date().getFullYear()} {personalInfo.name}. All Rights Reserved.
        </small>
        <Socials />
        <a className="action" href="#home">
          Back to top <ArrowUp size={16} aria-hidden="true" />
        </a>
      </div>
    </footer>
  )
}
