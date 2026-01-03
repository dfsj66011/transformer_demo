import React, { useState } from 'react';
import { LatexRenderer } from './LatexRenderer';
import { TextWithMath } from './TextWithMath';
import { Brain, ArrowRight, ArrowUpRight, ArrowDownRight, Database, Zap } from 'lucide-react';

interface NeuronNodeProps {
  val: number;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
}

const NeuronNode: React.FC<NeuronNodeProps> = ({ val, label, size = 'md' }) => {
  const isActive = val > 0;
  const intensity = Math.min(Math.abs(val) * 0.8, 1);
  
  const bgClass = isActive ? `rgba(99, 102, 241, ${0.2 + intensity * 0.8})` : '#e2e8f0'; 
  const borderClass = isActive ? '2px solid #6366f1' : '2px solid #cbd5e1';
  
  const sizePx = size === 'sm' ? 24 : size === 'md' ? 32 : 40;

  return (
      <div className="flex items-center gap-2 transition-all duration-300">
          <div 
              className="rounded-full flex items-center justify-center font-mono text-[10px] text-slate-700 transition-all duration-300 shadow-sm"
              style={{
                  width: sizePx, 
                  height: sizePx, 
                  backgroundColor: bgClass,
                  border: borderClass,
                  transform: isActive ? 'scale(1.1)' : 'scale(1)'
              }}
          >
              {val.toFixed(1)}
          </div>
          {label && <span className="text-xs text-slate-400 font-mono">{label}</span>}
      </div>
  );
};

