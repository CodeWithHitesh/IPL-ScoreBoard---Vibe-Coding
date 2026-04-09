import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, Zap, AlertTriangle, Star } from 'lucide-react';

interface CelebrationOverlayProps {
  type: '4' | '6' | 'W' | null;
  onComplete?: () => void;
}

export const CelebrationOverlay: React.FC<CelebrationOverlayProps> = ({ type, onComplete }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (type) {
      setVisible(true);
      const timer = setTimeout(() => {
        setVisible(false);
        if (onComplete) onComplete();
      }, 3500);
      return () => clearTimeout(timer);
    } else {
      setVisible(false);
    }
  }, [type]); // Removed onComplete from dependencies to prevent re-triggering

  const getContent = () => {
    switch (type) {
      case '4':
        return {
          text: 'FOUR!',
          subtext: 'CRACKING BOUNDARY',
          color: 'bg-green-500',
          glow: 'shadow-green-500/50',
          icon: <Zap className="w-16 h-16 text-white" />,
          particles: ['bg-green-400', 'bg-emerald-300', 'bg-green-600']
        };
      case '6':
        return {
          text: 'SIX!',
          subtext: 'OUT OF THE PARK',
          color: 'bg-orange-500',
          glow: 'shadow-orange-500/50',
          icon: <Trophy className="w-16 h-16 text-white" />,
          particles: ['bg-orange-400', 'bg-yellow-300', 'bg-red-500']
        };
      case 'W':
        return {
          text: 'OUT!',
          subtext: 'WICKET FALLS',
          color: 'bg-red-600',
          glow: 'shadow-red-600/50',
          icon: <AlertTriangle className="w-16 h-16 text-white" />,
          particles: ['bg-red-400', 'bg-rose-300', 'bg-red-700']
        };
      default:
        return null;
    }
  };

  const content = getContent();

  return (
    <AnimatePresence>
      {visible && content && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none overflow-hidden"
        >
          {/* Confetti / Particles */}
          {Array.from({ length: 30 }).map((_, i) => (
            <motion.div
              key={i}
              initial={{ 
                x: 0, y: 0, 
                scale: 0,
                opacity: 1
              }}
              animate={{ 
                x: (Math.random() - 0.5) * window.innerWidth, 
                y: (Math.random() - 0.5) * window.innerHeight,
                scale: Math.random() * 1.5 + 0.5,
                opacity: 0,
                rotate: Math.random() * 360
              }}
              transition={{ 
                duration: Math.random() * 2 + 1,
                ease: "easeOut"
              }}
              className={`absolute top-1/2 left-1/2 w-3 h-3 rounded-full ${content.particles[i % 3]}`}
            />
          ))}

          <motion.div
            initial={{ scale: 0.2, y: 150, rotate: -10 }}
            animate={{ scale: 1, y: 0, rotate: 0 }}
            exit={{ scale: 1.5, opacity: 0, filter: 'blur(10px)' }}
            transition={{ type: "spring", bounce: 0.6, duration: 0.8 }}
            className={`${content.color} p-12 md:p-16 rounded-3xl shadow-[0_0_100px_rgba(0,0,0,0.5)] ${content.glow} flex flex-col items-center gap-6 border-4 border-white/30 backdrop-blur-md relative overflow-hidden`}
          >
            {/* Shimmer effect */}
            <motion.div 
              animate={{ x: ['-100%', '200%'] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 w-1/2 h-full bg-gradient-to-r from-transparent via-white/30 to-transparent skew-x-12"
            />

            <motion.div
              animate={{ 
                rotate: [0, -15, 15, -15, 15, 0],
                scale: [1, 1.2, 1.2, 1.2, 1.2, 1]
              }}
              transition={{ duration: 1, delay: 0.2 }}
              className="relative z-10"
            >
              {content.icon}
            </motion.div>
            <div className="text-center relative z-10">
              <motion.h2 
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 0.5, repeat: Infinity, repeatType: "reverse" }}
                className="text-7xl md:text-9xl font-black text-white tracking-tighter italic uppercase leading-none drop-shadow-2xl"
              >
                {content.text}
              </motion.h2>
              <p className="text-white/90 font-mono text-lg md:text-2xl uppercase tracking-[0.3em] mt-4 font-bold drop-shadow-lg">
                {content.subtext}
              </p>
            </div>
          </motion.div>
          
          {/* Background Flash */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.4, 0] }}
            transition={{ duration: 0.8 }}
            className={`fixed inset-0 ${content.color} mix-blend-overlay`}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
};
