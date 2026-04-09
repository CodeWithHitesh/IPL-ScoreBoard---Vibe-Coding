import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { WagonWheelPoint } from '../types';

interface WagonWheelProps {
  points: WagonWheelPoint[];
}

export const WagonWheel: React.FC<WagonWheelProps> = ({ points }) => {
  const [hoveredPoint, setHoveredPoint] = useState<WagonWheelPoint | null>(null);

  return (
    <div className="relative w-full aspect-square bg-slate-900/50 rounded-full border-2 border-slate-800 overflow-visible backdrop-blur-sm">
      {/* Pitch */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-20 bg-slate-800/50 border border-slate-700 rounded-sm z-0" />
      
      {/* Boundary */}
      <div className="absolute inset-2 border border-slate-800 rounded-full pointer-events-none" />
      
      {/* Sectors */}
      {[0, 45, 90, 135, 180, 225, 270, 315].map(deg => (
        <div 
          key={deg}
          className="absolute top-1/2 left-1/2 w-full h-[1px] bg-slate-800/20 origin-left pointer-events-none"
          style={{ transform: `rotate(${deg}deg)` }}
        />
      ))}

      {/* Scoring Shots */}
      {points.map((point, i) => {
        const rad = (point.angle - 90) * (Math.PI / 180);
        const x = 50 + (point.distance / 2) * Math.cos(rad);
        const y = 50 + (point.distance / 2) * Math.sin(rad);

        const color = point.runs === 6 ? '#f97316' : point.runs === 4 ? '#22c55e' : '#94a3b8';

        return (
          <div key={i} className="absolute inset-0 z-10">
            {/* Line from center to point */}
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              className="absolute top-1/2 left-1/2 h-[2px] origin-left pointer-events-none"
              style={{ 
                width: `${point.distance / 2}%`, 
                rotate: `${point.angle - 90}deg`,
                backgroundColor: color,
                opacity: hoveredPoint === point ? 1 : 0.6,
                boxShadow: hoveredPoint === point ? `0 0 12px ${color}` : `0 0 6px ${color}`,
                zIndex: hoveredPoint === point ? 20 : 10
              }}
            />
            {/* Point at the end */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: hoveredPoint === point ? 1.5 : 1 }}
              transition={{ delay: i * 0.1 + 0.5, type: 'spring', stiffness: 300 }}
              onMouseEnter={() => setHoveredPoint(point)}
              onMouseLeave={() => setHoveredPoint(null)}
              className="absolute -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full cursor-help z-30"
              style={{ 
                left: `${x}%`, 
                top: `${y}%`,
                backgroundColor: color,
                boxShadow: `0 0 15px ${color}`
              }}
            />
          </div>
        );
      })}

      {/* Tooltip */}
      <AnimatePresence>
        {hoveredPoint && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[100] w-48 bg-slate-950/90 border border-slate-800 p-3 rounded-xl backdrop-blur-md shadow-2xl pointer-events-none"
          >
            <div className="flex items-center justify-between mb-2">
              <span className={`text-lg font-black ${hoveredPoint.runs === 6 ? 'text-orange-500' : hoveredPoint.runs === 4 ? 'text-green-500' : 'text-slate-400'}`}>
                {hoveredPoint.runs} Runs
              </span>
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">
                Over {hoveredPoint.over}.{hoveredPoint.ball}
              </span>
            </div>
            <div className="space-y-1">
              <p className="text-[10px] text-slate-400 font-mono uppercase tracking-widest leading-tight">
                <span className="text-slate-600">Bat:</span> {hoveredPoint.batsman}
              </p>
              <p className="text-[10px] text-slate-400 font-mono uppercase tracking-widest leading-tight">
                <span className="text-slate-600">Bowl:</span> {hoveredPoint.bowler}
              </p>
              <p className="text-[10px] text-slate-200 italic leading-snug mt-2 border-t border-slate-800 pt-2">
                "{hoveredPoint.commentary}"
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-[10px] font-mono text-slate-500 uppercase tracking-widest pointer-events-none">
        Wagon Wheel
      </div>
    </div>
  );
};
