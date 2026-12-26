import { GITHUB_URL } from './profile'

export interface Project {
  title: string
  techStack: string[]
  description: string
  features?: string[]
  github: string
  demo?: string
  featured?: boolean
  artwork: string
  category: string
}

export const projects: Project[] = [
  {
    title: 'AI Interview Preparation Platform',
    artwork: 'wave.webp',
    category: 'AI coaching',
    techStack: ['React', 'Spring Boot', 'REST APIs', 'MySQL', 'OpenAI API', 'Tailwind CSS'],
    description:
      'What would you change about your last interview answer? I built a practice platform that asks role-specific technical and behavioral questions, gives immediate feedback and tracks progress across sessions.',
    features: [
      'AI-generated interview questions for Java, Full Stack, and AI/ML roles',
      'Real-time answer evaluation and feedback',
      'Mock interview sessions',
      'Performance analytics dashboard',
      'User authentication and progress tracking',
      'Responsive design for desktop and mobile',
      'Integration with LLM APIs for personalized coaching',
    ],
    github: `${GITHUB_URL}/AI-Interview-Prep`,
    demo: 'https://adiitya9.github.io/AI-Interview-Prep/login',
    featured: true,
  },
  {
    title: 'Studeon',
    category: 'Student management & academic records',
    artwork: 'records.webp',
    techStack: [
      'Java',
      'Spring Boot',
      'Spring Security',
      'JWT',
      'Hibernate/JPA',
      'MySQL',
      'REST APIs',
      'Docker',
    ],
    description:
      'A grade starts as a mark in a register and ends up on a transcript. I built the portal that connects those steps, with separate permissions for students, faculty and administrators and an audit trail for every change.',
    features: [
      'Role-based access control (RBAC) with stateless JWT authentication for Admin, Faculty, and Student roles',
      'Dynamic student register supporting multi-field search, column sorting, pagination, and CSV export',
      'Gradebook & attendance matrix computing weighted composites into official letter grades (A–F)',
      'Academic transcript & student ID generation tracking semester coursework and cumulative GPA',
      'Course catalog bulletin managing course codes, credits, instructors, and enrollment capacities',
      'Append-only audit logging tracking administrative and faculty modifications',
      'Containerized with Docker & Docker Compose for cloud deployment on Render',
    ],
    github: `${GITHUB_URL}/StudentManagementSystem`,
    demo: 'https://studeon.onrender.com',
    featured: true,
  },
  {
    title: 'Forest Fire Detection & Prevention',
    category: 'Machine learning',
    artwork: 'wildfire.webp',
    techStack: ['Python', 'Machine Learning', 'Scikit-Learn', 'Pandas', 'NumPy'],
    description:
      'Can weather data give an early warning of fire risk? I cleaned environmental records, engineered features and compared random forests, decision trees, support vector machines and neural networks.',
    github: GITHUB_URL,
  },
  {
    title: 'E-commerce checkout testing',
    category: 'QA automation',
    artwork: 'checkout.webp',
    techStack: ['Selenium', 'Playwright', 'Java', 'TestNG', 'Maven'],
    description:
      'I followed a shopper from registration and login to the cart and checkout. I automated the critical steps with Selenium WebDriver and Playwright, ran smoke and regression suites and tracked defects in Jira.',
    github: GITHUB_URL,
  },
]
