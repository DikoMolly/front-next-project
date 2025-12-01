"use client";


interface ErrorProps {
  error: Error;       
  reset: () => void;     
}

export default function Error({ error, reset }: ErrorProps) {
  return (
    <div style={{ padding: 40, textAlign: "center" }}>
      <h2>Something went wrong!</h2>
      <p>{error?.message}</p>

      <button
        onClick={reset}
        style={{ marginTop: 20, padding: "10px 20px" }}
      >
        Try again
      </button>
    </div>
  );
}
