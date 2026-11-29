import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card } from '../components/Card';
import type { Shelter } from '../domain/Shelter';

interface FoodAvailabilityChartProps {
  shelters: Shelter[];
}

export function FoodAvailabilityChart({ shelters }: FoodAvailabilityChartProps) {
  const data = shelters.map((s) => ({
    name: s.name,
    FoodUnits: s.foodAvailable,
  }));

  return (
    <Card className="p-5">
      <div className="mb-4">
        <h3 className="font-display text-base font-bold text-brand-purple-dark">
          Food Availability by Shelter
        </h3>
        <p className="text-xs text-slate-500">Remaining food units (1 unit per person)</p>
      </div>

      {data.length === 0 ? (
        <div className="flex h-56 items-center justify-center rounded-xl border border-dashed border-brand-purple-light text-sm text-slate-500">
          No shelters registered yet.
        </div>
      ) : (
        <div className="h-56 w-full">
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
              <Bar dataKey="FoodUnits" name="Food Units" fill="#673AB7" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
}
