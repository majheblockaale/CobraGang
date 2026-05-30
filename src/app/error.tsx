"use client";

import { useEffect } from "react";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

const ErrorPage = ({ error, reset }: ErrorPageProps) => {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-xl px-6 py-24 text-center space-y-4">
      <p className="text-xs uppercase tracking-[0.2em] text-red-400">Error</p>
      <h1 className="text-3xl font-semibold">Something broke on this page.</h1>
      <p className="text-ink-300">{error.message}</p>
      <button
        type="button"
        onClick={reset}
        className="rounded-lg bg-accent hover:bg-accent-hover transition px-4 py-2 text-sm font-medium"
      >
        Try again
      </button>
    </div>
  );
};

export default ErrorPage;
