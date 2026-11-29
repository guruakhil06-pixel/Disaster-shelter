import { Card } from '../components/Card';
import type { DashboardStats } from '../store/types';

interface UtilizationGaugeCardProps {
  stats: DashboardStats;
}

export function UtilizationGaugeCard({ stats }: UtilizationGaugeCardProps) {
  const radius = 58;
  const circumference = Math.PI * radius;
  const clamped = Math.min(100, Math.max(0, stats.utilizationPercent));
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  return (
    <Card className="flex flex-col justify-between p-5">
      <div>
        <h3 className="font-display text-base font-bold text-brand-purple-dark">
          Capacity Utilisation Gauge
        </h3>
        <p className="text-xs text-slate-500">Share of total shelter beds currently occupied</p>
      </div>

      <div className="my-4 flex flex-col items-center justify-center">
        <svg viewBox="0 0 160 95" className="w-52 overflow-visible" role="img" aria-label={`Capacity utilisation ${clamped}%`}>
          <path
            d="M 22 80 A 58 58 0 0 1 138 80"
            fill="none"
            stroke="#EEE7FA"
            strokeWidth="14"
            strokeLinecap="round"
          />
          <path
            d="M 22 80 A 58 58 0 0 1 138 80"
            fill="none"
            stroke={clamped >= 80 ? '#FF8A32' : '#673AB7'}
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-500"
          />
          <text
            x="80"
            y="68"
            textAnchor="middle"
            className="fill-brand-purple-dark font-display text-2xl font-extrabold"
          >
            {clamped}%
          </text>
          <text x="80" y="86" textAnchor="middle" className="fill-slate-500 text-[11px] font-medium">
            {stats.totalOccupied} / {stats.totalCapacity} beds
          </text>
        </svg>
      </div>

      <div className="grid grid-cols-2 gap-2 rounded-xl bg-brand-bg p-3 text-center text-xs">
        <div>
          <p className="text-slate-500">Occupied</p>
          <p className="font-display text-sm font-bold text-brand-purple-dark">
            {stats.totalOccupied}
          </p>
        </div>
        <div>
          <p className="text-slate-500">Remaining</p>
          <p className="font-display text-sm font-bold text-brand-orange">
            {stats.remainingCapacity}
          </p>
        </div>
      </div>
    </Card>
  );
}
