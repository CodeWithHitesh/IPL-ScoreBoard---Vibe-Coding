import { useEffect, useState, useRef } from 'react';
import { db, handleFirestoreError, OperationType, signInWithGoogle, auth } from './firebase';
import { doc, onSnapshot, setDoc, deleteDoc, updateDoc, increment, getDoc } from 'firebase/firestore';
import { GoogleGenAI, Type } from "@google/genai";
import { Match } from './types';
import { MOCK_MATCH, PREVIOUS_MATCH, UPCOMING_MATCHES, IPL_TEAMS } from './mockData';
import { Scoreboard } from './components/Scoreboard';
import { CommentaryList } from './components/CommentaryList';
import { MatchSimulation } from './components/MatchSimulation';
import { CelebrationOverlay } from './components/CelebrationOverlay';
import { RunRateChart } from './components/RunRateChart';
import { MatchStatusCard } from './components/MatchStatusCard';
import { SocialFeed } from './components/SocialFeed';
import { Button } from '@/components/ui/button';
import { Trophy, Users, Activity, Loader2, Heart, MessageSquare, Share2, Sparkles, Zap, TrendingUp, Calendar, Volume2, VolumeX } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [match, setMatch] = useState<Match | null>(null);
  const matchRef = useRef<Match | null>(null);
  const isInitializingRef = useRef(false);
  const [isInitializing, setIsInitializing] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reactions, setReactions] = useState<{ icon: string; id: number }[]>([]);
  const [fanPulse, setFanPulse] = useState({ heatLevel: 0, reactionCount: 0 });
  const [viewMode, setViewMode] = useState<'live' | 'previous' | 'upcoming'>('live');
  const [isMuted, setIsMuted] = useState(true);
  const [isShaking, setIsShaking] = useState(false);
  const [ambientAudio] = useState(() => {
    const audio = new Audio('https://www.soundjay.com/misc/sounds/stadium-crowd-1.mp3');
    audio.loop = true;
    audio.volume = 0.05;
    return audio;
  });
  const [apiMatches, setApiMatches] = useState<any[]>([]);
  const [tickerItems, setTickerItems] = useState<string[]>([
    'CSK VS MI - EL CLASICO OF IPL 2026',
    'HARDIK PANDYA REACHES 40 RUNS IN 22 BALLS',
    'PATHIRANA STRIKES! ROHIT DEPARTS FOR 45',
    'CROWD ATTENDANCE: 50,000 AT CHEPAUK STADIUM',
    'NEXT MATCH: GT VS CSK TOMORROW 19:30 IST'
  ]);

  useEffect(() => {
    const fetchMatches = () => {
      // Fetch matches from API
      fetch('/api/matches')
        .then(res => res.json())
        .then(data => {
          if (data.matches) {
            setApiMatches(data.matches);
          }
        })
        .catch(err => console.error("Failed to fetch matches:", err));

      // Fetch ticker from API
      fetch('/api/ticker')
        .then(res => res.json())
        .then(data => {
          if (data.ticker && data.ticker.length > 0) {
            setTickerItems(data.ticker);
          }
        })
        .catch(err => console.error("Failed to fetch ticker:", err));
    };

    fetchMatches();
    const interval = setInterval(fetchMatches, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const previousMatches = apiMatches.filter(m => m.status === 'completed');
  const upcomingMatches = apiMatches.filter(m => m.status === 'upcoming');
  const liveApiMatches = apiMatches.filter(m => m.status === 'live');

  const addReaction = async (icon: string) => {
    const id = Date.now();
    setReactions(prev => [...prev, { icon, id }]);
    
    // Update Fan Pulse in Firestore
    try {
      const pulseRef = doc(db, 'fanPulse', 'global');
      await updateDoc(pulseRef, {
        reactionCount: increment(1),
        heatLevel: increment(2), // Boost heat on reaction
        lastReaction: icon
      });

      // Play reaction sound
      if (!isMuted) {
        const audio = new Audio('https://www.soundjay.com/human/sounds/applause-01.mp3');
        audio.volume = 0.2;
        audio.play().catch(() => {});
      }
    } catch (err) {
      console.error("Failed to update Fan Pulse", err);
    }

    setTimeout(() => {
      setReactions(prev => prev.filter(r => r.id !== id));
    }, 2000);
  };

  useEffect(() => {
    // Fan Pulse listener
    const pulseRef = doc(db, 'fanPulse', 'global');
    const unsubscribePulse = onSnapshot(pulseRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setFanPulse({
          heatLevel: Math.min(data.heatLevel || 0, 100),
          reactionCount: data.reactionCount || 0
        });
      }
    });

    // Decay heat level periodically
    const decayInterval = setInterval(async () => {
      try {
        const snap = await getDoc(pulseRef);
        if (snap.exists() && snap.data().heatLevel > 0) {
          await updateDoc(pulseRef, {
            heatLevel: increment(-1)
          });
        }
      } catch (e) {}
    }, 5000);

    return () => {
      unsubscribePulse();
      clearInterval(decayInterval);
    };
  }, []);

  useEffect(() => {
    // Auth state listener
    const unsubscribeAuth = auth.onAuthStateChanged((u) => {
      setUser(u);
    });

    // Firestore real-time listener
    const matchId = 'match-live';
    const liveMatchRef = doc(db, 'matches', matchId);

    const unsubscribeMatch = onSnapshot(liveMatchRef, (docSnap) => {
      if (docSnap.exists()) {
        const newData = docSnap.data() as Match;
        const prevMatch = matchRef.current;
        
        // Audio/Visual Triggers
        if (prevMatch && newData.lastEvent !== prevMatch.lastEvent && newData.lastEvent) {
          if (!isMuted) {
            const audio = new Audio(
              newData.lastEvent === 'W' 
                ? 'https://www.soundjay.com/human/sounds/crowd-groan-01.mp3'
                : 'https://www.soundjay.com/human/sounds/applause-01.mp3'
            );
            audio.volume = 0.4;
            audio.play().catch(() => {});
          }
          
          if (newData.lastEvent === '6' || newData.lastEvent === 'W') {
            setIsShaking(true);
            setTimeout(() => setIsShaking(false), 500);
          }
        }
        
        matchRef.current = newData;
        setMatch(newData);
        isInitializingRef.current = false;
        setIsInitializing(false);
      } else {
        matchRef.current = null;
        setMatch(null);
      }
      setLoading(false);
    }, (err) => {
      handleFirestoreError(err, OperationType.GET, `matches/${matchId}`);
      matchRef.current = null;
      setMatch(null);
      setLoading(false);
    });

    return () => {
      unsubscribeAuth();
      unsubscribeMatch();
    };
  }, []);

  useEffect(() => {
    if (!isMuted && viewMode === 'live' && match) {
      ambientAudio.play().catch(() => {});
    } else {
      ambientAudio.pause();
    }
  }, [isMuted, viewMode, match]);

  const isAdmin = user?.email === 'hiteshmalhotra622@gmail.com';

  // Sync live match data from API to Firestore if admin
  useEffect(() => {
    if (!isAdmin || !match || match.isSimulation || viewMode !== 'live') return;

    const syncInterval = setInterval(async () => {
      try {
        const response = await fetch('/api/matches');
        const data = await response.json();
        const liveMatches = (data.matches || []).filter((m: any) => m.status === 'live');
        
        // Find the match that corresponds to our current broadcast
        const currentLive = liveMatches.find((m: any) => 
          m.teamA.shortName === match.teamA.shortName && 
          m.teamB.shortName === match.teamB.shortName
        );

        if (currentLive) {
          const matchRef = doc(db, 'matches', 'match-live');
          await updateDoc(matchRef, {
            scoreA: currentLive.scoreA,
            scoreB: currentLive.scoreB,
            battingTeamId: currentLive.battingTeamId || match.battingTeamId,
            statusText: currentLive.statusText || match.statusText,
            venue: currentLive.venue || match.venue
          });
        }
      } catch (err) {
        console.error("Failed to sync live match data:", err);
      }
    }, 15000); // Sync every 15 seconds for fresh data

    return () => clearInterval(syncInterval);
  }, [isAdmin, match, viewMode]);

  // Auto-initialize match for admin if none exists
  useEffect(() => {
    if (!loading && !match && isAdmin && viewMode === 'live' && !isInitializingRef.current) {
      const timer = setTimeout(() => {
        if (!match && !isInitializingRef.current) {
          // Prioritize real live matches from the API if available
          const targetMatch = liveApiMatches.length > 0 ? liveApiMatches[0] : MOCK_MATCH;
          initializeMatch(targetMatch);
        }
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [loading, match, isAdmin, viewMode, liveApiMatches]);

  const initializeMatch = async (matchData: any = null) => {
    if (!user || !isAdmin || isInitializingRef.current) return;
    
    isInitializingRef.current = true;
    setIsInitializing(true);
    try {
      let targetData = matchData;
      
      // If no data provided, try to find a real live match first
      if (!targetData) {
        const response = await fetch('/api/matches');
        const data = await response.json();
        const liveMatches = (data.matches || []).filter((m: any) => m.status === 'live');
        if (liveMatches.length > 0) {
          targetData = liveMatches[0];
        } else {
          targetData = MOCK_MATCH;
        }
      }

      // Helper to match team from IPL_TEAMS or provide defaults
      const getTeam = (teamData: any) => {
        const shortName = teamData?.shortName || '';
        const matchedTeam = (IPL_TEAMS as any)[shortName];
        if (matchedTeam) return { ...matchedTeam, ...teamData };
        return {
          id: shortName || 'UNK',
          name: teamData?.name || 'Unknown Team',
          shortName: shortName || 'UNK',
          logo: `https://api.dicebear.com/7.x/initials/svg?seed=${shortName || 'UNK'}&backgroundColor=334155`,
          color: '#334155',
          ...teamData
        };
      };

      // Merge targetData with MOCK_MATCH defaults to ensure all required fields exist
      const broadcastMatch: Match | any = {
        ...MOCK_MATCH,
        ...targetData,
        id: 'match-live',
        status: 'live',
        isSimulation: targetData === MOCK_MATCH,
        teamA: getTeam(targetData.teamA),
        teamB: getTeam(targetData.teamB),
        // Ensure scores are valid
        scoreA: targetData.scoreA || { runs: 0, wickets: 0, overs: 0 },
        scoreB: targetData.scoreB || { runs: 0, wickets: 0, overs: 0 },
      };

      await setDoc(doc(db, 'matches', 'match-live'), broadcastMatch);
      setViewMode('live');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'matches/match-live');
      setError('Failed to initialize match data. Please check your permissions.');
      isInitializingRef.current = false;
      setIsInitializing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="w-12 h-12 text-orange-500 animate-spin mx-auto" />
          <p className="text-slate-500 font-mono uppercase tracking-widest animate-pulse">Connecting to Live Feed...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-black text-white selection:bg-orange-500/30 overflow-x-hidden relative ${isShaking ? 'animate-shake' : ''}`}>
      {/* Background Ambient Glow */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <motion.div 
          animate={{ 
            opacity: [0.1, 0.15, 0.1],
            scale: [1, 1.1, 1]
          }}
          transition={{ duration: 10, repeat: Infinity }}
          className="absolute -top-[20%] -left-[10%] w-[60%] h-[60%] bg-orange-500/20 blur-[120px] rounded-full"
        />
        <motion.div 
          animate={{ 
            opacity: [0.05, 0.1, 0.05],
            scale: [1, 1.2, 1]
          }}
          transition={{ duration: 15, repeat: Infinity, delay: 2 }}
          className="absolute -bottom-[20%] -right-[10%] w-[50%] h-[50%] bg-blue-500/10 blur-[120px] rounded-full"
        />
      </div>

      {match && viewMode === 'live' && (
        <CelebrationOverlay 
          type={match.lastEvent || null} 
          onComplete={() => {}} 
        />
      )}

      {/* Floating Reactions */}
      <div className="fixed bottom-24 right-8 z-[60] flex flex-col items-center gap-2 pointer-events-none">
        <AnimatePresence>
          {reactions.map(r => (
            <motion.div
              key={r.id}
              initial={{ y: 0, opacity: 1, scale: 0.5 }}
              animate={{ y: -200, opacity: 0, scale: 1.5 }}
              exit={{ opacity: 0 }}
              className="text-3xl"
            >
              {r.icon}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-950/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center shadow-lg shadow-orange-500/20">
                <Trophy className="text-white w-6 h-6" />
              </div>
              <div>
                <h1 className="font-black text-xl tracking-tighter uppercase italic">IPL Live</h1>
                <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest leading-none">Season 2026 • Broadcast</p>
              </div>
            </div>
            <div className="hidden lg:flex items-center gap-2 px-3 py-1 bg-orange-500/10 border border-orange-500/20 rounded-full">
              <div className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" />
              <span className="text-[10px] font-black uppercase italic tracking-tighter text-orange-500">Live Broadcast</span>
            </div>
          </div>
          <nav className="hidden md:flex items-center gap-6">
            <button onClick={() => setViewMode('live')} className={`text-xs font-mono uppercase tracking-widest transition-colors ${viewMode === 'live' ? 'text-orange-500 border-b border-orange-500 pb-1' : 'text-slate-500 hover:text-white'}`}>Live</button>
            <button onClick={() => setViewMode('previous')} className={`text-xs font-mono uppercase tracking-widest transition-colors ${viewMode === 'previous' ? 'text-orange-500 border-b border-orange-500 pb-1' : 'text-slate-500 hover:text-white'}`}>Previous</button>
            <button onClick={() => setViewMode('upcoming')} className={`text-xs font-mono uppercase tracking-widest transition-colors ${viewMode === 'upcoming' ? 'text-orange-500 border-b border-orange-500 pb-1' : 'text-slate-500 hover:text-white'}`}>Upcoming</button>
          </nav>
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMuted(!isMuted)}
              className="text-slate-400 hover:text-white"
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </Button>
            {user ? (
              <div className="flex items-center gap-2">
                <div className="flex flex-col items-end">
                  <span className="hidden sm:inline text-[10px] font-bold text-white leading-none">{user.displayName}</span>
                  {isAdmin && <span className="text-[8px] font-mono text-orange-500 uppercase tracking-widest leading-none mt-0.5">Director</span>}
                </div>
                <img src={user.photoURL} alt={user.displayName} className="w-6 h-6 rounded-full border border-orange-500/50" />
              </div>
            ) : (
              <Button 
                onClick={() => signInWithGoogle()}
                variant="ghost" 
                size="sm"
                className="text-[10px] font-mono uppercase tracking-widest text-slate-400 hover:text-white"
              >
                Login
              </Button>
            )}
            {match && (
              <Button 
                onClick={async () => {
                  if (!isAdmin) {
                    setError('Only the broadcast admin can end a simulation.');
                    return;
                  }
                  try {
                    await deleteDoc(doc(db, 'matches', 'match-live'));
                    setMatch(null);
                  } catch (err) {
                    console.error("Failed to end simulation", err);
                  }
                }}
                variant="destructive" 
                size="sm"
                className="hidden md:flex text-[10px] font-mono uppercase tracking-widest"
              >
                End Simulation
              </Button>
            )}
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-slate-900 rounded-full border border-slate-800">
              <Users className="w-4 h-4 text-slate-500" />
              <span className="text-xs font-mono text-slate-300">2.4M Watching</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-[1600px] mx-auto px-4 py-8">
        {error && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-4xl mx-auto mb-6 p-4 bg-red-500/10 border border-red-500/50 rounded-xl flex items-center justify-between"
          >
            <p className="text-red-500 text-xs font-mono uppercase tracking-widest">{error}</p>
            <Button variant="ghost" size="sm" onClick={() => setError(null)} className="text-red-500 hover:bg-red-500/20">Dismiss</Button>
          </motion.div>
        )}
        {viewMode === 'live' && !match && (
          <div className="max-w-4xl mx-auto py-12">
            <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-8 md:p-12 text-center relative overflow-hidden">
              {/* Decorative elements */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full max-w-2xl pointer-events-none">
                <div className="absolute inset-0 bg-gradient-to-b from-orange-500/10 to-transparent blur-3xl" />
              </div>
              
                <div className="relative z-10 space-y-8">
                  <div className="w-24 h-24 bg-slate-950 rounded-full flex items-center justify-center mx-auto border border-slate-800 shadow-[0_0_30px_rgba(0,0,0,0.5)]">
                    <Activity className="w-10 h-10 text-slate-600" />
                  </div>
                  
                  <div className="space-y-4">
                    <h2 className="text-4xl md:text-5xl font-black italic uppercase tracking-tighter">Stadium Standby</h2>
                    <p className="text-slate-400 max-w-lg mx-auto text-sm md:text-base">
                      The broadcast network is ready. {isAdmin ? (isInitializing ? "Initializing live broadcast..." : "Select a live match to start broadcasting or run a simulation.") : "Waiting for the next match to go live. Explore previous results or upcoming schedules in the meantime."}
                    </p>
                    
                    {isAdmin && !match && (
                      <div className="pt-4 flex flex-col items-center gap-6">
                        {liveApiMatches.length > 0 && (
                          <div className="w-full max-w-2xl space-y-4">
                            <h3 className="text-xs font-mono text-orange-500 uppercase tracking-widest text-center">Real Live Matches Detected</h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              {liveApiMatches.map(m => (
                                <div key={m.id} className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex flex-col gap-3 hover:border-orange-500/50 transition-colors">
                                  <div className="flex justify-between items-center">
                                    <span className="text-[10px] font-mono text-slate-500 uppercase">{m.venue}</span>
                                    <span className="text-[10px] bg-red-500/20 text-red-500 px-2 py-0.5 rounded-full font-bold animate-pulse">LIVE</span>
                                  </div>
                                  <div className="flex justify-between items-center font-black italic uppercase tracking-tighter">
                                    <span>{m.teamA.shortName}</span>
                                    <span className="text-slate-600 text-xs">VS</span>
                                    <span>{m.teamB.shortName}</span>
                                  </div>
                                  <Button 
                                    size="sm" 
                                    onClick={() => initializeMatch(m)}
                                    className="bg-orange-600 hover:bg-orange-500 text-white text-[10px] uppercase font-black"
                                  >
                                    Broadcast This Match
                                  </Button>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        <div className="flex flex-col items-center gap-3">
                          <Button 
                            onClick={() => initializeMatch(MOCK_MATCH)}
                            disabled={isInitializing}
                            className="bg-slate-800 hover:bg-slate-700 text-white font-bold uppercase tracking-widest px-8 border border-slate-700"
                          >
                            {isInitializing ? (
                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            ) : (
                              <Zap className="w-4 h-4 mr-2" />
                            )}
                            {isInitializing ? 'Initializing...' : 'Start Mock Simulation'}
                          </Button>
                          {isInitializing && <p className="text-[10px] font-mono text-orange-500 animate-pulse uppercase tracking-widest">Syncing with Firestore...</p>}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-8">
                  <Button 
                    onClick={() => setViewMode('previous')}
                    variant="outline"
                    className="h-auto py-4 flex flex-col items-center gap-2 bg-slate-950 border-slate-800 hover:bg-slate-800 hover:border-slate-700"
                  >
                    <Trophy className="w-6 h-6 text-orange-500" />
                    <span className="font-mono uppercase tracking-widest text-[10px]">Previous Match</span>
                  </Button>
                  
                  <Button 
                    onClick={initializeMatch}
                    className="h-auto py-4 flex flex-col items-center gap-2 bg-orange-600 hover:bg-orange-500 text-white border-none shadow-[0_0_20px_rgba(234,88,12,0.3)]"
                  >
                    <Zap className="w-6 h-6" />
                    <span className="font-mono uppercase tracking-widest text-[10px]">Simulate Match</span>
                  </Button>

                  <Button 
                    onClick={() => setViewMode('upcoming')}
                    variant="outline"
                    className="h-auto py-4 flex flex-col items-center gap-2 bg-slate-950 border-slate-800 hover:bg-slate-800 hover:border-slate-700"
                  >
                    <Calendar className="w-6 h-6 text-blue-500" />
                    <span className="font-mono uppercase tracking-widest text-[10px]">Upcoming Match</span>
                  </Button>
                </div>
              </div>
            </div>
          )}
          {viewMode === 'live' && match && (
            <div className="grid grid-cols-1 lg:grid-cols-3 xl:grid-cols-4 gap-6 xl:gap-8">
            {/* Left Column: Scoreboard & Simulation */}
            <div className="lg:col-span-2 xl:col-span-2 space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <Scoreboard match={match} />
              </motion.div>
              
              {/* AI Insights Card */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="bg-gradient-to-br from-indigo-900/40 to-slate-900 border border-indigo-500/30 p-4 xl:p-5 rounded-xl relative overflow-hidden group shadow-[0_0_30px_rgba(99,102,241,0.15)]"
              >
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:rotate-12 transition-transform">
                  <Sparkles className="w-16 h-16 text-indigo-400" />
                </div>
                <div className="relative z-10 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Zap className="w-5 h-5 text-indigo-400 animate-pulse" />
                      <span className="text-xs font-mono uppercase tracking-widest text-indigo-300 font-bold">AI Match Insights</span>
                    </div>
                    <div className="flex items-center gap-2 bg-black/40 px-3 py-1 rounded-full border border-indigo-500/20">
                      <span className="text-[10px] font-mono text-indigo-400 uppercase tracking-widest">Win Prob:</span>
                      <span className="text-xs font-black text-white">{match.winProbability || 50}%</span>
                    </div>
                  </div>
                  <p className="text-sm xl:text-base text-slate-200 leading-relaxed italic font-medium">
                    {match.aiInsight || "Analyzing match dynamics... Gemini is calculating the next big shift in momentum."}
                  </p>
                  <div className="flex items-center gap-4 pt-1">
                    <div className="flex items-center gap-1 bg-indigo-500/20 px-3 py-1 rounded-full border border-indigo-500/30">
                      <TrendingUp className="w-4 h-4 text-green-400" />
                      <span className="text-[10px] text-slate-300 uppercase tracking-widest font-bold">
                        Momentum: {match.winProbability && match.winProbability > 50 ? match.teamA.shortName : match.teamB.shortName}
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  <RunRateChart history={match.history} />
                </motion.div>
                
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="space-y-6"
                >
                  <MatchSimulation match={match} />

                  {/* Fan Interaction Card */}
                  <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl relative overflow-hidden">
                    {/* Heat Level Indicator */}
                    <div 
                      className="absolute bottom-0 left-0 h-1 bg-orange-500 transition-all duration-1000" 
                      style={{ width: `${fanPulse.heatLevel}%`, opacity: fanPulse.heatLevel / 100 }}
                    />
                    
                    <div className="flex justify-between items-center mb-3">
                      <div className="text-slate-500 text-[10px] font-mono uppercase tracking-widest">Fan Pulse</div>
                      <div className="flex items-center gap-1">
                        <Activity className={`w-3 h-3 ${fanPulse.heatLevel > 70 ? 'text-red-500 animate-bounce' : 'text-orange-500'}`} />
                        <span className="text-[10px] font-mono text-slate-400">{fanPulse.reactionCount.toLocaleString()} Reactions</span>
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <div className="flex gap-2">
                        {['🔥', '👏', '😮', '🏏', '🇮🇳'].map(emoji => (
                          <button
                            key={emoji}
                            onClick={() => addReaction(emoji)}
                            className="w-9 h-9 xl:w-10 xl:h-10 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-lg xl:text-xl transition-transform active:scale-90"
                          >
                            {emoji}
                          </button>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="icon" className="text-slate-500 hover:text-white" onClick={() => signInWithGoogle()}><Users className="w-4 h-4" /></Button>
                        <Button variant="ghost" size="icon" className="text-slate-500 hover:text-white"><Share2 className="w-4 h-4" /></Button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>

            {/* Middle Column: Stats & Engagement (on XL) */}
            <div className="space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 }}
                className="bg-slate-900 border border-slate-800 p-4 rounded-xl"
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-white text-xs font-mono uppercase tracking-widest font-bold">Match Key Stats</h3>
                  <TrendingUp className="w-4 h-4 text-orange-500" />
                </div>
                <div className="space-y-4">
                  {[
                    { label: 'Projected Score', value: '184' },
                    { label: 'Required Rate', value: '9.2' },
                    { label: 'Current Partnership', value: '54 (32)' },
                    { label: 'Last 5 Overs', value: '48/1' }
                  ].map(stat => (
                    <div key={stat.label} className="flex justify-between items-center py-2 border-b border-slate-800/50">
                      <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">{stat.label}</span>
                      <span className="text-xs font-black text-white">{stat.value}</span>
                    </div>
                  ))}
                </div>
              </motion.div>

              <div className="bg-gradient-to-br from-orange-500 to-red-600 rounded-xl p-5 xl:p-6 relative overflow-hidden group cursor-pointer">
                <div className="absolute top-0 right-0 p-2 opacity-20 group-hover:scale-110 transition-transform">
                  <Trophy className="w-24 h-24" />
                </div>
                <div className="relative z-10">
                  <h3 className="text-xl font-black uppercase italic leading-none mb-2">Premium Access</h3>
                  <p className="text-white/80 text-xs mb-4">Get exclusive 4K multi-cam views and expert analysis.</p>
                  <Button size="sm" className="bg-white text-orange-600 hover:bg-slate-100 font-bold uppercase tracking-tighter text-[10px]">Upgrade Now</Button>
                </div>
              </div>
            </div>

            {/* Right Column: Commentary & Social Feed */}
            <div className="space-y-6">
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
              >
                <CommentaryList commentary={match.commentary.slice().reverse()} />
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.45 }}
              >
                <SocialFeed />
              </motion.div>
            </div>
          </div>
        )}

        {viewMode === 'previous' && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-4xl mx-auto space-y-6"
          >
            <h2 className="text-2xl font-black italic uppercase tracking-tighter text-center mb-8">Previous Match Results</h2>
            {previousMatches.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {previousMatches.map(m => (
                  <MatchStatusCard key={m.id} match={m as any} type="previous" />
                ))}
              </div>
            ) : (
              <MatchStatusCard match={PREVIOUS_MATCH} type="previous" />
            )}
          </motion.div>
        )}

        {viewMode === 'upcoming' && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-4xl mx-auto space-y-6"
          >
            <h2 className="text-2xl font-black italic uppercase tracking-tighter text-center mb-8">Upcoming Matches</h2>
            {upcomingMatches.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {upcomingMatches.slice(0, 4).map(m => (
                  <MatchStatusCard key={m.id} match={m as any} type="upcoming" />
                ))}
              </div>
            ) : (
              <MatchStatusCard match={UPCOMING_MATCHES[0]} type="upcoming" />
            )}
          </motion.div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-8 mt-12">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2 opacity-50">
            <Trophy className="w-4 h-4" />
            <span className="text-[10px] font-mono uppercase tracking-widest">© 2026 IPL Broadcast Network</span>
          </div>
          <div className="flex gap-6">
            {['Privacy', 'Terms', 'Support', 'API'].map(link => (
              <a key={link} href="#" className="text-[10px] font-mono uppercase tracking-widest text-slate-500 hover:text-white transition-colors">{link}</a>
            ))}
          </div>
        </div>
      </footer>

      {/* Live Ticker */}
      <div className="fixed bottom-0 left-0 right-0 h-8 bg-orange-600 z-[70] flex items-center overflow-hidden border-t border-white/10">
        <div className="bg-black h-full px-4 flex items-center gap-2 z-10 border-r border-white/10">
          <span className="text-[10px] font-black uppercase italic tracking-tighter">Live Ticker</span>
          <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
        </div>
        <motion.div 
          animate={{ x: ['100%', '-100%'] }}
          transition={{ duration: 80, repeat: Infinity, ease: 'linear' }}
          className="whitespace-nowrap flex gap-12 items-center"
        >
          {tickerItems.map((text, i) => (
            <span key={i} className="text-[10px] font-mono uppercase tracking-widest font-bold text-white/90">
              {text}
            </span>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
