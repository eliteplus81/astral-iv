import { Component, type ErrorInfo, type ReactNode } from 'react';

interface AvatarErrorBoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

interface AvatarErrorBoundaryState {
  hasError: boolean;
}

/**
 * Isolates Cinema Mocap runtime pack loading so any network, decode, or
 * browser-capability failure smoothly falls back to the CC0 Custom Realist
 * traveler without interrupting the 3D scene. Mount with a `key` to reset.
 */
export class AvatarErrorBoundary extends Component<AvatarErrorBoundaryProps, AvatarErrorBoundaryState> {
  state: AvatarErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): AvatarErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.warn('[Astral IV] Falling back to Custom Realist traveler:', error.message, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}
