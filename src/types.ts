export interface Team {
  id: string;
  name: string;
  shortName: string;
  logo: string;
  color: string;
}

export interface Score {
  runs: number;
  wickets: number;
  overs: number;
}

export interface PlayerStats {
  name: string;
  runs?: number;
  balls?: number;
  fours?: number;
  sixes?: number;
  overs?: number;
  wickets?: number;
  maidens?: number;
  economy?: number;
}

export interface Commentary {
  id: string;
  text: string;
  type: 'ball' | 'event' | 'wicket' | 'boundary';
  timestamp: number;
  over?: number;
  ball?: number;
}

export interface WagonWheelPoint {
  angle: number; // 0-360
  distance: number; // 0-100
  runs: number;
  bowler?: string;
  batsman?: string;
  commentary?: string;
  over?: number;
  ball?: number;
}

export interface FieldPosition {
  id: string;
  name: string;
  angle: number; // 0-360
  distance: number; // 0-100
}

export interface Match {
  id: string;
  teamA: Team;
  teamB: Team;
  status: 'live' | 'completed' | 'upcoming';
  venue: string;
  toss?: string;
  currentInnings: 1 | 2;
  battingTeamId: string;
  scoreA: Score;
  scoreB: Score;
  lastBalls: string[];
  striker: PlayerStats;
  nonStriker: PlayerStats;
  bowler: PlayerStats;
  commentary: Commentary[];
  history: { over: number; runs: number }[];
  lastEvent?: '4' | '6' | 'W' | null;
  wagonWheel: WagonWheelPoint[];
  fielding: FieldPosition[];
  startTime?: number;
  result?: string;
  winProbability?: number;
  aiInsight?: string;
  isSimulation?: boolean;
  statusText?: string;
}
