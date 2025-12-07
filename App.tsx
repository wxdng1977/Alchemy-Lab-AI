import React, { useState, useRef, useCallback, useEffect } from 'react';
import { ELEMENTS, CATEGORY_COLORS } from './constants';
import { ElementData, AtomInstance, ReactionResult } from './types';
import Atom from './components/Atom';
import ReactionOverlay from './components/ReactionOverlay';
import { predictReaction } from './services/geminiService';
import { FlaskConical, Trash2, Zap, Beaker, Info, History } from 'lucide-react';

const App: React.FC = () => {
  const [atoms, setAtoms] = useState<AtomInstance[]>([]);
  const [status, setStatus] = useState<'idle' | 'reacting' | 'analyzing' | 'result'>('idle');
  const [result, setResult] = useState<ReactionResult | null>(null);
  const [history, setHistory] = useState<ReactionResult[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('全部');

  // Filter logic
  const uniqueCategories = ['全部', ...Array.from(new Set(ELEMENTS.map(e => e.category)))];
  const filteredElements = activeCategory === '全部' 
    ? ELEMENTS 
    : ELEMENTS.filter(e => e.category === activeCategory);

  const addAtom = (element: ElementData) => {
    if (status !== 'idle') return;
    
    if (atoms.length >= 10) {
      alert("反应室已满！");
      return;
    }

    const newAtom: AtomInstance = {
      id: Math.random().toString(36).substr(2, 9),
      element,
      // Initial random position
      x: 30 + Math.random() * 40,
      y: 30 + Math.random() * 40,
      delay: 0
    };
    setAtoms(prev => [...prev, newAtom]);
  };

  const removeAtom = (id: string) => {
    if (status !== 'idle') return;
    setAtoms(prev => prev.filter(a => a.id !== id));
  };

  const clearChamber = () => {
    if (status !== 'idle') return;
    setAtoms([]);
  };

  const handleReact = async () => {
    if (atoms.length < 2) return;
    
    // 1. Start visual bonding (Animations move atoms to center cluster)
    setStatus('reacting');
    
    // 2. Short wait for visual transition (speeded up to 600ms)
    setTimeout(async () => {
      setStatus('analyzing');
      
      try {
        const symbols = atoms.map(a => a.element.symbol);
        
        // 3. Parallel execution: Show analyzing visual state while fetching
        const reactionData = await predictReaction(symbols);
        
        setResult(reactionData);
        setStatus('result');
        
        if (reactionData.success) {
          setHistory(prev => [reactionData, ...prev]);
        }
      } catch (e) {
        // Fallback error handling
        setStatus('idle');
        alert("分析过程发生错误，请重试");
      }
    }, 600);
  };

  const resetExperiment = () => {
    setResult(null);
    setStatus('idle');
    setAtoms([]);
  };

  // --- Stick Model Visual Logic ---
  // Calculate positions for atoms based on current status
  const getAtomDisplayData = () => {
    const isClustered = status === 'reacting' || status === 'analyzing' || status === 'result';
    
    return atoms.map((atom, index) => {
      let x = atom.x;
      let y = atom.y;

      if (isClustered) {
        // Form a polygon/circle in the center
        const total = atoms.length;
        const radius = 12; // Percentage radius
        const angle = (index / total) * 2 * Math.PI - (Math.PI / 2); // Start from top
        x = 50 + radius * Math.cos(angle);
        y = 50 + radius * Math.sin(angle);
      }

      return { ...atom, x, y };
    });
  };

  const displayAtoms = getAtomDisplayData();

  return (
    <div className="flex h-screen w-full bg-gray-950 text-white overflow-hidden font-sans">
      {/* --- LEFT SIDEBAR --- */}
      <aside className="w-80 flex flex-col border-r border-gray-800 bg-gray-900/50 backdrop-blur-md">
        <div className="p-5 border-b border-gray-800">
          <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400 flex items-center gap-2">
            <FlaskConical className="text-blue-400" /> 炼金实验室
          </h1>
          <p className="text-xs text-gray-500 mt-1">选择元素加入反应室。</p>
        </div>
        
        {/* Category Filters */}
        <div className="px-4 py-3 overflow-x-auto whitespace-nowrap scrollbar-hide border-b border-gray-800 bg-gray-900/30">
          <div className="flex gap-2">
            {uniqueCategories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`text-xs px-3 py-1.5 rounded-full transition-all ${
                  activeCategory === cat 
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' 
                    : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Element List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          <div className="grid grid-cols-2 gap-3">
            {filteredElements.map(el => (
              <button
                key={el.symbol}
                onClick={() => addAtom(el)}
                disabled={status !== 'idle'}
                className={`relative p-3 rounded-xl border text-left transition-all hover:scale-105 active:scale-95 group ${
                  CATEGORY_COLORS[el.category] || 'bg-gray-800 border-gray-700'
                } ${status !== 'idle' ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <div className="flex justify-between items-start">
                  <span className="text-2xl font-bold">{el.symbol}</span>
                  <span className="text-xs opacity-70 font-mono">{el.number}</span>
                </div>
                <div className="text-xs truncate w-full mt-1 opacity-90">{el.name}</div>
                {/* Plus icon on hover */}
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 bg-black/40 rounded-xl transition-opacity">
                  <span className="text-white text-2xl font-light">+</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* --- MAIN CHAMBER --- */}
      <main className="flex-1 relative flex flex-col">
        {/* Header/Tools */}
        <header className="absolute top-0 left-0 right-0 p-6 flex justify-between items-start z-20 pointer-events-none">
          <div className="pointer-events-auto bg-gray-900/80 backdrop-blur-md rounded-2xl p-2 border border-gray-700 shadow-xl flex gap-2">
            <button 
              onClick={clearChamber}
              disabled={atoms.length === 0 || status !== 'idle'}
              className="p-3 text-red-400 hover:bg-red-500/10 rounded-xl transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
              title="清空反应室"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          </div>

          <div className="pointer-events-auto">
             <button
              onClick={handleReact}
              disabled={atoms.length < 2 || status !== 'idle'}
              className={`
                flex items-center gap-3 px-8 py-4 rounded-2xl font-bold text-lg shadow-2xl transition-all
                ${atoms.length >= 2 && status === 'idle'
                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 scale-100 hover:scale-105 shadow-blue-500/25' 
                  : 'bg-gray-800 text-gray-500 cursor-not-allowed grayscale'
                }
              `}
            >
              <Zap className={`w-5 h-5 ${atoms.length >= 2 ? 'animate-pulse' : ''}`} />
              {status === 'analyzing' ? '分析中...' : '开始合成'}
            </button>
          </div>
        </header>

        {/* The Chamber (Canvas) */}
        <div className="flex-1 relative bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-gray-800 via-gray-950 to-black overflow-hidden select-none">
          
          {/* Background Grid */}
          <div className="absolute inset-0 opacity-20 pointer-events-none" 
               style={{ 
                 backgroundImage: 'radial-gradient(#4b5563 1px, transparent 1px)', 
                 backgroundSize: '40px 40px' 
               }}>
          </div>

          {/* Empty State Hint */}
          {atoms.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center text-gray-600 pointer-events-none">
              <div className="text-center">
                <Beaker className="w-24 h-24 mx-auto mb-4 opacity-20" />
                <p className="text-xl">反应室为空</p>
                <p className="text-sm mt-2">从左侧面板添加元素</p>
              </div>
            </div>
          )}

          {/* SVG Layer for "Sticks" (Bonds) */}
          {(status === 'reacting' || status === 'analyzing' || status === 'result') && (
            <svg className="absolute inset-0 w-full h-full pointer-events-none z-10">
              <defs>
                 <linearGradient id="bondGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="rgba(100,100,100,0)" />
                    <stop offset="20%" stopColor="rgba(200,200,200,0.5)" />
                    <stop offset="80%" stopColor="rgba(200,200,200,0.5)" />
                    <stop offset="100%" stopColor="rgba(100,100,100,0)" />
                 </linearGradient>
              </defs>
              {/* Draw bonds between all atoms to center or neighbours to simulate structure */}
              {displayAtoms.map((atom, i) => (
                <line 
                  key={`bond-${i}`}
                  x1={`${atom.x}%`} 
                  y1={`${atom.y}%`} 
                  x2="50%" 
                  y2="50%" 
                  stroke="url(#bondGradient)" 
                  strokeWidth="4" 
                  className="transition-all duration-1000 ease-out opacity-0 animate-fade-in"
                  style={{ opacity: status === 'analyzing' || status === 'result' ? 1 : 0 }}
                />
              ))}
              {/* Central Hub Node (optional visual anchor) */}
              <circle cx="50%" cy="50%" r="6" fill="white" fillOpacity="0.2" className={`transition-opacity duration-500 ${status === 'analyzing' ? 'opacity-100' : 'opacity-0'}`} />
            </svg>
          )}

          {/* Central Energy Core Effect */}
          {status !== 'idle' && (
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 pointer-events-none z-0">
               <div className={`absolute inset-0 bg-blue-500/10 rounded-full blur-3xl transition-all duration-500 ${status === 'reacting' ? 'scale-100 opacity-100' : 'scale-0 opacity-0'}`}></div>
               <div className={`absolute inset-0 bg-emerald-500/20 rounded-full blur-2xl animate-pulse-fast transition-all duration-300 ${status === 'analyzing' ? 'scale-75 opacity-100' : 'scale-0 opacity-0'}`}></div>
            </div>
          )}

          {/* Render Atoms (Balls) */}
          {displayAtoms.map((atom) => (
            <Atom
              key={atom.id}
              data={atom.element}
              x={atom.x}
              y={atom.y}
              onRemove={() => removeAtom(atom.id)}
            />
          ))}

          {/* Result Overlay */}
          <ReactionOverlay 
            result={result} 
            visible={status === 'result'} 
            onClose={resetExperiment} 
          />
        </div>
      </main>

      {/* --- RIGHT SIDEBAR --- */}
      <aside className="w-72 bg-gray-900 border-l border-gray-800 flex flex-col">
        <div className="p-5 border-b border-gray-800 flex items-center gap-2 text-gray-300">
           <History className="w-5 h-5" />
           <h2 className="font-semibold">发现日志</h2>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {history.length === 0 ? (
            <div className="text-center mt-10 text-gray-600 p-4">
              <Info className="w-10 h-10 mx-auto mb-2 opacity-50" />
              <p className="text-sm">成功的实验将显示在这里。</p>
            </div>
          ) : (
            history.map((item, idx) => (
              <div key={idx} className="bg-gray-800/50 rounded-xl p-4 border border-gray-700 hover:bg-gray-800 transition-colors">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-emerald-400">{item.compoundName}</h3>
                  <span className="text-xs bg-gray-700 px-2 py-1 rounded text-gray-300 font-mono">{item.formula}</span>
                </div>
                <p className="text-xs text-gray-400 line-clamp-3 leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))
          )}
        </div>
      </aside>
    </div>
  );
};

export default App;