export const FeedForwardView: React.FC = () => {
  const [inputScale, setInputScale] = useState(1);
  const inputDim = 4;
  const hiddenDim = 8;
  
  const inputVector = Array.from({length: inputDim}, (_, i) => Math.sin(i * 1.5 + inputScale) * inputScale);
  
  const hiddenVectorRaw = Array.from({length: hiddenDim}, (_, i) => {
    return inputVector.reduce((acc, curr, idx) => acc + curr * Math.cos(i * idx + 1), 0);
  });

  const hiddenVectorRelu = hiddenVectorRaw.map(v => Math.max(0, v));

  const outputVector = Array.from({length: inputDim}, (_, i) => {
    return hiddenVectorRelu.reduce((acc, curr, idx) => acc + curr * Math.sin(i + idx), 0);
  });

  return (
    <div className="p-8 max-w-6xl mx-auto h-full overflow-y-auto">
      <h2 className="text-3xl font-bold mb-6 text-gray-800">前馈神经网络 (Feed-Forward Network)</h2>
      
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 mb-10">
        <div className="xl:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-200">
           <h3 className="font-bold text-lg mb-3 flex items-center gap-2 text-indigo-600">
             <Brain size={20} /> 思考与记忆 (Memory & Processing)
           </h3>
           <p className="text-gray-600 text-sm leading-relaxed mb-4">
             如果说 Attention 层是“观察”上下文，那么 Feed Forward 层就是“思考”和处理这些信息。
             它是一个<b>两层的全连接网络</b>，独立地应用于句子中的每一个位置。
           </p>
           <ul className="text-gray-600 text-sm leading-relaxed mb-4 list-disc list-inside space-y-2">
             <li>
               <b>升维 (Expansion):</b> <TextWithMath text={String.raw`输入向量首先被映射到一个更高维的空间（通常是 $4 \times d_{model}$）。就像把一个折叠的纸团展开，让特征更容易被区分。`} />
             </li>
             <li>
               <b>非线性激活 (Non-linearity):</b> <TextWithMath text={String.raw`ReLU 函数 ($\max(0, x)$) 过滤掉负值。这是神经网络拥有“智能”的关键，让它能拟合复杂的非线性关系。`} />
             </li>
             <li>
               <b>键值记忆 (Key-Value Memory):</b> 许多研究认为 FFN 存储了模型学到的事实知识。输入激活了特定的“神经元”（模式），从而提取出相应的信息。
             </li>
           </ul>
           <div className="bg-gray-50 p-3 rounded border border-gray-100 inline-block">
             <LatexRenderer formula={String.raw`\text{FFN}(x) = \max(0, xW_1 + b_1)W_2 + b_2`} />
           </div>
        </div>
        
        <div className="bg-gradient-to-br from-indigo-50 to-blue-50 p-6 rounded-xl border border-indigo-100 flex flex-col justify-center shadow-inner">
           <div className="flex items-center gap-2 text-indigo-900 font-bold mb-2">
             <Database size={18} /> 知识提取隐喻
           </div>
           <p className="text-sm text-indigo-700 leading-relaxed">
             想象你在读一本书。
             <br/>
             <b>Attention:</b> 帮你找到当前句子中需要关注的其他单词（例如指代关系）。
             <br/>
             <b>FFN:</b> 帮你理解单词背后的概念。当你看到“巴黎”时，FFN 激活了关于“法国首都”、“埃菲尔铁塔”等相关神经元。
           </p>
        </div>
      </div>

      {/* Visualizer */}
      <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-200 flex flex-col items-center">
        
        <div className="flex flex-col lg:flex-row items-center justify-center w-full gap-4 lg:gap-12 relative">
           
           {/* Step 1: Input */}
           <div className="flex flex-col items-center gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div className="font-bold text-gray-700 text-sm bg-white px-3 py-1 rounded-full shadow-sm border"><TextWithMath text={String.raw`输入 $x$`} /></div>
              <div className="flex flex-col gap-2">
                 {inputVector.map((v, i) => <NeuronNode key={i} val={v} size="md" />)}
              </div>
              <div className="text-xs text-gray-400 font-mono">dim: {inputDim}</div>
           </div>

           {/* Arrow 1 */}
           <div className="flex flex-col items-center text-gray-400 gap-1">
              <span className="text-xs font-mono">W1 (x4)</span>
              <div className="h-0.5 w-8 lg:w-16 bg-gray-300 relative">
                 <ArrowRight className="absolute -right-2 -top-3 text-gray-300" />
              </div>
              <span className="text-[10px] text-green-600 flex items-center gap-1"><ArrowUpRight size={10}/> 升维</span>
           </div>

           {/* Step 2: Hidden */}
           <div className="flex flex-col items-center gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200 relative overflow-hidden">
               {/* Background Hint */}
              <div className="absolute top-0 right-0 p-1 bg-indigo-100 rounded-bl-lg">
                <span className="text-[10px] text-indigo-600 font-bold px-1">ReLU 激活</span>
              </div>

              <div className="font-bold text-gray-700 text-sm bg-white px-3 py-1 rounded-full shadow-sm border mt-2">隐藏层 (Hidden)</div>
              
              <div className="flex gap-4">
                  <div className="flex flex-col gap-1.5">
                    {hiddenVectorRaw.map((raw, i) => {
                        const activated = raw > 0;
                        return (
                            <div key={i} className="flex items-center gap-2 h-8">
                                <div className={`w-1 h-full rounded-full ${activated ? 'bg-indigo-400' : 'bg-gray-200'}`}></div>
                                <div 
                                    className={`w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-mono transition-all duration-300 border-2
                                    ${activated ? 'bg-indigo-100 border-indigo-500 text-indigo-900 scale-105 shadow-md' : 'bg-gray-100 border-gray-300 text-gray-300 opacity-60'}
                                    `}
                                >
                                    {Math.max(0, raw).toFixed(1)}
                                </div>
                                {!activated && <span className="text-[8px] text-gray-300">0</span>}
                            </div>
                        )
                    })}
                  </div>
              </div>
              <div className="text-xs text-gray-400 font-mono">dim: {hiddenDim} (Wide)</div>
           </div>

           {/* Arrow 2 */}
           <div className="flex flex-col items-center text-gray-400 gap-1">
              <span className="text-xs font-mono">W2</span>
              <div className="h-0.5 w-8 lg:w-16 bg-gray-300 relative">
                 <ArrowRight className="absolute -right-2 -top-3 text-gray-300" />
              </div>
              <span className="text-[10px] text-orange-600 flex items-center gap-1"><ArrowDownRight size={10}/> 降维</span>
           </div>

           {/* Step 3: Output */}
           <div className="flex flex-col items-center gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div className="font-bold text-gray-700 text-sm bg-white px-3 py-1 rounded-full shadow-sm border"><TextWithMath text={String.raw`输出 $FFN(x)$`} /></div>
              <div className="flex flex-col gap-2">
                 {outputVector.map((v, i) => <NeuronNode key={i} val={v} size="md" />)}
              </div>
              <div className="text-xs text-gray-400 font-mono">dim: {inputDim}</div>
           </div>

        </div>

        {/* Interactive Controls */}
        <div className="mt-12 p-6 bg-white rounded-xl w-full max-w-lg border border-indigo-100 shadow-sm flex flex-col gap-4">
           <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 font-bold text-slate-700">
                  <Zap size={18} className="text-yellow-500"/>
                  输入信号强度
              </label>
              <span className="font-mono text-indigo-600 bg-indigo-50 px-2 py-1 rounded">{inputScale.toFixed(2)}</span>
           </div>
           
           <input 
              type="range" 
              min="0" 
              max="5" 
              step="0.1" 
              value={inputScale}
              onChange={e => setInputScale(parseFloat(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
           />
           
           <div className="text-xs text-slate-500 bg-slate-50 p-3 rounded border border-slate-100 leading-relaxed">
             <b>操作指南：</b> 拖动滑块改变输入向量。观察中间的 <b>隐藏层</b> 发生了什么？
             <br/>
             当数值变为负数时，它会被 ReLU 激活函数“关掉”（变灰/归零）。这种<b>选择性激活</b>使得网络能够处理复杂的信息组合，而不仅仅是简单的线性加减。
           </div>
        </div>

      </div>
    </div>
  );
};