"use client"; // Error boundaries must be Client Components

export default function Error({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main>
      <h1>Something went wrong</h1>
      <p>Please try again in a moment.</p>
      <button onClick={() => retry()}>Try again</button>
    </main>
  );
}
