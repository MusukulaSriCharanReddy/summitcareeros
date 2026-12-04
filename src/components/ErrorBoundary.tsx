import { Component, type ErrorInfo, type ReactNode } from 'react';
import { RefreshCw } from 'lucide-react';
import { clearAllStoredState } from '../lib/storage.ts';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

/** Top-level React error boundary providing calm recovery and profile-reset actions. */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Summit UI error:', error, info);
  }

  handleReset = () => {
    clearAllStoredState();
    this.setState({ hasError: false });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-transparent flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200/80 p-8 text-center space-y-4">
            <h1 className="text-xl font-semibold text-slate-900">Something went wrong in Summit</h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              We ran into an unexpected display issue. You can reload safely or start with a fresh
              profile.
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-sky-600 rounded-xl hover:bg-sky-700 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                <span>Try again</span>
              </button>
              <button
                type="button"
                onClick={this.handleReset}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 cursor-pointer"
              >
                Reset profile
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
