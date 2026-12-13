import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

function ErrorCard({ onRetry }: { onRetry: () => void }) {
  return (
    <main className="error-page">
      <section className="error-card">
        <svg width="90" height="90" viewBox="0 0 100 100" fill="none" aria-hidden="true">
          <circle cx="50" cy="50" r="42" stroke="#ff9f0a" strokeWidth="5" />
          <path d="M50 28V55" stroke="#ff9f0a" strokeWidth="7" strokeLinecap="round" />
          <circle cx="50" cy="70" r="4" fill="#ff9f0a" />
        </svg>
        <h1>Something went wrong</h1>
        <p role="alert">An unexpected error occurred. Please try again.</p>
        <button type="button" className="retry-button" onClick={onRetry}>
          Try again
        </button>
      </section>
    </main>
  );
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  override state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  override componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Weather Dashboard error:', error, info.componentStack);
  }

  handleRetry = () => {
    this.setState({ hasError: false });
  };

  override render() {
    if (this.state.hasError) {
      return <ErrorCard onRetry={this.handleRetry} />;
    }

    return this.props.children;
  }
}
