import React, {Component, ReactNode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

interface ErrorBoundaryState {
  error: Error | null;
}

class AppErrorBoundary extends Component<{children: ReactNode}, ErrorBoundaryState> {
  state: ErrorBoundaryState = {error: null};

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {error};
  }

  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#eef1f5] p-6 font-bn text-[#0f172a]">
          <div className="max-w-md w-full rounded-md border border-[#fca5a5] bg-white p-5 shadow-sm space-y-2">
            <h1 className="text-base font-bold text-[#991b1b]">পেজ লোড করতে সমস্যা হয়েছে</h1>
            <p className="text-xs text-[#475569]">{this.state.error.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-2 rounded bg-[#0f294a] px-4 py-2 text-xs font-semibold text-white"
            >
              রিলোড করুন
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <AppErrorBoundary>
    <App />
  </AppErrorBoundary>
);
