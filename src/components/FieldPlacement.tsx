import React from 'react';
import { motion } from 'motion/react';
import { FieldPosition } from '../types';

interface FieldPlacementProps {
  fielding: FieldPosition[];
}

export const FieldPlacement: React.FC<FieldPlacementProps> = ({ fielding }) => {
  return (
    <div className="relative w-full aspect-square bg-green-900/20 rounded-full border-2 border-green-500/30 overflow-hidden backdrop-blur-sm">
      {/* Pitch */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-24 bg-orange-200/20 border border-orange-200/10 rounded-sm" />
      
      {/* Inner Circle (30 yard circle) */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2/3 h-2/3 border border-dashed border-white/20 rounded-full" />
      
      {/* Boundary */}
      <div className="absolute inset-2 border-2 border-white/10 rounded-full" />

      {/* Fielders */}
      {fielding.map((fielder) => {
        // Convert polar coordinates (angle, distance) to Cartesian (x, y)
        // angle 0 is top, distance 0 is center, 100 is boundary
        const rad = (fielder.angle - 90) * (Math.PI / 180);
        const x = 50 + (fielder.distance / 2) * Math.cos(rad);
        const y = 50 + (fielder.distance / 2) * Math.sin(rad);

        const isSpecial = fielder.id === 'wk' || fielder.id === 'bwl';
        
        return (
          <motion.div
            key={fielder.id}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -translate-x-1/2 -translate-y-1/2 group z-10"
            style={{ left: `${x}%`, top: `${y}%` }}
          >
            <div className={`w-3 h-3 rounded-full border border-white cursor-help ${isSpecial ? 'bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]' : 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]'}`} />
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 hidden group-hover:block whitespace-nowrap bg-black/80 text-[8px] text-white px-1.5 py-0.5 rounded border border-white/20 uppercase tracking-tighter z-20">
              {fielder.name}
            </div>
          </motion.div>
        );
      })}

      {/* Batsman Indicators */}
      <div className="absolute top-[40%] left-1/2 -translate-x-1/2 w-2 h-2 bg-orange-400 rounded-full shadow-[0_0_8px_rgba(251,146,60,0.5)]" />
      <div className="absolute bottom-[40%] left-1/2 -translate-x-1/2 w-2 h-2 bg-orange-400 rounded-full shadow-[0_0_8px_rgba(251,146,60,0.5)]" />
      
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-[10px] font-mono text-green-500/50 uppercase tracking-widest">
        Field Placement
      </div>
    </div>
  );
};
