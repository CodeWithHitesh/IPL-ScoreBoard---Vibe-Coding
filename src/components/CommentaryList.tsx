import React from 'react';
import { Commentary } from '../types';
import { ScrollArea } from '@/components/ui/scroll-area';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';

interface CommentaryListProps {
  commentary: Commentary[];
}

export const CommentaryList: React.FC<CommentaryListProps> = ({ commentary }) => {
  return (
    <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden h-[500px] xl:h-[600px] flex flex-col">
      <div className="p-3 xl:p-4 border-bottom border-slate-800 bg-slate-900 flex justify-between items-center">
        <h3 className="text-white text-xs font-mono uppercase tracking-widest font-bold">Live Commentary</h3>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          <span className="text-slate-400 text-[10px] font-mono uppercase tracking-widest">Real-time Feed</span>
        </div>
      </div>
      <ScrollArea className="flex-1 p-3 xl:p-4">
        <div className="space-y-6">
          <AnimatePresence initial={false}>
            {commentary.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3 }}
                className="relative pl-4 border-l border-slate-800"
              >
                <div className={`absolute left-[-5px] top-0 w-2 h-2 rounded-full ${
                  item.type === 'wicket' ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]' :
                  item.type === 'boundary' ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]' :
                  'bg-slate-700'
                }`} />
                <div className="flex items-start justify-between mb-1">
                  <div className="flex items-center gap-2">
                    {item.over !== undefined && (
                      <span className={`font-mono text-xs font-bold ${
                        item.type === 'wicket' ? 'text-red-500' :
                        item.type === 'boundary' ? 'text-green-500' :
                        'text-orange-500'
                      }`}>
                        {item.over}.{item.ball}
                      </span>
                    )}
                    <span className="text-slate-500 text-[10px] font-mono uppercase">
                      {format(item.timestamp, 'HH:mm:ss')}
                    </span>
                  </div>
                  {item.type === 'wicket' && (
                    <motion.span 
                      initial={{ scale: 0.8 }}
                      animate={{ scale: 1 }}
                      className="bg-red-500 text-white text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-tighter"
                    >
                      Wicket
                    </motion.span>
                  )}
                  {item.type === 'boundary' && (
                    <motion.span 
                      initial={{ scale: 0.8 }}
                      animate={{ scale: 1 }}
                      className="bg-green-500 text-white text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-tighter"
                    >
                      Boundary
                    </motion.span>
                  )}
                </div>
                <p className={`text-sm leading-relaxed ${
                  item.type === 'wicket' ? 'text-red-200 font-bold' : 
                  item.type === 'boundary' ? 'text-green-200 font-bold' : 
                  'text-slate-300'
                }`}>
                  {item.text}
                </p>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </ScrollArea>
    </div>
  );
};
