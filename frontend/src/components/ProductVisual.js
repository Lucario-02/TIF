"use client";

export function ProductVisual({ categoria, nombre, className = "h-16 w-16" }) {
  switch (categoria) {
    case "netbooks":
      return (
        <svg
          viewBox="0 0 64 64"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          <rect
            x="10"
            y="14"
            width="44"
            height="28"
            rx="3"
            stroke="currentColor"
            strokeWidth="2.5"
          />
          <path
            d="M4 46h56l-4 4H8l-4-4Z"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d="M26 28h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case "celulares":
      return (
        <svg
          viewBox="0 0 64 64"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          <rect
            x="18"
            y="6"
            width="28"
            height="52"
            rx="5"
            stroke="currentColor"
            strokeWidth="2.5"
          />
          <path d="M27 12h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <circle cx="32" cy="51" r="2" fill="currentColor" />
        </svg>
      );
    case "consolas":
      return (
        <svg
          viewBox="0 0 64 64"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          <path
            d="M14 26c-4 0-8 4-8 12 0 7 3 12 7 12 3 0 6-4 9-8h20c3 4 6 8 9 8 4 0 7-5 7-12 0-8-4-12-8-12H14Z"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d="M18 33v6M15 36h6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="44" cy="34" r="1.8" fill="currentColor" />
          <circle cx="48" cy="38" r="1.8" fill="currentColor" />
        </svg>
      );
    case "perifericos":
      return (
        <svg
          viewBox="0 0 64 64"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          <rect
            x="8"
            y="18"
            width="48"
            height="28"
            rx="4"
            stroke="currentColor"
            strokeWidth="2.5"
          />
          <path
            d="M14 26h4M22 26h4M30 26h4M38 26h4M46 26h4M14 33h6M24 33h6M34 33h6M44 33h6M20 40h24"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      );
    case "videojuegos":
      return (
        <svg
          viewBox="0 0 64 64"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          <circle cx="32" cy="32" r="22" stroke="currentColor" strokeWidth="2.5" />
          <circle cx="32" cy="32" r="7" stroke="currentColor" strokeWidth="2.5" />
          <circle cx="32" cy="32" r="2" fill="currentColor" />
          <path d="M18 18l6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg
          viewBox="0 0 64 64"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          <rect
            x="10"
            y="12"
            width="44"
            height="34"
            rx="4"
            stroke="currentColor"
            strokeWidth="2.5"
          />
          <path
            d="M22 52h20M32 46v6"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <circle cx="32" cy="29" r="7" stroke="currentColor" strokeWidth="2.2" />
        </svg>
      );
  }
}
