// frontend/src/components/spinner.tsx
import React from "react";

export default function Spinner({ width = 20, height = 20 }: { width?: number, height?: number }) {
  return (
    <svg className="animate-spin" width={width} height={height} viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4z" />
    </svg>
  );
}