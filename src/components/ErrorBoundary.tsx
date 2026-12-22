import React from 'react';

interface State {
  hasError: boolean;
}

export default class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error('CLAVIS runtime error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-fallback" role="alert">
          <div className="error-fallback__card">
            <h1 className="error-fallback__title">Something went wrong</h1>
            <p className="error-fallback__text">
              The page ran into an unexpected issue. Tap below to reload cleanly.
            </p>
            <button
              type="button"
              className="btn-primary error-fallback__btn"
              onClick={() => window.location.reload()}
            >
              Reload CLAVIS
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
