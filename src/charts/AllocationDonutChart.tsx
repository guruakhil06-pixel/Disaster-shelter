import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { Card } from '../components/Card';
import type { DashboardStats } from '../store/types';

interface AllocationDonutChartProps {
  stats: DashboardStats;
}

export function AllocationDonutChart({ stats }: AllocationDonutChartProps) {
  const data = [
    { name: 'Allocated', value: stats.allocatedFamilies, color: '#673AB7' },
    { name: 'Unallocated', value: stats.unallocatedFamilies, color: '#FF8A32' },
    { name: 'Pending', value: stats.pendingFamilies, color: '#C4B1EA' },
  ].filter((d) => d.value > 0);

  return (
    <Card className="p-5">
      <div className="mb-4">
        <h3 className="font-display text-base font-bold text-brand-purple-dark">
          Family Allocation Status
        </h3>
        <p className="text-xs text-slate-500">Distribution of registered displaced families</p>
      </div>

      {stats.totalFamilies === 0 ? (
        <div className="flex h-60 items-center justify-center rounded-xl border border-dashed border-brand-purple-light text-sm text-slate-500">
          No families registered yet.
        </div>
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                innerRadius={56}
                outerRadius={86}
                paddingAngle={4}
              >
                {data.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  borderRadius: 12,
                  borderColor: '#EEE7FA',
                  boxShadow: '0 10px 28px -6px rgba(57, 32, 95, 0.14)',
                }}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
}
