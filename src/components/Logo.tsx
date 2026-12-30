/** An envelope folded from three layers: header, body and footer. */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="15" fill="#4a2a40" />
      <path
        fill="#f2b33d"
        d="M15.2 15.6h33.6c.5 0 1 .1 1.5.2L32 27.6 13.7 15.8c.5-.1 1-.2 1.5-.2Z"
      />
      <path fill="#c79ab8" d="M10.4 18.4 32 31.6l21.6-13.2V25.2L32 38.4 10.4 25.2Z" />
      <path
        fill="#faf4f8"
        d="M10.4 29.2 32 42.4l21.6-13.2v13.6a5.6 5.6 0 0 1-5.6 5.6H16a5.6 5.6 0 0 1-5.6-5.6Z"
      />
    </svg>
  );
}
