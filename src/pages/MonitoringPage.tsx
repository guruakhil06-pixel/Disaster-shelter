import { useMemo, useState } from 'react';
import { Building2, MapPin, Search, Stethoscope, Utensils } from 'lucide-react';
import { OccupancyDistanceChart } from '../charts/OccupancyDistanceChart';
import { Badge } from '../components/Badge';
import { Card } from '../components/Card';
import type { Shelter } from '../domain/Shelter';
import { useShelterStore } from '../store/ShelterContext';

function getShelterStatus(shelter: Shelter): {
  label: 'Available' | 'Nearly Full' | 'Full';
  variant: 'purple' | 'orange' | 'dark-purple';
  dot: 'green' | 'orange' | 'red';
} {
  const remaining = shelter.remainingCapacity();
  const pct = (shelter.occupied / shelter.totalCapacity) * 100;
  if (remaining <= 0) {
    return { label: 'Full', variant: 'dark-purple', dot: 'red' };
  }
  if (pct >= 75) {
    return { label: 'Nearly Full', variant: 'orange', dot: 'orange' };
  }
  return { label: 'Available', variant: 'purple', dot: 'green' };
}

export function MonitoringPage() {
  const { shelters } = useShelterStore();
  const [search, setSearch] = useState('');
  const [medicalOnly, setMedicalOnly] = useState(false);
  const [availableOnly, setAvailableOnly] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return shelters.filter((s) => {
      if (q && !s.name.toLowerCase().includes(q) && !s.id.toLowerCase().includes(q)) {
        return false;
      }
      if (medicalOnly && !s.hasMedical) return false;
      if (availableOnly && s.remainingCapacity() <= 0) return false;
      return true;
    });
  }, [shelters, search, medicalOnly, availableOnly]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-brand-purple-dark">
          Shelter Capacity Monitoring
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Real-time view of remaining beds, food stock, medical readiness, and distance metrics.
        </p>
      </div>

      <Card className="p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:max-w-xs">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by shelter name or ID..."
              aria-label="Filter shelters"
              className="w-full rounded-xl border border-brand-purple-light bg-brand-bg/60 py-2 pr-3 pl-9 text-sm text-brand-purple-dark focus:border-brand-purple focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-purple/20"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMedicalOnly((prev) => !prev)}
              aria-pressed={medicalOnly}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                medicalOnly
                  ? 'border-brand-purple bg-brand-purple text-white'
                  : 'border-brand-purple-light bg-white text-brand-purple-dark hover:bg-brand-purple-light'
              }`}
            >
              <Stethoscope className="h-3.5 w-3.5" aria-hidden="true" />
              Medical Only
            </button>
            <button
              type="button"
              onClick={() => setAvailableOnly((prev) => !prev)}
              aria-pressed={availableOnly}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                availableOnly
                  ? 'border-brand-orange bg-brand-orange text-white'
                  : 'border-brand-purple-light bg-white text-brand-purple-dark hover:bg-brand-orange-light'
              }`}
            >
              Available Capacity Only
            </button>
          </div>
        </div>
      </Card>

      {filtered.length === 0 ? (
        <Card className="flex flex-col items-center justify-center p-12 text-center">
          <Building2 className="h-8 w-8 text-brand-purple" aria-hidden="true" />
          <p className="mt-3 font-display text-base font-bold text-brand-purple-dark">
            No Shelters Match Active Filters
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Adjust search text or toggle off filters to view all shelters.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((shelter) => {
            const status = getShelterStatus(shelter);
            const remaining = shelter.remainingCapacity();
            const pct = Math.round((shelter.occupied / shelter.totalCapacity) * 100);

            return (
              <Card key={shelter.id} hoverable className="p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-brand-purple">{shelter.id}</p>
                    <h2 className="font-display text-lg font-bold text-brand-purple-dark">
                      {shelter.name}
                    </h2>
                  </div>
                  <Badge variant={status.variant} dotColor={status.dot}>
                    {status.label}
                  </Badge>
                </div>

                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-600">
                      {shelter.occupied} / {shelter.totalCapacity} occupied
                    </span>
                    <span className="text-brand-purple-dark">{remaining} remaining</span>
                  </div>
                  <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-brand-purple-light">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        status.label === 'Available' ? 'bg-brand-purple' : 'bg-brand-orange'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-brand-bg p-3 text-xs">
                  <div>
                    <p className="flex items-center gap-1 text-slate-500">
                      <MapPin className="h-3 w-3 text-brand-orange" aria-hidden="true" />
                      Dist
                    </p>
                    <p className="mt-0.5 font-bold text-brand-purple-dark">
                      {shelter.distanceKm} km
                    </p>
                  </div>
                  <div>
                    <p className="flex items-center gap-1 text-slate-500">
                      <Utensils className="h-3 w-3 text-brand-purple" aria-hidden="true" />
                      Food
                    </p>
                    <p className="mt-0.5 font-bold text-brand-purple-dark">
                      {shelter.foodAvailable} units
                    </p>
                  </div>
                  <div>
                    <p className="flex items-center gap-1 text-slate-500">
                      <Stethoscope className="h-3 w-3 text-brand-purple" aria-hidden="true" />
                      Medical
                    </p>
                    <p className="mt-0.5 font-bold text-brand-purple-dark">
                      {shelter.hasMedical ? 'Yes' : 'No'}
                    </p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <OccupancyDistanceChart shelters={shelters} />
    </div>
  );
}
