import React, { useState } from 'react';
import { ArrowDown, Database, Lightbulb } from 'lucide-react';
import { LatexRenderer } from './LatexRenderer';
import { TextWithMath } from './TextWithMath';

export const EmbeddingsView: React.FC = () => {
  const [text, setText] = useState("AI learns");
  
  const tokens = text.split(' ').filter(t => t.length > 0);
  
  const getVector = (str: string) => {
    const seed = str.charCodeAt(0) || 0;
    return [
      (seed % 10) / 10,
      ((seed * 2) % 10) / 10,
      ((seed * 3) % 10) / 10,
      ((seed * 5) % 10) / 10
    ];
  };

  return (
    <div className="p-8 max-w-5xl mx-auto h-full overflow-y-auto">
      <h2 className="text-3xl font-bold mb-6 text-gray-800">输入嵌入 (Input Embeddings)</h2>
      
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-8">
        <h3 className="font-bold text-lg mb-3 flex items-center gap-2 text-indigo-600">
          <Lightbulb size={20} /> 核心概念：为什么需要 Embedding?
        </h3>
        <p className="text-gray-600 leading-relaxed mb-4">
          计算机无法直接理解 "Apple" 或 "King" 这样的字符串。我们需要将它们转化为数字。
          最简单的方法是 <b>One-Hot 编码</b>（例如：Apple=[1,0,0], Banana=[0,1,0]），但这种方法有两个致命缺点：
        </p>
        <ul className="list-disc list-inside text-gray-600 mb-4 space-y-1 pl-4">
          <li><b>稀疏性：</b> 如果词表有 50,000 个词，向量维度就是 50,000，且绝大多数位置是 0，极其浪费空间。</li>
          <li><b>无语义关联：</b> <TextWithMath text={String.raw`在 One-Hot 空间中，'Apple' 和 'Orange' 的距离与 'Apple' 和 'Car' 的距离是一样的（都是 $\sqrt{2}$），模型无法知道前两者更相似。`} /></li>
        </ul>
        <p className="text-gray-600 leading-relaxed">
          <b>Embedding (词嵌入)</b> 解决了这个问题。它将每个词映射到一个低维（如 512 维）、稠密的向量空间。
          在这个空间中，<b>语义相似的词在几何距离上更接近</b>。例如：
        </p>
        <div className="my-4 p-4 bg-gray-50 rounded border border-gray-100 text-center">
          <LatexRenderer formula={String.raw`\text{King} - \text{Man} + \text{Woman} \approx \text{Queen}`} block />
        </div>
      </div>

      <div className="flex flex-col items-center gap-8 bg-white p-8 rounded-2xl shadow-lg border border-gray-100">
        
        {/* Input */}
        <div className="w-full max-w-md">
          <label className="block text-sm font-medium text-gray-700 mb-2">尝试输入文本：</label>
          <input 
            type="text" 
            value={text} 
            onChange={(e) => setText(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition"
            placeholder="输入单词..."
          />
        </div>

        <ArrowDown className="text-gray-400" />

        <div className="flex flex-col items-center gap-2">
           <div className="flex items-center gap-3 px-6 py-3 bg-indigo-50 text-indigo-800 rounded-full border border-indigo-100 shadow-sm">
             <Database size={18} /> 
             <span className="font-semibold">Embedding 查找表 (Weights)</span>
           </div>
           <span className="text-xs text-gray-400">形状: [词表大小, d_model]</span>
        </div>

        <ArrowDown className="text-gray-400" />

        {/* Vectors */}
        <div className="flex gap-6 overflow-x-auto p-4 w-full justify-center min-h-[160px]">
          {tokens.map((token, i) => {
            const vec = getVector(token);
            return (
              <div key={i} className="flex flex-col items-center animate-in slide-in-from-bottom-4 duration-500" style={{animationDelay: `${i*100}ms`}}>
                 <div className="mb-2 font-bold text-gray-700 text-sm bg-gray-100 px-3 py-1 rounded-full">"{token}"</div>
                 <div className="bg-white border border-gray-300 rounded-lg shadow-md p-2 flex flex-col gap-1 w-20">
                   {vec.map((v, j) => (
                     <div key={j} className="h-6 flex items-center justify-center text-[10px] font-mono rounded relative overflow-hidden group border border-indigo-100">
                       <div 
                        className="absolute left-0 top-0 bottom-0 bg-indigo-500 transition-all duration-300" 
                        style={{width: `${v * 100}%`, opacity: 0.2 + (v * 0.5)}} 
                       />
                       <span className="relative z-10 text-gray-700 group-hover:font-bold">{v.toFixed(2)}</span>
                     </div>
                   ))}
                   <div className="text-center text-xs text-gray-400 mt-1">⋮</div>
                   <div className="text-center text-[10px] text-gray-400">d=512</div>
                 </div>
              </div>
            )
          })}
        </div>
        
        <p className="text-sm text-gray-500 mt-4 text-center max-w-lg">
          注意：在上图中，每个词都被转换成了一个数值向量。这个向量就是模型理解该单词的“身份证”。
          在后续的所有层中，模型处理的都是这些向量，而不是单词本身。
        </p>
      </div>
    </div>
  );
};