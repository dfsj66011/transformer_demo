import React, { useState, useMemo } from 'react';
import { Matrix } from './Matrix';
import { LatexRenderer } from './LatexRenderer';
import { TextWithMath } from './TextWithMath';
import { ATTENTION_CODE, ATTENTION_STEPS } from '../constants';
import { ChevronRight, ChevronLeft } from 'lucide-react';

const TOKENS = ["The", "cat", "sits"];
const MODEL_DIM = 2; // Reduced dimension for Q,K,V visual

// Matrix math helpers
const matMul = (a: number[][], b: number[][]): number[][] => {
  const result = Array(a.length).fill(0).map(() => Array(b[0].length).fill(0));
  for (let r = 0; r < a.length; r++) {
    for (let c = 0; c < b[0].length; c++) {
      for (let i = 0; i < b.length; i++) {
        result[r][c] += a[r][i] * b[i][c];
      }
    }
  }
  return result;
};

const transpose = (m: number[][]) => m[0].map((_, i) => m.map(row => row[i]));

const softmax = (matrix: number[][]): number[][] => {
  return matrix.map(row => {
    const exps = row.map(Math.exp);
    const sum = exps.reduce((a, b) => a + b, 0);
    return exps.map(e => e / sum);
  });
};

const scale = (m: number[][], factor: number) => m.map(r => r.map(v => v * factor));

export const AttentionModule: React.FC = () => {
  const [step, setStep] = useState(0);
  // Initial simplified embeddings (3 tokens, 4 dim)
  const [inputs] = useState<number[][]>([
    [1.0, 0.2, 0.5, 0.0],
    [0.1, 1.0, 0.3, 0.1],
    [0.2, 0.1, 0.8, 0.9]
  ]);

  // Weights (Simplified for demo)
  const [WQ] = useState<number[][]>([[1, 0], [0, 1], [0.5, 0.5], [0, 0]]);
  const [WK] = useState<number[][]>([[1, 0], [0.5, 0.5], [0, 1], [0, 0]]);
  const [WV] = useState<number[][]>([[1, 1], [0, 1], [1, 0], [0.5, 0.5]]);

  // Derived Values calculated on fly
  const Q = useMemo(() => matMul(inputs, WQ), [inputs, WQ]);
  const K = useMemo(() => matMul(inputs, WK), [inputs, WK]);
  const V = useMemo(() => matMul(inputs, WV), [inputs, WV]);
  
  const KT = useMemo(() => transpose(K), [K]);
  const scoresRaw = useMemo(() => matMul(Q, KT), [Q, KT]);
  const scoresScaled = useMemo(() => scale(scoresRaw, 1/Math.sqrt(MODEL_DIM)), [scoresRaw]);
  const attentionWeights = useMemo(() => softmax(scoresScaled), [scoresScaled]);
  const output = useMemo(() => matMul(attentionWeights, V), [attentionWeights, V]);

  const nextStep = () => setStep(s => Math.min(s + 1, 4));
  const prevStep = () => setStep(s => Math.max(s - 1, 0));

  return (
    <div className="flex flex-col h-full w-full max-w-6xl mx-auto p-4 gap-6">
      
      {/* Header / Controls */}
      <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-gray-100">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">自注意力机制 (Self-Attention)</h2>
          <p className="text-gray-500 text-sm">交互式演示 Scaled Dot-Product Attention 的计算过程。</p>
        </div>
        <div className="flex gap-2">
          <button onClick={prevStep} disabled={step === 0} className="p-2 hover:bg-gray-100 rounded disabled:opacity-30">
            <ChevronLeft size={24} />
          </button>
          <div className="px-4 py-2 bg-indigo-50 text-indigo-700 font-mono rounded font-bold min-w-[100px] text-center">
            Step {step + 1}/5
          </div>
          <button onClick={nextStep} disabled={step === 4} className="p-2 hover:bg-gray-100 rounded disabled:opacity-30">
            <ChevronRight size={24} />
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-0">
        
        {/* Left: Visualization Area */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 p-6 overflow-y-auto relative min-h-[500px]">
          
          {/* Step 0: Inputs */}
          <div className={`transition-opacity duration-500 ${step >= 0 ? 'opacity-100' : 'opacity-30 blur-sm'}`}>
            <div className="flex gap-8 mb-12 justify-center">
              <Matrix data={inputs} title="输入矩阵 (X)" labelsY={TOKENS} className="scale-100" />
              {step >= 1 && (
                <div className="flex flex-col justify-center space-y-2">
                  <div className="text-xs text-gray-400 font-mono">× 权重矩阵</div>
                  <div className="w-8 h-8 border-t-2 border-r-2 border-gray-300 rotate-45 transform"></div>
                </div>
              )}
            </div>
          </div>

          {/* Step 1: Projections */}
          {step >= 1 && (
            <div className="grid grid-cols-3 gap-4 mb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
              <Matrix data={Q} title="Query (Q)" labelsY={TOKENS} heatmap />
              <Matrix data={K} title="Key (K)" labelsY={TOKENS} heatmap />
              <Matrix data={V} title="Value (V)" labelsY={TOKENS} heatmap />
            </div>
          )}

          {/* Step 2 & 3: Scores & Softmax */}
          {step >= 2 && (
            <div className="flex flex-col items-center mb-12 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
              <div className="flex items-center gap-4">
                 <div className="text-sm font-bold text-gray-500">Q</div>
                 <span className="text-xl">×</span>
                 <div className="text-sm font-bold text-gray-500"><LatexRenderer formula={String.raw`K^T`} /></div>
                 <span className="text-xl">=</span>
                 <Matrix 
                    data={step === 2 ? scoresRaw : attentionWeights} 
                    title={step === 2 ? "原始分数 (Scores)" : "注意力权重 (Softmax)"} 
                    labelsX={TOKENS} 
                    labelsY={TOKENS} 
                    heatmap 
                    showValues 
                  />
              </div>
              <p className="text-xs text-gray-400 max-w-md text-center">
                {step === 2 
                  ? "点积表示 Query 和 Key 向量之间的相似度。" 
                  : "Softmax 将分数归一化，使其每行的和为 1.0 (概率分布)。"}
              </p>
            </div>
          )}

          {/* Step 4: Output */}
          {step === 4 && (
            <div className="flex justify-center animate-in zoom-in duration-500">
               <div className="flex items-center gap-6 p-4 bg-indigo-50 rounded-xl border border-indigo-100">
                  <div className="text-center">
                    <div className="font-bold text-indigo-800 mb-2">注意力权重</div>
                    <Matrix data={attentionWeights} heatmap scale={0.8} />
                  </div>
                  <span className="text-2xl text-indigo-300">×</span>
                  <div className="text-center">
                    <div className="font-bold text-indigo-800 mb-2">值矩阵 (V)</div>
                    <Matrix data={V} heatmap scale={0.8} />
                  </div>
                  <span className="text-2xl text-indigo-800">=</span>
                  <div className="text-center">
                    <div className="font-bold text-indigo-800 mb-2">Z (输出)</div>
                    <Matrix data={output} heatmap showValues />
                  </div>
               </div>
            </div>
          )}
        </div>

        {/* Right: Explanation & Code */}
        <div className="flex flex-col gap-4 h-full">
          {/* Theory Card */}
          <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
            <h3 className="font-bold text-lg text-primary mb-2">{ATTENTION_STEPS[step].title}</h3>
            <div className="text-gray-600 text-sm mb-4 leading-relaxed">
              <TextWithMath text={ATTENTION_STEPS[step].description} />
            </div>
            {ATTENTION_STEPS[step].latex && (
              <div className="bg-gray-50 p-3 rounded border border-gray-200 text-center overflow-x-auto">
                <LatexRenderer formula={ATTENTION_STEPS[step].latex} block />
              </div>
            )}
          </div>

          {/* Code Card */}
          <div className="bg-slate-900 text-slate-300 p-4 rounded-xl flex-1 overflow-auto font-mono text-xs shadow-inner">
             <div className="flex items-center justify-between mb-2 border-b border-slate-700 pb-2">
               <span className="font-bold text-slate-100">Python 伪代码</span>
               <div className="flex gap-1">
                 <div className="w-2 h-2 rounded-full bg-red-500"></div>
                 <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                 <div className="w-2 h-2 rounded-full bg-green-500"></div>
               </div>
             </div>
             <pre className="whitespace-pre-wrap leading-relaxed">
               {ATTENTION_CODE.split('\n').map((line, i) => {
                 // Simple highlighting based on step
                 let highlight = false;
                 if (step === 2 && line.includes("matmul_qk")) highlight = true;
                 if (step === 3 && (line.includes("softmax") || line.includes("sqrt"))) highlight = true;
                 if (step === 4 && line.includes("output =")) highlight = true;
                 
                 return (
                   <div key={i} className={`${highlight ? 'bg-indigo-900/50 text-indigo-200 font-bold -mx-4 px-4' : ''}`}>
                     {line}
                   </div>
                 );
               })}
             </pre>
          </div>
        </div>

      </div>
    </div>
  );
};