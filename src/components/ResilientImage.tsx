import { useState } from 'react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle: string;
  fallbackSub?: string;
}

export function ResilientImage({
  src,
  alt,
  className,
  fallbackTitle,
  fallbackSub,
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className={`img-fallback ${className ?? ''}`} role="img" aria-label={alt}>
        <svg
          width="32"
          height="32"
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
        >
          <rect
            x="9"
            y="10"
            width="14"
            height="17"
            rx="2"
            stroke="currentColor"
            strokeWidth="1.4"
          />
          <rect
            x="12"
            y="5"
            width="8"
            height="5"
            rx="1"
            stroke="currentColor"
            strokeWidth="1.4"
          />
        </svg>
        <span className="img-fallback-title">{fallbackTitle}</span>
        {fallbackSub ? <span>{fallbackSub}</span> : null}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
}
