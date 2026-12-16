import { Component } from 'react';
import { remove } from '../utils/storage';
import { STORAGE_KEY } from '../context/TaskContext';

// Error boundaries still have to be class components.
export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('Unhandled UI error', error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <main role="alert" style={{ maxWidth: 480, margin: '4rem auto', padding: '0 1rem', textAlign: 'center' }}>
        <h1>Something went wrong</h1>
        <p>Reloading usually fixes it. If it keeps happening, your saved tasks may be damaged.</p>
        <p style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
          <button onClick={() => window.location.reload()}>Reload</button>
          <button
            onClick={() => {
              remove(STORAGE_KEY);
              window.location.reload();
            }}
          >
            Delete saved tasks and reload
          </button>
        </p>
      </main>
    );
  }
}
