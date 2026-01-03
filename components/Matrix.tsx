import React from 'react';

interface MatrixProps {
  data: number[][];
  title?: string;
  labelsX?: string[];
  labelsY?: string[];
  highlightRow?: number;
  highlightCol?: number;
  showValues?: boolean;
  heatmap?: boolean; // If true, colorize background based on value 0-1
  scale?: number; // Visual scale multiplier
  className?: string;
}

export const Matrix: React.FC<MatrixProps> = ({
  data,
  title,
  labelsX,
  labelsY,
  highlightRow,
  highlightCol,
  showValues = true,
  heatmap = false,
  className = "",
}) => {
  // Simple helper for heatmap color
  const getColor = (val: number) => {
    if (!heatmap) return 'bg-white';
    // Assume normalized 0-1 for heatmap, or small integers
    // Using a purple scale
    const intensity = Math.min(Math.max(val, 0), 1);
    // Light purple to dark purple
    // approximate tailwind violet-100 to violet-600
    if (intensity < 0.1) return 'bg-slate-50';
    if (intensity < 0.3) return 'bg-violet-100';
    if (intensity < 0.5) return 'bg-violet-300';
    if (intensity < 0.7) return 'bg-violet-400';
    if (intensity < 0.9) return 'bg-violet-500 text-white';
    return 'bg-violet-600 text-white';
  };

  return (
    <div className={`flex flex-col items-center ${className}`}>
      {title && <h4 className="mb-2 text-sm font-semibold text-gray-500 uppercase tracking-wider">{title}</h4>}
      
      <div className="flex">
        {/* Y Labels */}
        {labelsY && (
          <div className="flex flex-col justify-around mr-2 text-xs text-gray-400 font-mono">
            {labelsY.map((l, i) => (
              <div key={i} className="h-10 flex items-center justify-end pr-2">{l}</div>
            ))}
          </div>
        )}

        <div className="flex flex-col border border-gray-300 rounded shadow-sm overflow-hidden bg-white">
          {data.map((row, i) => (
            <div key={i} className="flex">
              {row.map((val, j) => (
                <div
                  key={`${i}-${j}`}
                  className={`
                    w-12 h-10 flex items-center justify-center text-xs font-mono transition-colors duration-300 border-b border-r border-gray-100 last:border-r-0
                    ${getColor(val)}
                    ${highlightRow === i ? 'ring-2 ring-blue-500 z-10' : ''}
                    ${highlightCol === j ? 'ring-2 ring-pink-500 z-10' : ''}
                  `}
                  title={`[${i},${j}] = ${val.toFixed(2)}`}
                >
                  {showValues ? val.toFixed(1) : ''}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
      
      {/* X Labels */}
      {labelsX && (
        <div className="flex justify-around ml-8 mt-1 text-xs text-gray-400 font-mono w-full pl-2">
          {labelsX.map((l, i) => (
            <div key={i} className="w-12 text-center">{l}</div>
          ))}
        </div>
      )}
    </div>
  );
};
