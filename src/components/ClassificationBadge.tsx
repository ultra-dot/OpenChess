import React from 'react';
import type { AppLanguage, MoveClassification } from '../types/chess';
import { CLASSIFICATION_META } from '../lib/gameReview';
import { translateClassification } from '../lib/i18n';

interface ClassificationBadgeProps {
  classification: MoveClassification;
  size?: 'xs' | 'sm' | 'md' | 'board';
  language?: AppLanguage;
  className?: string;
}

/**
 * Exact Chess.com circular SVG move classification badges:
 * Brilliant (!!), Great (!), Best (★), Excellent (✓), Good (✓),
 * Book (open book), Inaccuracy (?!), Mistake (?), Miss (×), Blunder (??).
 */
export const ClassificationBadge: React.FC<ClassificationBadgeProps> = ({
  classification,
  size = 'sm',
  language = 'en',
  className = '',
}) => {
  const meta = CLASSIFICATION_META[classification];
  const label = translateClassification(classification, language);
  const sizeClass =
    size === 'xs'
      ? 'w-4 h-4'
      : size === 'sm'
      ? 'w-5 h-5'
      : size === 'md'
      ? 'w-6 h-6'
      : 'w-full h-full';

  return (
    <span
      className={`inline-flex items-center justify-center rounded-full shrink-0 select-none ${sizeClass} ${className}`}
      style={{ backgroundColor: meta.color, color: meta.textColor }}
      title={label}
      aria-label={label}
    >
      <svg viewBox="0 0 24 24" className="w-[74%] h-[74%]" fill="none" aria-hidden="true">
        {classification === 'brilliant' && (
          <text
            x="12"
            y="16.8"
            textAnchor="middle"
            fill="currentColor"
            fontSize="14"
            fontWeight="900"
            fontFamily="Nunito, sans-serif"
          >
            !!
          </text>
        )}

        {classification === 'great' && (
          <text
            x="12"
            y="17"
            textAnchor="middle"
            fill="currentColor"
            fontSize="15.5"
            fontWeight="900"
            fontFamily="Nunito, sans-serif"
          >
            !
          </text>
        )}

        {classification === 'best' && (
          <path
            d="M12 3.2L14.55 8.38L20.26 9.21L16.13 13.24L17.1 18.93L12 16.24L6.9 18.93L7.87 13.24L3.74 9.21L9.45 8.38L12 3.2Z"
            fill="currentColor"
          />
        )}

        {(classification === 'excellent' || classification === 'good') && (
          <path
            d="M5.5 12.5L10 17L18.5 7.5"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {classification === 'book' && (
          <path
            d="M4.5 7.2C6.8 6.4 9.6 6.6 12 8C14.4 6.6 17.2 6.4 19.5 7.2V17.4C17.2 16.6 14.4 16.8 12 18.2C9.6 16.8 6.8 16.6 4.5 17.4V7.2Z M12 8V18.2"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {classification === 'inaccuracy' && (
          <text
            x="12"
            y="16.8"
            textAnchor="middle"
            fill="currentColor"
            fontSize="13.5"
            fontWeight="900"
            fontFamily="Nunito, sans-serif"
          >
            ?!
          </text>
        )}

        {classification === 'mistake' && (
          <text
            x="12"
            y="17"
            textAnchor="middle"
            fill="currentColor"
            fontSize="15.5"
            fontWeight="900"
            fontFamily="Nunito, sans-serif"
          >
            ?
          </text>
        )}

        {classification === 'miss' && (
          <path
            d="M6.5 6.5L17.5 17.5M17.5 6.5L6.5 17.5"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          />
        )}

        {classification === 'blunder' && (
          <text
            x="12"
            y="16.8"
            textAnchor="middle"
            fill="currentColor"
            fontSize="13"
            fontWeight="900"
            fontFamily="Nunito, sans-serif"
          >
            ??
          </text>
        )}
      </svg>
    </span>
  );
};
