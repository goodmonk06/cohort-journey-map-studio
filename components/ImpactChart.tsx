'use client';

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { formatDate } from '@/lib/utils';

type ImpactDataPoint = {
  ts: string;
  impactScore: number;
  eventType: string;
  summaryMarkdown: string;
};

type ImpactChartProps = {
  events: ImpactDataPoint[];
};

export default function ImpactChart({ events }: ImpactChartProps) {
  // Calculate cumulative impact over time
  const chartData = events
    .sort((a, b) => new Date(a.ts).getTime() - new Date(b.ts).getTime())
    .reduce((acc: { date: string; impact: number; cumulative: number }[], event, index) => {
      const cumulative = index === 0
        ? event.impactScore
        : acc[index - 1].cumulative + event.impactScore;

      acc.push({
        date: formatDate(event.ts),
        impact: event.impactScore,
        cumulative,
      });

      return acc;
    }, []);

  if (chartData.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No event data to visualize
      </div>
    );
  }

  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 12 }}
            angle={-45}
            textAnchor="end"
            height={80}
          />
          <YAxis tick={{ fontSize: 12 }} />
          <Tooltip />
          <Legend />
          <ReferenceLine y={0} stroke="#666" strokeDasharray="3 3" />
          <Line
            type="monotone"
            dataKey="cumulative"
            stroke="#3b82f6"
            strokeWidth={2}
            name="Cumulative Impact"
            dot={{ r: 4 }}
          />
          <Line
            type="monotone"
            dataKey="impact"
            stroke="#10b981"
            strokeWidth={2}
            name="Event Impact"
            dot={{ r: 3 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
