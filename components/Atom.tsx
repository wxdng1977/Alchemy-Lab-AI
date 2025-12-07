import React from 'react';
import { ElementData } from '../types';

interface AtomProps {
  data: ElementData;
  x: number;
  y: number;
  // Removed isReacting prop as position is now controlled via x/y directly
  onRemove: () => void;
}

const Atom: React.FC<AtomProps> = ({ data, x, y, onRemove }) => {
  // Create a 3D sphere look using radial gradient
  // We use the CPK color as the base, and make a gradient to a darker shade
  const backgroundStyle = {
    background: `radial-gradient(circle at 35% 35%, ${data.cpkColor}, #000)`,
    boxShadow: `0 4px 10px rgba(0,0,0,0.5), inset -2px -2px 10px rgba(0,0,0,0.5)`
  };

  const style: React.CSSProperties = {
    left: `${x}%`,
    top: `${y}%`,
    transform: 'translate(-50%, -50%)',
    // Faster transition for better performance feel (0.5s instead of 1s)
    transition: 'left 0.6s cubic-bezier(0.34, 1.56, 0.64, 1), top 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)',
    ...backgroundStyle
  };

  return (
    <div 
      className="absolute w-14 h-14 rounded-full flex items-center justify-center cursor-pointer group z-20 select-none hover:scale-110 transition-transform duration-200"
      style={style}
      onClick={(e) => {
        e.stopPropagation();
        onRemove();
      }}
      title={`点击移除 ${data.name}`}
    >
      {/* Glossy reflection for 3D effect */}
      <div className="absolute top-2 left-3 w-4 h-2 bg-white/30 rounded-full blur-[2px] transform -rotate-45"></div>
      
      {/* Symbol */}
      <span className="font-bold text-lg text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]">
        {data.symbol}
      </span>
      
      {/* Atomic Number */}
      <span className="absolute -bottom-1 -right-1 bg-gray-900/80 text-white text-[10px] px-1.5 py-0.5 rounded-full border border-gray-600 shadow-sm backdrop-blur-sm">
        {data.number}
      </span>
    </div>
  );
};

export default Atom;