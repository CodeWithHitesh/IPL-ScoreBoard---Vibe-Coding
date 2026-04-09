import React from 'react';
import { Match } from '../types';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, Trophy, MapPin } from 'lucide-react';
import { format } from 'date-fns';

interface MatchStatusCardProps {
  match: Match | any;
  type: 'previous' | 'upcoming';
}

export const MatchStatusCard: React.FC<MatchStatusCardProps> = ({ match, type }) => {
  const teamALogo = match.teamA?.logo || `https://api.dicebear.com/7.x/initials/svg?seed=${match.teamA?.shortName}&backgroundColor=333333`;
  const teamBLogo = match.teamB?.logo || `https://api.dicebear.com/7.x/initials/svg?seed=${match.teamB?.shortName}&backgroundColor=333333`;

  return (
    <Card className="bg-slate-900 border-slate-800 text-white overflow-hidden group hover:border-orange-500/50 transition-colors">
      <CardContent className="p-0">
        <div className="p-4 border-b border-slate-800 bg-slate-950/50 flex justify-between items-center">
          <div className="flex items-center gap-2">
            {type === 'previous' ? (
              <Trophy className="w-4 h-4 text-orange-500" />
            ) : (
              <Calendar className="w-4 h-4 text-blue-500" />
            )}
            <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400">
              {type === 'previous' ? 'Match Result' : 'Upcoming Match'}
            </span>
          </div>
          <Badge variant="outline" className={type === 'previous' ? 'bg-slate-800 text-slate-400' : 'bg-blue-500/10 text-blue-500 border-blue-500/20'}>
            {type === 'previous' ? 'Completed' : 'Scheduled'}
          </Badge>
        </div>
        
        <div className="p-6 space-y-6">
          <div className="flex items-center justify-between gap-4">
            <div className="flex flex-col items-center gap-2 flex-1">
              <div className="w-16 h-16 rounded-2xl bg-slate-800 p-3 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <img src={teamALogo} alt={match.teamA?.name} className="w-full h-full object-contain" referrerPolicy="no-referrer" />
              </div>
              <span className="text-xs font-bold text-center">{match.teamA?.shortName}</span>
            </div>
            
            <div className="text-center">
              <div className="text-2xl font-black italic text-slate-700">VS</div>
            </div>

            <div className="flex flex-col items-center gap-2 flex-1">
              <div className="w-16 h-16 rounded-2xl bg-slate-800 p-3 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <img src={teamBLogo} alt={match.teamB?.name} className="w-full h-full object-contain" referrerPolicy="no-referrer" />
              </div>
              <span className="text-xs font-bold text-center">{match.teamB?.shortName}</span>
            </div>
          </div>

          {type === 'previous' ? (
            <div className="text-center space-y-2">
              <div className="text-sm font-bold text-orange-500 tracking-tight uppercase italic">{match.result || match.title?.split('-')[1]?.trim() || 'Completed'}</div>
              {match.scoreA && match.scoreB && (
                <div className="flex justify-center items-center gap-3 text-[10px] font-mono text-slate-400 uppercase tracking-widest mt-2">
                  <span className="font-bold text-white">{match.teamA?.shortName} {match.scoreA?.runs}/{match.scoreA?.wickets}</span>
                  <span className="text-slate-600">vs</span>
                  <span className="font-bold text-white">{match.teamB?.shortName} {match.scoreB?.runs}/{match.scoreB?.wickets}</span>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center space-y-2">
              <div className="text-sm font-bold text-blue-500 tracking-tight uppercase italic">
                {match.startTime ? format(new Date(match.startTime), 'EEEE, MMM dd • h:mm a') : (match.title?.split(',')[1]?.split('-')[0]?.trim() || 'TBD')}
              </div>
              <div className="flex items-center justify-center gap-1 text-[10px] font-mono text-slate-500 uppercase tracking-widest mt-2">
                <MapPin className="w-3 h-3" />
                {match.venue || 'Venue TBD'}
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
