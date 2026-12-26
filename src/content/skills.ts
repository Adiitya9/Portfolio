import {
  Brain,
  Code2,
  Database,
  Server,
  Terminal,
  TestTube,
  Wrench,
  type LucideIcon,
} from 'lucide-react'

export interface SkillCategory {
  title: string
  icon: LucideIcon
  skills: string[]
}

export const skillCategories: SkillCategory[] = [
  {
    title: 'Languages',
    icon: Terminal,
    skills: ['Java', 'Python', 'SQL'],
  },
  {
    title: 'Core Java',
    icon: Code2,
    skills: ['OOPs', 'Collections', 'Exception Handling', 'Multithreading', 'Java 8 Features'],
  },
  {
    title: 'Frontend',
    icon: Code2,
    skills: ['HTML5', 'CSS3', 'JavaScript', 'React.js'],
  },
  {
    title: 'Backend',
    icon: Server,
    skills: ['Spring Boot', 'JDBC', 'Hibernate/JPA', 'REST APIs'],
  },
  {
    title: 'Database',
    icon: Database,
    skills: ['MySQL'],
  },
  {
    title: 'Testing & Automation',
    icon: TestTube,
    skills: [
      'Manual Testing',
      'Selenium WebDriver',
      'Playwright',
      'TestNG',
      'Functional Testing',
      'Regression Testing',
      'Smoke Testing',
    ],
  },
  {
    title: 'AI & Machine Learning',
    icon: Brain,
    skills: ['Python', 'Machine Learning', 'Scikit-Learn', 'Pandas', 'NumPy', 'TensorFlow'],
  },
  {
    title: 'Tools & Methodologies',
    icon: Wrench,
    skills: ['Git', 'GitHub', 'Maven', 'SDLC', 'STLC', 'Agile', 'Defect Life Cycle'],
  },
]
