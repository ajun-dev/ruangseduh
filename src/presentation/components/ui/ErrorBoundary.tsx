import { Component, type ErrorInfo, type ReactNode } from 'react';
import { COPY_ID } from '@/presentation/copy/id';
import { Button } from './Button';

export interface ErrorBoundaryProps {
  readonly children: ReactNode;
}

interface ErrorBoundaryState {
  readonly hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  public static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  public override componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Render fallback UI cleanly without exposing internal stack traces to end users.
  }

  private readonly handleReset = (): void => {
    this.setState({ hasError: false });
  };

  public override render(): ReactNode {
    if (this.state.hasError) {
      return (
        <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center px-6 py-16 text-center">
          <div className="w-full space-y-4 rounded-2xl border border-border-warm bg-surface p-8 shadow-sm">
            <h1 className="font-display text-2xl font-semibold text-ink">
              {COPY_ID.errorBoundary.title}
            </h1>
            <p className="text-sm leading-relaxed text-ink-muted">
              {COPY_ID.errorBoundary.description}
            </p>
            <div className="pt-2">
              <Button onClick={this.handleReset}>{COPY_ID.errorBoundary.retryButton}</Button>
            </div>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}
