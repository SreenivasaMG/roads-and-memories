import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';

class RouteErrorBoundaryInner extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidUpdate(prevProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false });
    }
  }

  render() {
    if (this.state.hasError) {
      const { copy, homeLabel } = this.props;
      return (
        <section className="section">
          <div className="container">
            <div className="route-error-boundary" role="alert">
              <h1 className="section-title" style={{ marginBottom: '0.75rem' }}>
                {copy.loadErrorTitle}
              </h1>
              <p className="section-subtitle" style={{ marginInline: 'auto', marginBottom: '1.5rem' }}>
                {copy.loadErrorBody}
              </p>
              <div className="flagship-actions" style={{ justifyContent: 'center' }}>
                <button
                  type="button"
                  className="btn-editorial"
                  onClick={() => window.location.reload()}
                >
                  {copy.retry}
                </button>
                <Link
                  to="/"
                  className="btn-editorial btn-editorial--outline"
                  onClick={() => this.setState({ hasError: false })}
                >
                  {homeLabel}
                </Link>
              </div>
            </div>
          </div>
        </section>
      );
    }
    return this.props.children;
  }
}

export function RouteErrorBoundary({ children, resetKey }) {
  const { ui } = useApp();
  return (
    <RouteErrorBoundaryInner
      resetKey={resetKey}
      copy={ui.common}
      homeLabel={ui.notFound.goHome}
    >
      {children}
    </RouteErrorBoundaryInner>
  );
}
