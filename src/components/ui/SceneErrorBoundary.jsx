import { Component } from 'react';
import { AlertTriangle, RotateCw } from 'lucide-react';

export default class SceneErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unable to initialize the 3D WebGL renderer.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full flex-col items-center justify-center bg-[#030612] p-6 text-center">
          <div className="glass-panel max-w-md rounded-2xl p-6">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/15 text-amber-300">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h2 className="font-display mt-4 text-lg font-bold text-white">3D Viewport Unavailable</h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              {this.state.errorMessage}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 inline-flex items-center gap-2 rounded-xl border border-cyan-400/40 bg-cyan-500/20 px-4 py-2 text-xs font-semibold text-cyan-100 hover:bg-cyan-500/30"
            >
              <RotateCw className="h-3.5 w-3.5" />
              Reload Explorer
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
