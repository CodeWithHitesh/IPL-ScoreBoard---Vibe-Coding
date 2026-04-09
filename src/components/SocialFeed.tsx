import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare, Heart, User } from 'lucide-react';

interface Tweet {
  id: string;
  user: string;
  handle: string;
  text: string;
  time: string;
  likes: number;
}

const MOCK_TWEETS: Tweet[] = [
  { id: '1', user: 'Cricket Guru', handle: '@crickguru', text: 'What a shot! The timing was impeccable. #IPL2026', time: '2m', likes: 124 },
  { id: '2', user: 'IPL Fanatic', handle: '@iplfan', text: 'Chepauk is absolutely buzzing tonight! 🔥', time: '5m', likes: 89 },
  { id: '3', user: 'Stats Man', handle: '@statsman', text: 'This partnership is now worth 50 runs. Crucial phase.', time: '8m', likes: 45 },
  { id: '4', user: 'Rahul Dravid Fan', handle: '@thewall', text: 'The bowling needs to be more disciplined here.', time: '12m', likes: 230 },
];

export const SocialFeed: React.FC = () => {
  const [tweets, setTweets] = useState<Tweet[]>(MOCK_TWEETS);

  useEffect(() => {
    const interval = setInterval(() => {
      const newTweet: Tweet = {
        id: Math.random().toString(36).substr(2, 9),
        user: ['Fan #123', 'CricketLover', 'MatchDay', 'IPL_Updates'][Math.floor(Math.random() * 4)],
        handle: `@user_${Math.random().toString(36).substr(2, 4)}`,
        text: [
          'Unbelievable catch! 😲',
          'The run rate is climbing. Pressure is on!',
          'Is that a wicket? Checking... ☝️',
          'Boundary! What a way to start the over.',
          'The crowd is going wild! 📣'
        ][Math.floor(Math.random() * 5)],
        time: 'Just now',
        likes: Math.floor(Math.random() * 50)
      };
      setTweets(prev => [newTweet, ...prev].slice(0, 10));
    }, 15000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-slate-950/50 border border-slate-800 rounded-xl overflow-hidden backdrop-blur-md flex flex-col h-[400px] xl:h-[500px]">
      <div className="p-4 border-b border-slate-800 bg-slate-900/50 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-blue-400" />
          <h3 className="text-white text-xs font-mono uppercase tracking-widest font-bold">Fan Buzz</h3>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
          <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Live Feed</span>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide">
        <AnimatePresence initial={false}>
          {tweets.map((tweet) => (
            <motion.div
              key={tweet.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="p-3 bg-slate-900/30 border border-slate-800/50 rounded-lg space-y-2"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-slate-800 flex items-center justify-center">
                    <User className="w-3 h-3 text-slate-500" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-200 leading-none">{tweet.user}</p>
                    <p className="text-[8px] font-mono text-slate-500 leading-none">{tweet.handle}</p>
                  </div>
                </div>
                <span className="text-[8px] font-mono text-slate-600 uppercase">{tweet.time}</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {tweet.text}
              </p>
              <div className="flex items-center gap-3 pt-1">
                <div className="flex items-center gap-1">
                  <Heart className="w-3 h-3 text-slate-600" />
                  <span className="text-[8px] font-mono text-slate-600">{tweet.likes}</span>
                </div>
                <div className="flex items-center gap-1">
                  <MessageSquare className="w-3 h-3 text-slate-600" />
                  <span className="text-[8px] font-mono text-slate-600">Reply</span>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};
