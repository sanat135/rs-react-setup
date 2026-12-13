import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { ErrorBoundary } from './ErrorBoundary';

function TestComponent() {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    throw new Error('Test error');
  }

  return (
    <button type="button" onClick={() => setHasError(true)}>
      Trigger error
    </button>
  );
}

function renderBoundary() {
  render(
    <ErrorBoundary>
      <TestComponent />
    </ErrorBoundary>,
  );
}

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('ErrorBoundary', () => {
  it('renders children normally', () => {
    renderBoundary();

    expect(screen.getByText('Trigger error')).toBeTruthy();
  });

  it('displays fallback UI when a child throws', () => {
    renderBoundary();

    fireEvent.click(screen.getByText('Trigger error'));

    expect(screen.getByText('Something went wrong')).toBeTruthy();
  });

  it('displays an accessible error message', () => {
    renderBoundary();

    fireEvent.click(screen.getByText('Trigger error'));

    expect(screen.getByRole('alert')).toBeTruthy();
  });

  it('logs the error', () => {
    renderBoundary();

    fireEvent.click(screen.getByText('Trigger error'));

    expect(console.error).toHaveBeenCalledWith(
      'Weather Dashboard error:',
      expect.any(Error),
      expect.any(String),
    );
  });

  it('restores children after retry', () => {
    renderBoundary();

    fireEvent.click(screen.getByText('Trigger error'));
    fireEvent.click(screen.getByText('Try again'));

    expect(screen.getByText('Trigger error')).toBeTruthy();
    expect(screen.queryByText('Something went wrong')).toBeNull();
  });
});
