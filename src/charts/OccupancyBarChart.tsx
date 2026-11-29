import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card } from '../components/Card';
import type { Shelter } from '../domain/Shelter';

interface OccupancyBarChartProps {
  shelters: Shelter[];
}

export function OccupancyBarChart({ shelters }: OccupancyBarChartProps) {
  const data = shelters.map((s) => ({
    name: s.name,
    Occupied: s.occupied,
    Remaining: s.remainingCapacity(),
  }));

  return (
    <Card className="p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="font-display text-base font-bold text-brand-purple-dark">
            Shelter Occupancy Breakdown
          </h3>
          <p className="text-xs text-slate-500">Occupied beds vs remaining capacity per shelter</p>
        </div>
      </div>

      {data.length === 0 ? (
        <div className="flex h-60 items-center justify-center rounded-xl border border-dashed border-brand-purple-light text-sm text-slate-500">
          No shelters registered yet.
        </div>
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EEE7FA" />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#475569' }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
              <Tooltip
                contentStyle={{
                  borderRadius: 12,
                  borderColor: '#EEE7FA',
                  boxShadow: '0 10px 28px -6px rgba(57, 32, 95, 0.14)',
                }}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="Occupied" stackId="cap" fill="#673AB7" radius={[0, 0, 6, 6]} />
              <Bar dataKey="Remaining" stackId="cap" fill="#FF8A32" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
}
