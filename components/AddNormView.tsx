import React, { useState } from 'react';
import { LatexRenderer } from './LatexRenderer';
import { TextWithMath } from './TextWithMath';
import { PlusCircle, ArrowRight, ShieldCheck, Activity } from 'lucide-react';

export const AddNormView: React.FC = () => {
  const [inputVector] = useState([1.2, -0.5, 2.0, -1.0, 0.8]); 
  const [sublayerOutput, setSublayerOutput] = useState([0.5, 1.0, -0.5, 0.2, -0.3]); 
  
  const residualVector = inputVector.map((v, i) => v + sublayerOutput[i]);

  const mean = residualVector.reduce((a, b) => a + b, 0) / residualVector.length;
  const variance = residualVector.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / residualVector.length;
  const stdDev = Math.sqrt(variance);
  
  const normalizedVector = residualVector.map(v => (v - mean) / (stdDev + 0.00001));

  const randomize = () => {
    setSublayerOutput(sublayerOutput.map(() => Math.random() * 4 - 2));
  };

  const VectorBox = ({ data, title, color, subtitle }: { data: number[], title: string, color: string, subtitle?: string }) => (
    <div className={`p-3 md:p-4 rounded-xl border ${color} bg-opacity-10 bg-white flex flex-col items-center min-w-[100px] md:min-w-[120px] shadow-sm transition-all duration-300`}>
      <h4 className="font-bold text-xs md:text-sm mb-1 text-gray-700 whitespace-nowrap">{title}</h4>
      {subtitle && <span className="text-[10px] text-gray-500 mb-2">{subtitle}</span>}
      <div className="flex flex-col gap-1 w-full mt-2">
        {data.map((val, i) => (
          <div key={i} className="flex justify-between text-[10px] md:text-xs font-mono bg-white bg-opacity-60 px-2 py-1 rounded">
             <span className="text-gray-400">d{i}</span>
             <span className="font-bold text-gray-700">{val.toFixed(2)}</span>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="p-8 max-w-6xl mx-auto h-full overflow-y-auto">
      <h2 className="text-3xl font-bold mb-6 text-gray-800">残差连接与层归一化 (Add & Norm)</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
           <h3 className="font-bold text-base mb-2 flex items-center gap-2 text-indigo-600">
             <PlusCircle size={18} /> Add: 残差连接 (Residual Connection)
           </h3>
           <p className="text-sm text-gray-600 leading-relaxed mb-2">
             公式: <LatexRenderer formula={String.raw`x + \text{Sublayer}(x)`} />
           </p>
           <p className="text-sm text-gray-600 leading-relaxed">
             <TextWithMath text={String.raw`我们将子层（如 Attention）的输入 $x$ 直接加到输出上。这就像给信息开了一条“高速公路”。`} />
             <br/><b>作用：</b> 允许梯度直接流回前面的层，有效解决了深层网络中的<b>梯度消失</b>问题，让训练深层 Transformer 成为可能。
           </p>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
           <h3 className="font-bold text-base mb-2 flex items-center gap-2 text-green-600">
             <ShieldCheck size={18} /> Norm: 层归一化 (Layer Normalization)
           </h3>
           <p className="text-sm text-gray-600 leading-relaxed mb-2">
             公式: <LatexRenderer formula={String.raw`\frac{x - \mu}{\sigma}`} />
           </p>
           <p className="text-sm text-gray-600 leading-relaxed">
             <TextWithMath text={String.raw`我们计算每个样本向量的均值($\mu$)和标准差($\sigma$)，然后进行归一化。`} />
             <br/><b>作用：</b> 确保每层输入的分布稳定（均值为0，方差为1），加速训练收敛，防止数值在层层传递中剧烈波动。
           </p>
        </div>
      </div>

      <div className="bg-white p-6 md:p-8 rounded-2xl shadow-lg border border-gray-200 overflow-x-auto">
        <div className="flex flex-nowrap items-center justify-start md:justify-center gap-2 md:gap-4 min-w-max">
          
          <div className="flex flex-col items-center">
             <VectorBox data={inputVector} title="原始输入 x" color="border-gray-300" subtitle="来自上一层" />
             <div className="h-8 w-0.5 bg-gray-300 my-1 relative">
                <div className="absolute top-0 left-0 w-32 h-32 border-t-2 border-r-2 border-dashed border-gray-300 rounded-tr-3xl pointer-events-none hidden md:block" style={{ transform: 'translate(2px, 0)'}}></div>
             </div>
             <div className="relative group cursor-pointer" onClick={randomize} title="点击随机生成新的子层输出">
                <VectorBox data={sublayerOutput} title="子层输出" color="border-blue-300 bg-blue-50" subtitle="Sublayer(x)" />
                <div className="absolute -bottom-5 w-full text-center text-[10px] text-blue-500 animate-pulse cursor-pointer">👆 点击随机化</div>
             </div>
          </div>
          
          <ArrowRight className="text-gray-300" />
          
          <div className="flex flex-col items-center bg-purple-50 p-4 rounded-xl border border-purple-100">
             <div className="flex items-center gap-2 text-purple-800 font-bold mb-2">
               <PlusCircle size={16} /> Add
             </div>
             <VectorBox data={residualVector} title="残差结果" color="border-purple-300 bg-white" subtitle="x + Sublayer(x)" />
          </div>

          <ArrowRight className="text-gray-300" />
          
          <div className="bg-yellow-50 p-4 rounded-xl border border-yellow-200 text-xs text-yellow-800 w-32 md:w-40 flex flex-col justify-center h-48">
             <div className="font-bold mb-3 flex items-center gap-1"><Activity size={14}/> 计算统计量</div>
             <div className="space-y-2">
                <div className="flex justify-between border-b border-yellow-200 pb-1">
                    <span>Mean <LatexRenderer formula={String.raw`\mu`} className="ml-1"/></span> 
                    <span className="font-mono">{mean.toFixed(2)}</span>
                </div>
                <div className="flex justify-between border-b border-yellow-200 pb-1">
                    <span>Std <LatexRenderer formula={String.raw`\sigma`} className="ml-1"/></span> 
                    <span className="font-mono">{stdDev.toFixed(2)}</span>
                </div>
             </div>
             <div className="mt-3 text-[10px] text-yellow-600 text-center italic">
               (针对单个样本向量计算)
             </div>
          </div>

          <ArrowRight className="text-gray-300" />

          <div className="flex flex-col items-center bg-green-50 p-4 rounded-xl border border-green-100">
             <div className="flex items-center gap-2 text-green-800 font-bold mb-2">
               <ShieldCheck size={16} /> Norm
             </div>
             <VectorBox data={normalizedVector} title="最终输出" color="border-green-300 bg-white" subtitle="(x - μ) / σ" />
          </div>

        </div>
        
        <div className="mt-8 text-center text-gray-500 text-sm">
             <span className="font-bold">观察：</span>无论中间的"子层输出"数值变得多大（试着多次点击随机化），
             经过 Norm 之后的"最终输出"始终保持在较小的稳定范围内（通常在 -2 到 2 之间）。这就是归一化的魔力。
        </div>
      </div>
    </div>
  );
};