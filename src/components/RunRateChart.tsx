import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { Card, CardContent } from '@/components/ui/card';

interface RunRateChartProps {
  history: { over: number; runs: number }[];
}

export const RunRateChart: React.FC<RunRateChartProps> = ({ history }) => {
  return (
    <Card className="bg-slate-900 border-slate-800 text-white h-[300px]">
      <CardContent className="p-4 h-full flex flex-col">
        <div className="text-slate-500 text-[10px] font-mono uppercase tracking-widest mb-4">Run Progression</div>
        <div className="flex-1 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={history}>
              <defs>
                <linearGradient id="colorRuns" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f97316" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
              <XAxis 
                dataKey="over" 
                stroke="#475569" 
                fontSize={10} 
                tickLine={false} 
                axisLine={false}
                label={{ value: 'Overs', position: 'insideBottom', offset: -5, fill: '#475569', fontSize: 10 }}
              />
              <YAxis 
                stroke="#475569" 
                fontSize={10} 
                tickLine={false} 
                axisLine={false}
                label={{ value: 'Runs', angle: -90, position: 'insideLeft', fill: '#475569', fontSize: 10 }}
              />
              <Tooltip 
                contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px', fontSize: '12px' }}
                itemStyle={{ color: '#f97316' }}
              />
              <Area 
                type="monotone" 
                dataKey="runs" 
                stroke="#f97316" 
                strokeWidth={2}
                fillOpacity={1} 
                fill="url(#colorRuns)" 
                animationDuration={1500}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
};
