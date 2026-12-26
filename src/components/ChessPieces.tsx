import React from 'react';
import type { PieceColor, PieceStyle } from '../types/chess';

interface PieceSvgProps {
  type: 'p' | 'n' | 'b' | 'r' | 'q' | 'k';
  color: PieceColor;
  styleVariant?: PieceStyle;
  className?: string;
}

function getPiecePalette(color: PieceColor, styleVariant: PieceStyle) {
  const isWhite = color === 'w';
  return styleVariant === 'staunty'
    ? {
        fill: isWhite ? '#fffdf7' : '#262421',
        stroke: isWhite ? '#1c1917' : '#0c0a09',
        accent: isWhite ? '#292524' : '#e7e5e4',
        strokeWidth: 1.75,
      }
    : styleVariant === 'neo'
    ? {
        fill: isWhite ? '#f8fafc' : '#27272a',
        stroke: isWhite ? '#27272a' : '#09090b',
        accent: isWhite ? '#52525b' : '#a1a1aa',
        strokeWidth: 1.65,
      }
    : styleVariant === 'minimal'
    ? {
        fill: isWhite ? '#ffffff' : '#18181b',
        stroke: isWhite ? '#18181b' : '#e4e4e7',
        accent: isWhite ? '#18181b' : '#e4e4e7',
        strokeWidth: 1.5,
      }
    : {
        fill: isWhite ? '#ffffff' : '#3a3a3d',
        stroke: isWhite ? '#18181b' : '#111113',
        accent: isWhite ? '#18181b' : '#d4d4d8',
        strokeWidth: 1.55,
      };
}

const pieceDataUriCache = new Map<string, string>();

/**
 * Cached SVG data-URI for ultra-fast MiniBoard thumbnail rendering:
 * 12 decoded GPU textures total instead of 1,000+ inline SVG DOM subtrees & CSS drop-shadow blur passes.
 */
