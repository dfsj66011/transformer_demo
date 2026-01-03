import React, { useEffect, useState } from 'react';

declare global {
  interface Window {
    katex: any;
  }
}

interface LatexProps {
  formula: string;
  block?: boolean;
  className?: string;
}

export const LatexRenderer: React.FC<LatexProps> = ({ formula, block = false, className = '' }) => {
  const [html, setHtml] = useState<string>(formula);
  const [isRendered, setIsRendered] = useState(false);

  useEffect(() => {
    let mounted = true;
    let interval: any = null;

    const render = () => {
      if (window.katex) {
        try {
          // output: undefined lets KaTeX decide (usually htmlAndMathml), which is safer if CSS fails
          const result = window.katex.renderToString(formula, {
            throwOnError: false,
            displayMode: block,
            strict: false,
            trust: true,
          });
          if (mounted) {
            setHtml(result);
            setIsRendered(true);
          }
        } catch (e) {
          console.error("KaTeX render error:", e);
          // If error, keep displaying raw formula, but maybe stylize it
          if (mounted) setHtml(formula);
        }
        return true;
      }
      return false;
    };

    // Attempt 1: Render immediately
    if (!render()) {
      // Attempt 2: Poll for library (up to 10 seconds to handle slow networks)
      let attempts = 0;
      interval = setInterval(() => {
        attempts++;
        if (render() || attempts > 100) {
          clearInterval(interval);
        }
      }, 100);
      
      // Safety net: Check if we need to manually inject script (last resort)
      if (attempts === 0 && !document.querySelector('script[src*="katex.min.js"]')) {
         const script = document.createElement('script');
         script.src = "https://cdn.bootcdn.net/ajax/libs/KaTeX/0.16.9/katex.min.js";
         document.head.appendChild(script);
      }
    }

    return () => {
      mounted = false;
      if (interval) clearInterval(interval);
    };
  }, [formula, block]);

  if (!isRendered) {
    // While loading, display the formula source code in a nice monospace font
    // preventing layout shift or blank space
    return (
      <span className={`${className} font-mono text-sm text-gray-500 bg-gray-50 px-1 rounded border border-gray-100`}>
        {formula}
      </span>
    );
  }

  return (
    <span 
      className={`${className} ${block ? 'block my-3' : 'inline-block'}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};