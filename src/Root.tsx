import { useState } from 'react';
import { App } from './App';
import { ErrorBoundary } from './components/MyErrorBoundary/ErrorBoundary';
import { GlobalErrorTest } from './components/MyErrorBoundary/GlobalErrorTest';

export function Root() {
  const [resetKey, setResetKey] = useState(0);
  const [shouldThrow, setShouldThrow] = useState(false);

  function handleRetry() {
    setShouldThrow(false);
    setResetKey((prev) => prev + 1);
  }

  return (
    <ErrorBoundary key={resetKey} onRetry={handleRetry}>
      <>
        <button type="button" onClick={() => setShouldThrow(true)}>
          Trigger global error
        </button>

        <GlobalErrorTest shouldThrow={shouldThrow} />

        <App />
      </>
    </ErrorBoundary>
  );
}
