import React from 'react';
import { Match } from '../types';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { motion, AnimatePresence } from 'motion/react';
import { FieldPlacement } from './FieldPlacement';
import { WagonWheel } from './WagonWheel';

interface ScoreboardProps {
  match: Match;
}

export const Scoreboard: React.FC<ScoreboardProps> = ({ match }) => {
  const battingTeam = match.battingTeamId === match.teamA.id ? match.teamA : match.teamB;
  const bowlingTeam = match.battingTeamId === match.teamA.id ? match.teamB : match.teamA;
  const battingScore = match.battingTeamId === match.teamA.id ? match.scoreA : match.scoreB;
  const bowlingScore = match.battingTeamId === match.teamA.id ? match.scoreB : match.scoreA;

  return (
    <div className="space-y-6">
      {/* Main Score Card */}
      <motion.div
        animate={{
          boxShadow: [
            `0 0 20px -10px ${battingTeam.color}40`,
            `0 0 40px -5px ${battingTeam.color}80`,
            `0 0 20px -10px ${battingTeam.color}40`
          ]
        }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        className="rounded-xl"
      >
        <Card className="bg-slate-900 border-slate-800 text-white overflow-hidden relative shadow-2xl">
          <motion.div 
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="absolute top-0 left-0 w-1.5 h-full" 
            style={{ backgroundColor: battingTeam.color, boxShadow: `0 0 20px ${battingTeam.color}` }}
          />
          <CardContent className="p-4 xl:p-6 relative z-10">
            {/* Ambient Background Glow inside card */}
            <motion.div 
              animate={{ opacity: [0.05, 0.1, 0.05] }}
              transition={{ duration: 4, repeat: Infinity }}
              className="absolute inset-0 pointer-events-none"
              style={{ background: `radial-gradient(circle at 50% 0%, ${battingTeam.color}40 0%, transparent 70%)` }}
            />

            <div className="flex justify-between items-start mb-8 relative z-10">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="bg-red-500/10 text-red-500 border-red-500/50 animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.5)]">
                    LIVE
                  </Badge>
                  <div className="flex gap-0.5 h-3 items-end">
                    {[0.4, 0.7, 0.5, 0.9, 0.6].map((h, i) => (
                      <motion.div
                        key={i}
                        animate={{ height: [`${h * 100}%`, `${(h * 0.5) * 100}%`, `${h * 100}%`] }}
                        transition={{ repeat: Infinity, duration: 0.5 + i * 0.1 }}
                        className="w-1 bg-red-500/60 rounded-full"
                      />
                    ))}
                  </div>
                  <span className="text-slate-400 text-sm font-mono uppercase tracking-wider ml-2">{match.venue}</span>
                </div>
                <h2 className="text-slate-500 text-xs font-mono uppercase tracking-widest">{match.toss}</h2>
              </div>
              <div className="text-right">
                <div className="text-slate-400 text-xs font-mono uppercase tracking-widest">Innings {match.currentInnings}</div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center relative z-10">
              {/* Batting Team */}
              <div className="flex items-center gap-4">
                <div className="relative">
                  <motion.img 
                    animate={{ scale: [1, 1.05, 1] }}
                    transition={{ duration: 4, repeat: Infinity }}
                    src={battingTeam.logo} 
                    alt={battingTeam.name} 
                    className="w-16 h-16 rounded-2xl bg-slate-800 p-2 border-2 border-slate-700" 
                    referrerPolicy="no-referrer" 
                  />
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-slate-900 shadow-[0_0_10px_currentColor]" style={{ backgroundColor: battingTeam.color, color: battingTeam.color }} />
                </div>
                <div>
                  <h3 className="text-2xl font-black tracking-tighter uppercase italic" style={{ textShadow: `0 0 20px ${battingTeam.color}40` }}>{battingTeam.name}</h3>
                  <p className="text-slate-400 font-mono text-sm tracking-widest">{battingTeam.shortName}</p>
                </div>
              </div>

              {/* Live Score */}
              <div className="text-center space-y-2">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${battingScore.runs}-${battingScore.wickets}`}
                    initial={{ scale: 1.2, opacity: 0, filter: 'blur(10px)' }}
                    animate={{ scale: 1, opacity: 1, filter: 'blur(0px)' }}
                    className="text-7xl font-black tracking-tighter drop-shadow-2xl"
                  >
                    {battingScore.runs}<span className="text-slate-500 mx-1">/</span>{battingScore.wickets}
                  </motion.div>
                </AnimatePresence>
                <div className="text-slate-400 font-mono text-xl">
                  {battingScore.overs} <span className="text-xs uppercase tracking-widest opacity-50">Overs</span>
                </div>
              </div>

              {/* Bowling Team */}
              <div className="flex items-center justify-end gap-4 text-right">
                <div>
                  <h3 className="text-2xl font-black tracking-tighter uppercase italic opacity-50">{bowlingTeam.name}</h3>
                  <p className="text-slate-400 font-mono text-sm tracking-widest opacity-50">{bowlingTeam.shortName}</p>
                </div>
                <div className="relative opacity-50">
                  <img src={bowlingTeam.logo} alt={bowlingTeam.name} className="w-16 h-16 rounded-2xl bg-slate-800 p-2 border-2 border-slate-700" referrerPolicy="no-referrer" />
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-slate-900" style={{ backgroundColor: bowlingTeam.color }} />
                </div>
              </div>
            </div>

            {/* Win Probability */}
            <div className="mt-8 pt-6 border-t border-slate-800 relative z-10">
              <div className="flex justify-between items-center mb-2">
                <span className="text-slate-500 text-[10px] font-mono uppercase tracking-widest">Win Probability</span>
                <div className="flex gap-4 text-[10px] font-mono uppercase tracking-widest">
                  <span style={{ color: battingTeam.color, textShadow: `0 0 10px ${battingTeam.color}80` }}>{battingTeam.shortName} 62%</span>
                  <span style={{ color: bowlingTeam.color }}>{bowlingTeam.shortName} 38%</span>
                </div>
              </div>
              <div className="h-2 bg-slate-800 rounded-full overflow-hidden flex shadow-inner">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: '62%' }}
                  className="h-full relative overflow-hidden"
                  style={{ backgroundColor: battingTeam.color }}
                >
                  <motion.div 
                    animate={{ x: ['-100%', '200%'] }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    className="absolute inset-0 w-1/2 h-full bg-gradient-to-r from-transparent via-white/30 to-transparent skew-x-12"
                  />
                </motion.div>
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: '38%' }}
                  className="h-full"
                  style={{ backgroundColor: bowlingTeam.color, opacity: 0.5 }}
                />
              </div>
            </div>

            {/* Last Balls */}
            <div className="mt-8 pt-6 border-t border-slate-800 flex items-center gap-4 relative z-10">
              <span className="text-slate-500 text-xs font-mono uppercase tracking-widest">Recent Balls</span>
              <div className="flex gap-2">
                <AnimatePresence>
                  {match.lastBalls.map((ball, i) => (
                    <motion.div
                      key={`${i}-${ball}`}
                      initial={{ x: 20, opacity: 0, scale: 0.5 }}
                      animate={{ x: 0, opacity: 1, scale: 1 }}
                      transition={{ type: "spring", bounce: 0.5 }}
                      className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm font-black font-mono border-2 ${
                        ball === 'W' ? 'bg-red-500 border-red-400 text-white shadow-[0_0_15px_rgba(239,68,68,0.6)]' :
                        ball === '4' || ball === '6' ? 'bg-green-500 border-green-400 text-white shadow-[0_0_15px_rgba(34,197,94,0.6)]' :
                        'bg-slate-800 border-slate-700 text-slate-300'
                      }`}
                    >
                      {ball}
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Player Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-slate-900 border-slate-800 text-white overflow-hidden relative group">
          <motion.div 
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="absolute top-0 left-0 w-full h-1" 
            style={{ backgroundColor: battingTeam.color, boxShadow: `0 0 10px ${battingTeam.color}` }} 
          />
          <CardContent className="p-4 xl:p-5">
            <div className="text-slate-500 text-[10px] font-mono uppercase tracking-widest mb-4">Current Batting</div>
            <div className="space-y-5">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-orange-500 animate-pulse shadow-[0_0_10px_rgba(249,115,22,0.8)]" />
                  <span className="font-black uppercase italic tracking-tight text-lg">{match.striker.name}</span>
                </div>
                <div className="font-mono flex items-baseline gap-2">
                  <AnimatePresence mode="popLayout">
                    <motion.span 
                      key={match.striker.runs}
                      initial={{ y: -20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      className="text-3xl font-black"
                    >
                      {match.striker.runs}
                    </motion.span>
                  </AnimatePresence>
                  <span className="text-slate-500 text-sm">({match.striker.balls})</span>
                </div>
              </div>
              <div className="flex justify-between items-center opacity-50">
                <div className="flex items-center gap-3 pl-5">
                  <span className="font-bold uppercase italic tracking-tight">{match.nonStriker.name}</span>
                </div>
                <div className="font-mono flex items-baseline gap-2">
                  <AnimatePresence mode="popLayout">
                    <motion.span 
                      key={match.nonStriker.runs}
                      initial={{ y: -20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      className="text-xl font-bold"
                    >
                      {match.nonStriker.runs}
                    </motion.span>
                  </AnimatePresence>
                  <span className="text-slate-500 text-xs">({match.nonStriker.balls})</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-800 text-white overflow-hidden relative">
          <div className="absolute top-0 left-0 w-full h-1" style={{ backgroundColor: bowlingTeam.color }} />
          <CardContent className="p-4 xl:p-5">
            <div className="text-slate-500 text-[10px] font-mono uppercase tracking-widest mb-4">Current Bowling</div>
            <div className="flex justify-between items-center mb-4">
              <div>
                <div className="font-black uppercase italic tracking-tight text-lg">{match.bowler.name}</div>
                <div className="text-slate-500 text-xs font-mono uppercase tracking-widest mt-1 flex gap-1">
                  <AnimatePresence mode="popLayout">
                    <motion.span 
                      key={`${match.bowler.overs}-${match.bowler.runs}`}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                    >
                      {match.bowler.overs} - {match.bowler.maidens} - {match.bowler.runs} - {match.bowler.wickets}
                    </motion.span>
                  </AnimatePresence>
                </div>
              </div>
              <div className="text-right">
                <div className="text-slate-500 text-[10px] font-mono uppercase tracking-widest">Economy</div>
                <AnimatePresence mode="popLayout">
                  <motion.div 
                    key={match.bowler.economy}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="font-mono text-3xl font-black"
                  >
                    {match.bowler.economy}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
            
            <div className="pt-4 border-t border-slate-800">
              <div className="flex justify-between items-end mb-1">
                <span className="text-slate-500 text-[10px] font-mono uppercase tracking-widest">Delivery Speed</span>
                <span className="text-orange-500 font-black font-mono text-lg">
                  {(135 + Math.random() * 15).toFixed(1)} <span className="text-[10px]">KM/H</span>
                </span>
              </div>
              <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <motion.div 
                  key={match.scoreA.runs + match.scoreB.runs}
                  initial={{ width: 0 }}
                  animate={{ width: `${70 + Math.random() * 25}%` }}
                  className="h-full bg-orange-500 shadow-[0_0_10px_rgba(249,115,22,0.5)]"
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Engagement Grid: Wagon Wheel & Field Placement */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-slate-900 border-slate-800 text-white">
          <CardContent className="p-4 xl:p-5">
            <div className="text-slate-500 text-[10px] font-mono uppercase tracking-widest mb-4">Wagon Wheel - {match.striker.name}</div>
            <div className="flex justify-center">
              <div className="w-full max-w-[280px]">
                <WagonWheel points={match.wagonWheel} />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-slate-900 border-slate-800 text-white">
          <CardContent className="p-4 xl:p-5">
            <div className="text-slate-500 text-[10px] font-mono uppercase tracking-widest mb-4">Field Placement - {match.bowler.name}</div>
            <div className="flex justify-center">
              <div className="w-full max-w-[280px]">
                <FieldPlacement fielding={match.fielding} />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Partnership Card */}
      <Card className="bg-slate-900 border-slate-800 text-white overflow-hidden">
        <CardContent className="p-4 xl:p-5">
          <div className="text-slate-500 text-[10px] font-mono uppercase tracking-widest mb-4">Current Partnership</div>
          <div className="flex items-center gap-8">
            <div className="flex-1 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="font-bold uppercase italic tracking-tight">{match.striker.name}</span>
                <span className="font-black text-lg">42 <span className="text-slate-500 font-mono text-xs font-normal">(38)</span></span>
              </div>
              <div className="h-2 bg-slate-800 rounded-full overflow-hidden flex">
                <div className="h-full bg-orange-500 w-[60%]" />
                <div className="h-full bg-slate-700 w-[40%]" />
              </div>
              <div className="flex justify-between text-sm">
                <span className="font-bold uppercase italic tracking-tight opacity-50">{match.nonStriker.name}</span>
                <span className="font-black text-lg opacity-50">28 <span className="text-slate-500 font-mono text-xs font-normal">(24)</span></span>
              </div>
            </div>
            <div className="text-center px-8 border-l border-slate-800">
              <AnimatePresence mode="popLayout">
                <motion.div 
                  key={70}
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="text-5xl font-black tracking-tighter italic"
                >
                  70
                </motion.div>
              </AnimatePresence>
              <div className="text-slate-500 text-[10px] font-mono uppercase tracking-widest">Runs (62 balls)</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
