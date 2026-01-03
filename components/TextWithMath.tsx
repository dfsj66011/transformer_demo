import React from 'react';
import { LatexRenderer } from './LatexRenderer';

interface Props {
  text: string;
  className?: string;
}

/**
 * Renders text containing LaTeX formulas wrapped in $.
 * Example: "The mean is $\mu$."
 */
export const TextWithMath: React.FC<Props> = ({ text, className = '' }) => {
  if (!text) return null;
  
  // Split by $...$
  // The regex /(\$[^\$]+\$)/g captures the delimiters and the content
  const parts = text.split(/(\$[^\$]+\$)/g);

  return (
    <span className={className}>
      {parts.map((part, i) => {
        if (part.startsWith('$') && part.endsWith('$')) {
          // Remove delimiters
          const formula = part.slice(1, -1);
          return <LatexRenderer key={i} formula={formula} />;
        }
        return <span key={i}>{part}</span>;
      })}
    </span>
  );
};