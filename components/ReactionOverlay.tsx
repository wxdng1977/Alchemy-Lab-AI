import React from 'react';
import { ReactionResult } from '../types';
import { X, CheckCircle, AlertTriangle, Atom, FlaskConical } from 'lucide-react';

interface Props {
  result: ReactionResult | null;
  onClose: () => void;
  visible: boolean;
}

const ReactionOverlay: React.FC<Props> = ({ result, onClose, visible }) => {
  if (!visible || !result) return null;

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-300">
      <div className="bg-gray-800 border border-gray-700 rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden transform transition-all scale-100">
        
        {/* Header */}
        <div className={`p-6 text-center ${result.success ? 'bg-gradient-to-r from-green-900 to-emerald-900' : 'bg-gradient-to-r from-red-900 to-orange-900'}`}>
          <div className="flex justify-center mb-4">
            {result.success ? (
              <div className="p-4 bg-green-500/20 rounded-full ring-4 ring-green-500/10">
                <FlaskConical className="w-12 h-12 text-green-400" />
              </div>
            ) : (
              <div className="p-4 bg-red-500/20 rounded-full ring-4 ring-red-500/10">
                <X className="w-12 h-12 text-red-400" />
              </div>
            )}
          </div>
          <h2 className="text-3xl font-bold text-white mb-1">
            {result.success ? result.compoundName : '反应失败'}
          </h2>
          {result.formula && (
            <p className="text-xl text-gray-300 font-mono tracking-wider">{result.formula}</p>
          )}
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          <div className="bg-gray-900/50 p-4 rounded-xl border border-gray-700">
            <h3 className="text-sm uppercase text-gray-500 font-bold mb-2 tracking-wider">分析</h3>
            <p className="text-gray-200 leading-relaxed">
              {result.description}
            </p>
          </div>

          {result.equation && (
            <div className="bg-gray-900/50 p-4 rounded-xl border border-gray-700">
              <h3 className="text-sm uppercase text-gray-500 font-bold mb-2 tracking-wider">化学方程式</h3>
              <p className="text-emerald-400 font-mono text-lg text-center">
                {result.equation}
              </p>
            </div>
          )}

          {result.hazards && result.hazards.length > 0 && (
            <div className="flex items-start gap-3 p-3 bg-yellow-900/20 border border-yellow-700/50 rounded-lg">
              <AlertTriangle className="w-5 h-5 text-yellow-500 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-yellow-500 text-sm">危险警示：</span>
                <span className="text-yellow-200/80 text-sm">{result.hazards.join(', ')}</span>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-gray-900/80 flex justify-center">
          <button 
            onClick={onClose}
            className="px-8 py-2.5 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-medium transition-colors"
          >
            开始新实验
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReactionOverlay;