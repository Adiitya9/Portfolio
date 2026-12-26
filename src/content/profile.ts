import {
  Code2,
  Cpu,
  Github,
  GraduationCap,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  ListChecks,
  type LucideIcon,
} from 'lucide-react'

export interface SocialLink {
  name: string
  url: string
  icon: LucideIcon
}

export interface ContactInfo {
  label: string
  value: string
  href?: string
  icon: LucideIcon
}

export interface Highlight {
  icon: LucideIcon
  label: string
  sublabel: string
}

const CONTACT_EMAIL = 'adityaanant42@gmail.com'
export const GITHUB_URL = 'https://github.com/Adiitya9'
const LINKEDIN_URL = 'https://www.linkedin.com/in/aditya-anant-9a0302270/'

export const personalInfo = {
  name: 'Aditya Anant',
  email: CONTACT_EMAIL,
  tagline: 'Software Engineer | Java Full Stack Developer | QA Automation',
  intro:
    'I use React for the interface, Spring Boot for the API and MySQL for the data. Then I retrace the user’s steps with Selenium, Playwright and TestNG to catch regressions.',
  about:
    'I’m Aditya, a software engineer based in Noida. I build Java backends and automate the browser tests that check them. My projects range from a mock interview coach to a portal that turns coursework into transcripts.',
  education:
    'I graduated in 2026 from Noida International University with a B.Tech in Computer Science Engineering (AI & ML). I trained in Java full stack development and software testing at QSpiders from March to September 2026.',
  availability:
    'I’m looking for an entry-level role in software development or QA automation. If your team is hiring, I’d love to hear what you’re building.',
  resumeUrl: `${import.meta.env.BASE_URL}resume.pdf`,
}

export const quote =
  'When I build a feature, I ask what should happen. When I test it, I ask what else could happen.'

export const highlights: Highlight[] = [
  { icon: GraduationCap, label: 'Graduated in 2026', sublabel: 'B.Tech CS (AI & ML)' },
  { icon: Code2, label: 'Full Stack', sublabel: 'Java & React' },
  { icon: Cpu, label: 'AI & ML', sublabel: 'TensorFlow & LLMs' },
  { icon: ListChecks, label: 'QA automation', sublabel: 'Selenium, Playwright & TestNG' },
]

export const socialLinks: SocialLink[] = [
  { name: 'GitHub', url: GITHUB_URL, icon: Github },
  { name: 'LinkedIn', url: LINKEDIN_URL, icon: Linkedin },
  { name: 'Email', url: `mailto:${CONTACT_EMAIL}`, icon: Mail },
]

export const contactInfo: ContactInfo[] = [
  { label: 'Email', value: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}`, icon: Mail },
  { label: 'Phone', value: '+91 6394068419', href: 'tel:+916394068419', icon: Phone },
  {
    label: 'LinkedIn',
    value: 'linkedin.com/in/aditya-anant-9a0302270',
    href: LINKEDIN_URL,
    icon: Linkedin,
  },
  { label: 'GitHub', value: 'github.com/Adiitya9', href: GITHUB_URL, icon: Github },
  { label: 'Location', value: 'Noida, Uttar Pradesh, India', icon: MapPin },
]
