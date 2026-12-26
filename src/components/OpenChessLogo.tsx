import React from 'react';

/**
 * OpenChess signature brand mark ("Open Rook"):
 * Minimalist architectural white Rook with a true transparent open-arch portal
 * resting over a signature green pedestal (#81b64c).
 */
export const OpenChessLogo: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
    {/* Architectural Rook with true transparent Open Arch gateway */}
    <path
      d="M8 4.5H11.6V7.6H14.2V4.5H17.8V7.6H20.4V4.5H24V10.4L21.8 12.6L23.2 23.4H18.5V18.4C18.5 16.9 17.4 15.8 16 15.8C14.6 15.8 13.5 16.9 13.5 18.4V23.4H8.8L10.2 12.6L8 10.4V4.5Z"
      fill="#FFFFFF"
    />
    {/* Open-gap signature green pedestal */}
    <rect x="7" y="25.6" width="18" height="3.2" rx="1.6" fill="#81b64c" />
  </svg>
);
