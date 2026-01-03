import React, { useState } from 'react';
import { LatexRenderer } from './LatexRenderer';
import { TextWithMath } from './TextWithMath';
import { Lightbulb, Info } from 'lucide-react';

export const PositionalEncodingView: React.FC = () => {
  const [position, setPosition] = useState(1);
  const d_model = 16;
  const dimensions = Array.from({ length: d_model }, (_, i) => i);

  const getPE = (pos: number, i: number) => {
    const divTerm = Math.pow(10000, (2 * Math.floor(i / 2)) / d_model);
    if (i % 2 === 0) {
      return Math.sin(pos / divTerm);
    } else {
      return Math.cos(pos / divTerm);
    }
  };

  return (
    <div className="p-8 max-w-5xl mx-auto h-full overflow-y-auto">
      <h2 className="text-3xl font-bold mb-6 text-gray-800">位置编码 (Positional Encoding)</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
           <h3 className="font-bold text-lg mb-3 flex items-center gap-2 text-pink-600">
            <Info size={20} /> 为什么需要它？
          </h3>
          <p className="text-gray-600 text-sm leading-relaxed mb-4">
            Transformer 抛弃了 RNN 的循环结构，改为并行处理所有单词。这对效率提升巨大，但也带来了一个副作用：<b>模型失去了对顺序的感知</b>。
          </p>
          <p className="text-gray-600 text-sm leading-relaxed">
            对于 Transformer 来说，"Tom chases Jerry" 和 "Jerry chases Tom" 输入进去是一样的单词集合。
            为了解决这个问题，我们必须显式地将位置信息“加”到输入的 Embedding 向量中。
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
           <h3 className="font-bold text-lg mb-3 flex items-center gap-2 text-indigo-600">
            <Lightbulb size={20} /> 设计思路
          </h3>
          <p className="text-gray-600 text-sm leading-relaxed mb-4">
            为什么不直接用整数索引 [0, 1, 2...]？
            <br/>❌ 这种数值会随着句子变长而无限增大，导致数值不稳定。
          </p>
          <p className="text-gray-600 text-sm leading-relaxed">
            <TextWithMath text={String.raw`Transformer 作者提出了一种基于<b>正弦和余弦函数</b>的编码方式。这种方式生成的数值被限制在 $[-1, 1]$ 之间，且对于任何固定的偏移量 $k$，位置 $pos+k$ 的编码可以表示为位置 $pos$ 编码的线性函数。这意味着模型可以轻松学习到相对位置关系。`} />
          </p>
        </div>
      </div>

      <div className="bg-gray-50 p-6 rounded-xl border border-gray-200 mb-8 flex flex-col items-center">
         <div className="mb-2 font-mono text-sm text-gray-500">数学公式</div>
         <div className="flex flex-col md:flex-row gap-8 items-center">
            <LatexRenderer formula={String.raw`PE_{(pos, 2i)} = \sin(pos / 10000^{2i/d_{model}})`} block />
            <LatexRenderer formula={String.raw`PE_{(pos, 2i+1)} = \cos(pos / 10000^{2i/d_{model}})`} block />
         </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 flex flex-col gap-8">
        
        {/* Controls */}
        <div className="flex flex-col gap-2">
          <div className="flex justify-between items-end">
            <label className="font-bold text-gray-700 text-lg">调整单词位置 (pos): <span className="text-indigo-600 font-mono text-2xl">{position}</span></label>
            <span className="text-sm text-gray-400">滑动查看不同位置的编码变化</span>
          </div>
          <input 
            type="range" 
            min="0" 
            max="100" 
            value={position} 
            onChange={e => setPosition(parseInt(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
          />
        </div>

        {/* Visualization */}
        <div className="relative">
          <h3 className="font-bold text-gray-700 mb-4 flex justify-between">
            <span>位置向量可视化</span>
            <span className="text-xs font-normal text-gray-400 border border-gray-200 px-2 py-1 rounded">维度 d_model = {d_model}</span>
          </h3>
          
          <div className="flex items-end h-48 gap-1 border-b border-gray-300 pb-1 px-4 relative bg-slate-50 rounded-t-lg">
            {dimensions.map((dim) => {
              const val = getPE(position, dim);
              const heightPercent = (val + 1) / 2 * 100; // 0 to 100
              const isEven = dim % 2 === 0;
              
              return (
                <div key={dim} className="flex-1 flex flex-col justify-end items-center group relative h-full">
                  <div 
                    className={`w-3 h-3 rounded-full transition-all duration-300 shadow-sm z-10
                      ${isEven ? 'bg-indigo-500' : 'bg-pink-500'}
                    `}
                    style={{ marginBottom: `calc(${heightPercent}% - 6px)` }}
                  ></div>
                  <div 
                    className={`w-0.5 absolute bottom-0 transition-all duration-300 opacity-30
                      ${isEven ? 'bg-indigo-500' : 'bg-pink-500'}
                    `}
                    style={{ height: `${heightPercent}%` }}
                  ></div>
                  <div className="absolute bottom-1/2 w-full h-[1px] bg-gray-300 -z-0"></div>
                  <div className="absolute -top-10 bg-slate-800 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-20 shadow-lg">
                    <div className="font-bold">Dim {dim}</div>
                    <div>Value: {val.toFixed(3)}</div>
                    <div className="text-gray-300 italic">{isEven ? 'sin' : 'cos'}</div>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex justify-between text-xs text-gray-400 mt-2 font-mono px-4">
            <span>Dim 0 (高频/短波长)</span>
            <span>Dim {d_model - 1} (低频/长波长)</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm bg-blue-50 p-4 rounded-lg border border-blue-100">
           <div>
             <span className="block font-bold text-blue-800 mb-1">左侧维度 (高频)</span>
             <span className="text-blue-600 leading-snug">这些维度的正弦波变化非常快。当你微调位置滑块时，你会发现它们上下跳动得非常剧烈。它们负责捕捉精细的、局部的相对位置关系。</span>
           </div>
           <div>
             <span className="block font-bold text-blue-800 mb-1">右侧维度 (低频)</span>
             <span className="text-blue-600 leading-snug">这些维度的波长很长，变化非常缓慢。它们提供了宏观的位置信息，帮助模型理解长距离的依赖关系。</span>
           </div>
        </div>
      </div>
    </div>
  );
};