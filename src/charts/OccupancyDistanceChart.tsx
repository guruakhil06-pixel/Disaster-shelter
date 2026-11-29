import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card } from '../components/Card';
import type { Shelter } from '../domain/Shelter';

interface OccupancyDistanceChartProps {
  shelters: Shelter[];
}

export function OccupancyDistanceChart({ shelters }: OccupancyDistanceChartProps) {
  const data = shelters.map((s) => ({
    name: s.name,
    OccupancyPct: Math.round((s.occupied / s.totalCapacity) * 100),
    DistanceKm: s.distanceKm,
  }));

  return (
    <Card className="p-5">
      <div className="mb-4">
        <h2 className="font-display text-base font-bold text-brand-purple-dark">
          Occupancy Rate vs Distance Comparison
        </h2>
        <p className="text-xs text-slate-500">
          Compare utilisation percentage against distance from the crisis zone (km)
        </p>
      </div>

      {data.length === 0 ? (
        <div className="flex h-60 items-center justify-center rounded-xl border border-dashed border-brand-purple-light text-sm text-slate-500">
          No shelters available for comparison.
        </div>
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EEE7FA" />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#475569' }} />
              <YAxis
                yAxisId="left"
                domain={[0, 100]}
                unit="%"
                tick={{ fontSize: 12, fill: '#475569' }}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                unit=" km"
                tick={{ fontSize: 12, fill: '#475569' }}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: 12,
                  borderColor: '#EEE7FA',
                  boxShadow: '0 10px 28px -6px rgba(57, 32, 95, 0.14)',
                }}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar
                yAxisId="left"
                dataKey="OccupancyPct"
                name="Occupancy (%)"
                fill="#673AB7"
                radius={[6, 6, 0, 0]}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="DistanceKm"
                name="Distance (km)"
                stroke="#FF8A32"
                strokeWidth={3}
                dot={{ r: 4, fill: '#FF8A32' }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
}
