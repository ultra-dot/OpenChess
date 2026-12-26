import React from 'react';

export type NavChessIconName =
  | 'pawn'
  | 'rook'
  | 'queen'
  | 'knight'
  | 'king'
  | 'bishop'
  | 'plus'
  | 'grid';

/**
 * Crisp, optically-balanced 24x24 vector monochrome chess silhouettes & minimal UI glyphs.
 * Replaces blurry, inconsistent OS Unicode chess characters across sidebars and buttons.
 */
export const NavChessIcon: React.FC<{
  name: NavChessIconName;
  className?: string;
}> = ({ name, className = 'w-[18px] h-[18px]' }) => {
  switch (name) {
    case 'pawn':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <circle cx="12" cy="6.5" r="3" />
          <path d="M9.2 10.6c0-.6.5-1.1 1.1-1.1h3.4c.6 0 1.1.5 1.1 1.1 0 .5-.4 1-.9 1.1.4 2.5 1.5 4.8 3.1 6.3H7c1.6-1.5 2.7-3.8 3.1-6.3-.5-.1-.9-.6-.9-1.1Z" />
          <rect x="5.5" y="19" width="13" height="2.4" rx="1.2" />
        </svg>
      );

    case 'rook':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M6 3.5h2.6v2.2h2.1V3.5h2.6v2.2h2.1V3.5H18v4.3l-1.7 1.6v8.6H7.7V9.4L6 7.8V3.5Z" />
          <rect x="5.5" y="19" width="13" height="2.4" rx="1.2" />
        </svg>
      );

    case 'queen':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <circle cx="4.5" cy="7.5" r="1.4" />
          <circle cx="9.2" cy="5.2" r="1.4" />
          <circle cx="14.8" cy="5.2" r="1.4" />
          <circle cx="19.5" cy="7.5" r="1.4" />
          <path d="M5.1 9.4 7.3 18h9.4l2.2-8.6-3.7 3.7-3.2-5.4-3.2 5.4-3.7-3.7Z" />
          <rect x="5.5" y="19" width="13" height="2.4" rx="1.2" />
        </svg>
      );

    case 'knight':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M16.9 18H7.2c.2-2.7 1.8-4.4 3.4-5.9.8-.7 1.1-1.3 1-1.8-.9.4-2.1 1.1-3.1 1.7-.7.4-1.6.1-1.9-.6l-.7-1.4c-.3-.6-.1-1.4.4-1.8l4.5-3.4.3-1.4c.1-.5.7-.7 1.2-.5 3.6 1.5 5.6 5 5.6 10.2 0 1.8-.3 3.5-1 4.9Zm-6.6-9.8a.9.9 0 1 0 0 1.8.9.9 0 0 0 0-1.8Z" />
          <rect x="5.5" y="19" width="13" height="2.4" rx="1.2" />
        </svg>
      );

    case 'king':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M11 2.2h2v2.1h2v1.9h-2v1.6h-2V6.2H9V4.3h2V2.2Z" />
          <path d="M12 8.4c-3.7 0-6.2 2.2-5.6 5.1.4 1.8 1.5 3.2 2.4 4.5h6.4c.9-1.3 2-2.7 2.4-4.5.6-2.9-1.9-5.1-5.6-5.1Z" />
          <rect x="5.5" y="19" width="13" height="2.4" rx="1.2" />
        </svg>
      );

    case 'bishop':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <circle cx="12" cy="4.2" r="1.5" />
          <path d="M12 6.5c-2.9 1.6-4.4 4.3-4.4 7.1 0 1.8.7 3.3 1.7 4.4h5.4c1-1.1 1.7-2.6 1.7-4.4 0-2.8-1.5-5.5-4.4-7.1Zm1.8 4.2-2.9 2.9-1.1-1.1 2.9-2.9 1.1 1.1Z" />
          <rect x="5.5" y="19" width="13" height="2.4" rx="1.2" />
        </svg>
      );

    case 'plus':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          className={className}
          aria-hidden="true"
        >
          <path d="M12 5v14M5 12h14" />
        </svg>
      );

    case 'grid':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <rect x="4" y="4" width="6.8" height="6.8" rx="1.6" />
          <rect x="13.2" y="4" width="6.8" height="6.8" rx="1.6" opacity="0.45" />
          <rect x="4" y="13.2" width="6.8" height="6.8" rx="1.6" opacity="0.45" />
          <rect x="13.2" y="13.2" width="6.8" height="6.8" rx="1.6" />
        </svg>
      );
  }
};
