import { Component, type ReactNode } from 'react'
import { personalInfo } from '../content/profile'

interface ErrorBoundaryProps {
  children: ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
}

export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  render() {
    if (!this.state.hasError) return this.props.children

    return (
      <main className="error-fallback">
        <p className="label">Error</p>
        <h1>Something went wrong</h1>
        <p className="copy">
          The page ran into an unexpected error. Reload to try again, or reach me directly at{' '}
          <a href={`mailto:${personalInfo.email}`}>{personalInfo.email}</a>.
        </p>
        <button type="button" onClick={() => window.location.reload()}>
          Reload page
        </button>
      </main>
    )
  }
}
