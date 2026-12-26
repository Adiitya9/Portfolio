export interface Experience {
  role: string
  company: string
  period: string
  description?: string
  highlightLabel: string
  highlights: string[]
}

export interface Education {
  degree: string
  institution: string
  year: string
  description?: string
}

export interface Certification {
  title: string
  issuer: string
  date?: string
  credentialUrl?: string
}

export const experiences: Experience[] = [
  {
    role: 'Software Test Engineer (QA)',
    company: 'Graviton – Kugelblitz Pvt Ltd, Jaipur',
    period: 'Nov 2026 – Present',
    description:
      'I work in Graviton’s Loan Management System (LMS) department, where I’ve tested the core lending modules.',
    highlightLabel: 'Testing highlights',
    highlights: ['Co-lending', 'Settlement', 'UPI 2.0', 'e-NACH', 'Bulk Link Send'],
  },
  {
    role: 'Java Full Stack Development & Software Testing Trainee',
    company: 'QSpiders',
    period: 'Mar 2026 – Sep 2026',
    highlightLabel: 'Training highlights',
    highlights: [
      'Built REST APIs in Java and Spring Boot, connecting applications to MySQL with JDBC and Hibernate/JPA.',
      'Turned repeatable browser checks into automated tests with Selenium WebDriver, Playwright and TestNG.',
      'Ran manual functional, smoke and regression tests.',
      'Designed test cases and followed defects through the development and testing cycles (SDLC and STLC).',
      'Used Git and GitHub for version control and Maven for builds in Agile training projects.',
    ],
  },
]

export const education: Education[] = [
  {
    degree: 'Bachelor of Technology (B.Tech) – Computer Science Engineering (AI & ML)',
    institution: 'Noida International University, Greater Noida',
    year: '2022 – 2026',
    description:
      'Graduated in 2026 with a specialization in Artificial Intelligence and Machine Learning.',
  },
  {
    degree: 'Senior Secondary (Class XII)',
    institution: 'IRS, Gorakhpur',
    year: '2021',
    description: 'First Division',
  },
  {
    degree: 'Secondary (Class X)',
    institution: 'RPM Academy, Gorakhpur',
    year: '2019',
    description: 'First Division',
  },
]

export const certifications: Certification[] = [
  {
    title: 'Introduction to Machine Learning: Art of the Possible',
    issuer: 'AWS Academy',
    date: '2026',
    credentialUrl:
      'https://drive.google.com/file/d/1_kJqrJiN8YFKck3o2hikTsgJMhd7ZP-B/view?usp=share_link',
  },
  {
    title: 'AI Fluency: Framework & Foundations',
    issuer: 'Anthropic',
    date: '2026',
    credentialUrl:
      'https://drive.google.com/file/d/1tJsJifmTc4I9gzIA347TGhI3eezbWbxQ/view?usp=share_link',
  },
  {
    title: 'Java Full Stack Development Training & Software Testing Training',
    issuer: 'QSpiders',
  },
  {
    title: 'JEE Mains Qualified',
    issuer: 'Qualified Joint Entrance Examination Mains',
  },
]
