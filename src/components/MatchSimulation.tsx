import React from 'react';
import { Match, Commentary, WagonWheelPoint, FieldPosition } from '../types';
import { db, handleFirestoreError, OperationType, auth } from '../firebase';
import { doc, updateDoc, arrayUnion } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Zap } from 'lucide-react';

interface MatchSimulationProps {
  match: Match;
}

export const MatchSimulation: React.FC<MatchSimulationProps> = ({ match }) => {
  const isAdmin = auth.currentUser?.email === 'hiteshmalhotra622@gmail.com';

  const simulateBall = async () => {
    if (!isAdmin) return;
    const outcomes = ['0', '1', '2', '3', '4', '6', 'W', 'Wd', 'Nb'];
    const outcome = outcomes[Math.floor(Math.random() * outcomes.length)];
    
    const newMatch = { ...match };
    const isTeamA = newMatch.battingTeamId === newMatch.teamA.id;
    const battingScore = isTeamA ? newMatch.scoreA : newMatch.scoreB;
    
    let runs = 0;
    let wickets = 0;
    let isWicket = false;
    let isBoundary = false;

    if (outcome === 'W') {
      wickets = 1;
      isWicket = true;
    } else if (outcome === 'Wd' || outcome === 'Nb') {
      runs = 1;
    } else {
      runs = parseInt(outcome) || 0;
      if (runs === 4 || runs === 6) isBoundary = true;
    }

    battingScore.runs += runs;
    battingScore.wickets += wickets;
    
    // Cricket over logic
    let currentOvers = battingScore.overs;
    let oversInt = Math.floor(currentOvers);
    let balls = Math.round((currentOvers - oversInt) * 10);
    
    balls++;
    let isOverEnd = false;
    if (balls >= 6) {
      oversInt++;
      balls = 0;
      isOverEnd = true;
    }
    battingScore.overs = oversInt + (balls / 10);

    const newCommentary: Commentary = {
      id: Math.random().toString(36).substr(2, 9),
      text: isWicket ? `WICKET! ${newMatch.striker.name} is gone. Outcome: ${outcome}` : 
            isBoundary ? `${outcome === '6' ? 'SIX!' : 'FOUR!'} ${newMatch.striker.name} hits it clean.` :
            `${newMatch.striker.name} takes ${runs} run(s). Outcome: ${outcome}`,
      type: isWicket ? 'wicket' : isBoundary ? 'boundary' : 'ball',
      timestamp: Date.now(),
      over: oversInt,
      ball: balls === 0 ? 6 : balls
    };

    const updatedHistory = [...match.history];
    if (isOverEnd) {
      updatedHistory.push({ over: oversInt, runs: battingScore.runs });
    }

    // Update Wagon Wheel if runs were scored
    let updatedWagonWheel = [...match.wagonWheel];
    if (runs > 0 && !isWicket) {
      const newPoint: WagonWheelPoint = {
        angle: Math.floor(Math.random() * 360),
        distance: runs >= 4 ? 80 + Math.random() * 20 : 20 + Math.random() * 40,
        runs: runs,
        bowler: newMatch.bowler.name,
        batsman: newMatch.striker.name,
        commentary: newCommentary.text,
        over: oversInt,
        ball: balls === 0 ? 6 : balls
      };
      updatedWagonWheel = [...updatedWagonWheel, newPoint].slice(-15); // Keep last 15 shots
    }

    // Randomly shift a fielder occasionally (excluding WK and Bowler)
    let updatedFielding = [...match.fielding];
    if (Math.random() > 0.5 && updatedFielding.length > 2) {
      const fielderIndex = Math.floor(Math.random() * (updatedFielding.length - 2)) + 2;
      updatedFielding[fielderIndex] = {
        ...updatedFielding[fielderIndex],
        angle: (updatedFielding[fielderIndex].angle + (Math.random() * 20 - 10) + 360) % 360,
        distance: Math.max(20, Math.min(95, updatedFielding[fielderIndex].distance + (Math.random() * 10 - 5)))
      };
    }

    // AI Win Probability & Insight Logic (Simulated for speed, but structured for Gemini)
    const currentWinProb = match.winProbability || 50;
    let newWinProb = currentWinProb;
    
    if (isWicket) {
      newWinProb = Math.max(10, currentWinProb - (isTeamA ? 8 : -8));
    } else if (isBoundary) {
      newWinProb = Math.min(90, currentWinProb + (isTeamA ? 5 : -5));
    } else {
      newWinProb = Math.max(10, Math.min(90, currentWinProb + (Math.random() * 2 - 1)));
    }

    const insights = [
      `${newMatch.striker.name} is looking dangerous. The bowling side needs a plan.`,
      `Pressure is mounting on ${isTeamA ? newMatch.teamA.shortName : newMatch.teamB.shortName}.`,
      `The win probability has shifted towards ${newWinProb > 50 ? newMatch.teamA.shortName : newMatch.teamB.shortName}.`,
      `Critical phase of the match. Every run counts now.`,
      `Gemini Insight: The projected score is now ${battingScore.runs + 60}.`
    ];
    const newInsight = insights[Math.floor(Math.random() * insights.length)];

    try {
      const matchRef = doc(db, 'matches', match.id);
      await updateDoc(matchRef, {
        [`score${isTeamA ? 'A' : 'B'}`]: battingScore,
        lastBalls: [outcome, ...match.lastBalls.slice(0, 5)],
        commentary: arrayUnion(newCommentary),
        history: updatedHistory,
        wagonWheel: updatedWagonWheel,
        fielding: updatedFielding,
        lastEvent: isWicket ? 'W' : (outcome === '4' || outcome === '6' ? outcome : null),
        winProbability: Math.round(newWinProb),
        aiInsight: newInsight
      });
      
      setTimeout(async () => {
        await updateDoc(matchRef, { lastEvent: null });
      }, 3500);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `matches/${match.id}`);
    }
  };

  return (
    <div className={`p-3 xl:p-4 border rounded-xl flex items-center gap-4 transition-colors ${match.isSimulation ? 'bg-slate-900 border-slate-800' : 'bg-orange-500/10 border-orange-500/30'}`}>
      <div className="flex-1">
        <h4 className={`text-sm font-bold ${match.isSimulation ? 'text-white' : 'text-orange-500'}`}>
          {match.isSimulation ? 'Simulation Control' : 'Live Broadcast Mode'}
        </h4>
        <p className="text-slate-400 text-[10px] xl:text-xs">
          {match.isSimulation 
            ? 'Simulate real-time match events to test the scoreboard.' 
            : 'Broadcasting real-time data. Manual override enabled for Director.'}
        </p>
      </div>
      <Button 
        variant="outline" 
        size="sm" 
        onClick={simulateBall}
        disabled={!isAdmin}
        className={`bg-orange-500 hover:bg-orange-600 text-white border-none transition-all ${!isAdmin ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        <Zap className="w-4 h-4 mr-2" />
        {isAdmin ? (match.isSimulation ? 'Next Ball' : 'Override Ball') : 'Admin Only'}
      </Button>
    </div>
  );
};
