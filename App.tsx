import React, { useState } from 'react';
import { 
  BookOpen, 
  Layers, 
  ArrowRightLeft, 
  BrainCircuit, 
  GitMerge, 
  Zap,
  Menu,
  X,
  PlayCircle
} from 'lucide-react';
import { MODULES } from './constants';
import { ModuleId } from './types';
import { EmbeddingsView } from './components/EmbeddingsView';
import { AttentionModule } from './components/AttentionModule';
import { FeedForwardView } from './components/FeedForwardView';
import { PositionalEncodingView } from './components/PositionalEncodingView';
import { AddNormView } from './components/AddNormView';

const IntroView = ({ onStart }: { onStart: () => void }) => (
  <div className="p-8 max-w-4xl mx-auto text-center h-full overflow-y-auto">
    <div className="mb-8 flex justify-center animate-in zoom-in duration-500">
      <div className="p-6 bg-indigo-50 rounded-full shadow-inner">
         <BrainCircuit size={80} className="text-indigo-600" />
      </div>
    </div>
    
    <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-6 tracking-tight">
      Transformer 架构图解
    </h1>
    
    <p className="text-xl text-gray-600 leading-relaxed mb-10 max-w-2xl mx-auto">
      彻底搞懂自然语言处理 (NLP) 领域的革命性架构。<br/>
      本互动指南将带你深入拆解 Google 于 2017 年提出的 <span className="text-indigo-600 font-semibold">"Attention Is All You Need"</span> 论文中的核心模块。
    </p>

    <button 
      onClick={onStart}
      className="inline-flex items-center gap-2 px-8 py-4 bg-indigo-600 text-white rounded-full font-bold text-lg hover:bg-indigo-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-1 mb-16"
    >
      <PlayCircle size={24} />
      开始探索
    </button>

    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-left">
      <div className="p-6 bg-white border border-gray-200 rounded-xl hover:border-indigo-300 transition-colors shadow-sm">
        <h3 className="font-bold text-lg mb-2 flex items-center gap-2 text-gray-800"><Layers size={20} className="text-blue-500"/> 模块化学习</h3>
        <p className="text-gray-500 text-sm">将复杂的模型拆解为 Embedding, Attention, FFN 等独立模块，逐个击破。</p>
      </div>
      <div className="p-6 bg-white border border-gray-200 rounded-xl hover:border-indigo-300 transition-colors shadow-sm">
        <h3 className="font-bold text-lg mb-2 flex items-center gap-2 text-gray-800"><Zap size={20} className="text-yellow-500"/> 交互式体验</h3>
        <p className="text-gray-500 text-sm">不再是枯燥的公式。通过调整参数、观察矩阵变化，直观感受数据在模型中的流动。</p>
      </div>
      <div className="p-6 bg-white border border-gray-200 rounded-xl hover:border-indigo-300 transition-colors shadow-sm">
        <h3 className="font-bold text-lg mb-2 flex items-center gap-2 text-gray-800"><BookOpen size={20} className="text-pink-500"/> 深度解析</h3>
        <p className="text-gray-500 text-sm">结合数学公式、代码实现与原理讲解，知其然更知其所以然。</p>
      </div>
    </div>
  </div>
);

const PlaceholderView = ({ title }: { title: string }) => (
  <div className="flex flex-col items-center justify-center h-full text-gray-400 p-8 text-center">
    <Layers size={48} className="mb-4 opacity-50" />
    <h2 className="text-2xl font-bold mb-2">{title}</h2>
    <p>该模块的可视化正在开发中。</p>
  </div>
);

// Map IDs to Icons
const Icons: Record<ModuleId, React.ReactNode> = {
  [ModuleId.INTRO]: <BookOpen size={20} />,
  [ModuleId.EMBEDDING]: <Layers size={20} />,
  [ModuleId.POS_ENCODING]: <ArrowRightLeft size={20} />,
  [ModuleId.ATTENTION]: <BrainCircuit size={20} />,
  [ModuleId.ADD_NORM]: <GitMerge size={20} />,
  [ModuleId.FEED_FORWARD]: <Zap size={20} />,
};

export default function App() {
  const [activeModule, setActiveModule] = useState<ModuleId>(ModuleId.INTRO);
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  const renderContent = () => {
    switch (activeModule) {
      case ModuleId.INTRO: return <IntroView onStart={() => setActiveModule(ModuleId.EMBEDDING)} />;
      case ModuleId.EMBEDDING: return <EmbeddingsView />;
      case ModuleId.POS_ENCODING: return <PositionalEncodingView />;
      case ModuleId.ATTENTION: return <AttentionModule />;
      case ModuleId.ADD_NORM: return <AddNormView />;
      case ModuleId.FEED_FORWARD: return <FeedForwardView />;
      default: return <PlaceholderView title={MODULES.find(m => m.id === activeModule)?.title || 'Module'} />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-50 font-sans text-slate-800">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-20 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-30 w-72 bg-white border-r border-gray-200 transform transition-transform duration-300 ease-in-out
        md:relative md:translate-x-0
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        flex flex-col h-full
      `}>
        <div className="p-6 border-b border-gray-100 flex justify-between items-center shrink-0">
           <div className="font-bold text-xl text-indigo-600 tracking-tight flex items-center gap-2">
             <BrainCircuit size={24} />
             Transformer<span className="text-gray-800">图解</span>
           </div>
           <button className="md:hidden text-gray-500 hover:text-gray-800" onClick={() => setSidebarOpen(false)}><X size={24} /></button>
        </div>
        
        <nav className="flex-1 overflow-y-auto p-4 space-y-2">
          {MODULES.map((module) => (
            <button
              key={module.id}
              onClick={() => {
                setActiveModule(module.id);
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-left group border border-transparent
                ${activeModule === module.id 
                  ? 'bg-indigo-50 text-indigo-700 border-indigo-100 shadow-sm' 
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}
              `}
            >
              <div className={`${activeModule === module.id ? 'text-indigo-600' : 'text-gray-400 group-hover:text-gray-600'}`}>
                {Icons[module.id]}
              </div>
              <div>
                <div className="font-semibold text-sm">{module.title}</div>
              </div>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-gray-100 text-xs text-center text-gray-400 shrink-0">
           Interactive AI Education &copy; 2024
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        {/* Mobile Header */}
        <header className="md:hidden bg-white border-b border-gray-200 p-4 flex items-center gap-4 shrink-0 z-10">
          <button onClick={() => setSidebarOpen(true)} className="text-gray-600">
            <Menu size={24} />
          </button>
          <span className="font-bold text-gray-800 truncate">
            {MODULES.find(m => m.id === activeModule)?.title}
          </span>
        </header>

        <div className="flex-1 overflow-y-auto relative bg-slate-50">
           {renderContent()}
        </div>
      </main>
    </div>
  );
}