import { Component, type ErrorInfo, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
}

/**
 * Per-route error boundary. Prevents a thrown render error in one
 * page (a lazy chunk failure, a bad JSON parse, etc.) from blanking
 * the entire app. Keeps the shell mounted and offers a recovery action.
 */
export class RouteErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Structured log so it shows up clearly in console / future error sinks.
    console.error("[RouteErrorBoundary]", {
      message: error.message,
      stack: error.stack,
      componentStack: info.componentStack,
    });
  }

  private handleReset = () => {
    this.setState({ error: null });
  };

  private handleReload = () => {
    window.location.reload();
  };

  render() {
    if (!this.state.error) return this.props.children;

    const isChunkError = /chunk|dynamically imported module|Failed to fetch/i.test(
      this.state.error.message,
    );

    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-6">
        <div className="max-w-md w-full text-center space-y-4">
          <h1 className="text-2xl font-semibold">Something went wrong</h1>
          <p className="text-sm text-muted-foreground">
            {isChunkError
              ? "We couldn't load part of the app. This usually happens after an update — reloading will fix it."
              : "An unexpected error occurred on this page."}
          </p>
          <div className="flex gap-2 justify-center">
            <Button variant="outline" onClick={this.handleReset}>
              Try again
            </Button>
            <Button onClick={this.handleReload}>Reload</Button>
          </div>
          {import.meta.env.DEV && (
            <pre className="text-left text-xs bg-muted p-3 rounded overflow-auto max-h-48">
              {this.state.error.message}
            </pre>
          )}
        </div>
      </div>
    );
  }
}