export function getPieceDataUri(
  type: 'p' | 'n' | 'b' | 'r' | 'q' | 'k',
  color: PieceColor,
  styleVariant: PieceStyle = 'classic'
): string {
  const key = `${styleVariant}-${color}-${type}`;
  const cached = pieceDataUriCache.get(key);
  if (cached) return cached;

  const isWhite = color === 'w';
  const p = getPiecePalette(color, styleVariant);
  let body = '';

  if (type === 'p') {
    body = `<path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" fill="${p.fill}" stroke="${p.stroke}" stroke-width="${p.strokeWidth}" stroke-linecap="round"/>`;
  } else if (type === 'r') {
    body = `<g fill="${p.fill}" stroke="${p.stroke}" stroke-width="${p.strokeWidth}" stroke-linecap="round" stroke-linejoin="round"><path d="M9 39h27v-3H9v3zM12 36v-4h21v4H12zM11 14V9h4v2h5V9h5v2h5V9h4v5"/><path d="M34 14l-3 3H14l-3-3"/><path d="M31 17v12.5H14V17"/><path d="M31 29.5l1.5 2.5h-20l1.5-2.5"/><path d="M11 14h23" fill="none" stroke="${p.accent}" stroke-width="1.1"/>${
      !isWhite
        ? `<path d="M14 17h17M14 29.5h17M12.5 32h20" fill="none" stroke="${p.accent}" stroke-width="1"/>`
        : ''
    }</g>`;
  } else if (type === 'n') {
    body = `<g fill="${p.fill}" stroke="${p.stroke}" stroke-width="${p.strokeWidth}" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21"/><path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3"/><circle cx="9.5" cy="25.5" r="0.6" fill="${p.accent}" stroke="${p.accent}"/><ellipse cx="15" cy="15.5" rx="0.6" ry="1.5" transform="rotate(30 15 15.5)" fill="${p.accent}" stroke="${p.accent}"/>${
      !isWhite
        ? `<path d="M24.55 10.4l-.45 1.45.5.15c3.15 1 5.65 2.49 7.9 6.75S35.75 29.06 35.25 39l-.05.5h2.25l.05-.5c.5-10.06-.88-16.85-3.25-21.34-2.37-4.49-5.79-6.64-9.19-7.16l-.51-.1z" fill="${p.accent}" stroke="none" opacity="0.4"/>`
        : ''
    }</g>`;
  } else if (type === 'b') {
    body = `<g fill="${p.fill}" stroke="${p.stroke}" stroke-width="${p.strokeWidth}" stroke-linecap="round" stroke-linejoin="round"><path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.354.49-2.323.47-3-.5 1.354-1.94 3-2 3-2z"/><path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"/><circle cx="22.5" cy="8" r="2.5"/><path d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5" fill="none" stroke="${p.accent}" stroke-width="1.3"/></g>`;
  } else if (type === 'q') {
    body = `<g fill="${p.fill}" stroke="${p.stroke}" stroke-width="${p.strokeWidth}" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="12" r="2.5"/><circle cx="14" cy="9" r="2.5"/><circle cx="22.5" cy="8" r="2.5"/><circle cx="31" cy="9" r="2.5"/><circle cx="39" cy="12" r="2.5"/><path d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z"/><path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z"/><path d="M11.5 30c3.5-1 18.5-1 22 0M12 33.5c6-1 15-1 21 0" fill="none" stroke="${p.accent}" stroke-width="1.2"/></g>`;
  } else {
    body = `<g fill="${p.fill}" stroke="${p.stroke}" stroke-width="${p.strokeWidth}" stroke-linecap="round" stroke-linejoin="round"><path d="M22.5 11.63V6M20 8h5" fill="none" stroke="${p.stroke}" stroke-width="1.8"/><path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5"/><path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z"/><path d="M11.5 30c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0" fill="none" stroke="${p.accent}" stroke-width="1.2"/></g>`;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45">${body}</svg>`;
  const uri = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  pieceDataUriCache.set(key, uri);
  return uri;
}

/**
 * High-contrast Staunton SVG chess pieces for crisp board readability.
 */
export const ChessPieceSvg: React.FC<PieceSvgProps> = ({
  type,
  color,
  styleVariant = 'classic',
  className = 'w-full h-full',
}) => {
  const isWhite = color === 'w';
  const palette = getPiecePalette(color, styleVariant);

  return (
    <svg
      viewBox="0 0 45 45"
      className={`${className} select-none pointer-events-none drop-shadow-[0_1px_1px_rgba(0,0,0,0.28)]`}
      aria-hidden="true"
    >
      {type === 'p' && (
        <path
          d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z"
          fill={palette.fill}
          stroke={palette.stroke}
          strokeWidth={palette.strokeWidth}
          strokeLinecap="round"
        />
      )}

      {type === 'r' && (
        <g
          fill={palette.fill}
          stroke={palette.stroke}
          strokeWidth={palette.strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M9 39h27v-3H9v3zM12 36v-4h21v4H12zM11 14V9h4v2h5V9h5v2h5V9h4v5" />
          <path d="M34 14l-3 3H14l-3-3" />
          <path d="M31 17v12.5H14V17" />
          <path d="M31 29.5l1.5 2.5h-20l1.5-2.5" />
          <path d="M11 14h23" fill="none" stroke={palette.accent} strokeWidth={1.1} />
          {!isWhite && (
            <>
              <path d="M14 17h17" fill="none" stroke={palette.accent} strokeWidth={1} />
              <path d="M14 29.5h17" fill="none" stroke={palette.accent} strokeWidth={1} />
              <path d="M12.5 32h20" fill="none" stroke={palette.accent} strokeWidth={1} />
            </>
          )}
        </g>
      )}

      {type === 'n' && (
        <g
          fill={palette.fill}
          stroke={palette.stroke}
          strokeWidth={palette.strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21" />
          <path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3" />
          <circle cx="9.5" cy="25.5" r="0.6" fill={palette.accent} stroke={palette.accent} />
          <ellipse
            cx="15"
            cy="15.5"
            rx="0.6"
            ry="1.5"
            transform="rotate(30 15 15.5)"
            fill={palette.accent}
            stroke={palette.accent}
          />
          {!isWhite && (
            <path
              d="M24.55 10.4l-.45 1.45.5.15c3.15 1 5.65 2.49 7.9 6.75S35.75 29.06 35.25 39l-.05.5h2.25l.05-.5c.5-10.06-.88-16.85-3.25-21.34-2.37-4.49-5.79-6.64-9.19-7.16l-.51-.1z"
              fill={palette.accent}
              stroke="none"
              opacity={0.4}
            />
          )}
        </g>
      )}

      {type === 'b' && (
        <g
          fill={palette.fill}
          stroke={palette.stroke}
          strokeWidth={palette.strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.354.49-2.323.47-3-.5 1.354-1.94 3-2 3-2z" />
          <path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z" />
          <circle cx="22.5" cy="8" r="2.5" />
          <path
            d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5"
            fill="none"
            stroke={palette.accent}
            strokeWidth={1.3}
          />
        </g>
      )}

      {type === 'q' && (
        <g
          fill={palette.fill}
          stroke={palette.stroke}
          strokeWidth={palette.strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="6" cy="12" r="2.5" />
          <circle cx="14" cy="9" r="2.5" />
          <circle cx="22.5" cy="8" r="2.5" />
          <circle cx="31" cy="9" r="2.5" />
          <circle cx="39" cy="12" r="2.5" />
          <path d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z" />
          <path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z" />
          <path
            d="M11.5 30c3.5-1 18.5-1 22 0M12 33.5c6-1 15-1 21 0"
            fill="none"
            stroke={palette.accent}
            strokeWidth={1.2}
          />
        </g>
      )}

      {type === 'k' && (
        <g
          fill={palette.fill}
          stroke={palette.stroke}
          strokeWidth={palette.strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M22.5 11.63V6M20 8h5" fill="none" stroke={palette.stroke} strokeWidth={1.8} />
          <path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" />
          <path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z" />
          <path
            d="M11.5 30c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0"
            fill="none"
            stroke={palette.accent}
            strokeWidth={1.2}
          />
        </g>
      )}
    </svg>
  );
};
