import React from 'react';
import { RotateCcw } from 'lucide-react';
import { OpenChessLogo } from './OpenChessLogo';
import { logger } from '../lib/logger';

interface ErrorBoundaryState {
  hasError: boolean;
}

/**
 * Production React Error Boundary.
 * Prevents blank-screen crashes and never exposes raw stack traces to end users.
 */
export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    logger.error('ErrorBoundary', error.message, { stack: info.componentStack });
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const isId = typeof document !== 'undefined' && document.documentElement.lang === 'id';

    return (
      <div className="min-h-screen bg-[#09090b] text-zinc-100 flex items-center justify-center p-6">
        <div className="w-full max-w-md rounded-2xl bg-[#141417] border border-zinc-800 p-7 text-center space-y-5 shadow-2xl">
          <div className="flex items-center justify-center gap-2.5">
            <OpenChessLogo className="w-7 h-7" />
            <span className="font-nunito font-black text-xl tracking-tight text-white">
              OpenChess
            </span>
          </div>
          <div className="space-y-1.5">
            <h1 className="font-nunito font-extrabold text-lg text-white">
              {isId ? 'Terjadi gangguan tak terduga' : 'Something went wrong'}
            </h1>
            <p className="text-xs text-zinc-400 leading-relaxed">
              {isId
                ? 'Progres latihanmu tetap aman tersimpan. Muat ulang halaman untuk melanjutkan.'
                : 'Your training progress is safely saved. Reload the page to continue.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="w-full h-10 rounded-xl bg-[#81b64c] hover:bg-[#73a443] text-zinc-950 font-nunito font-black text-sm inline-flex items-center justify-center gap-2 transition"
          >
            <RotateCcw className="w-4 h-4" />
            {isId ? 'Muat Ulang OpenChess' : 'Reload OpenChess'}
          </button>
        </div>
      </div>
    );
  }
}
