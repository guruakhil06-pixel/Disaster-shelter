import { Card } from './Card';

export function AlgorithmFlowchartCard() {
  const steps = [
    'Select next Pending family F',
    'Evaluate all Shelters S[1..n]',
    'Check Capacity, Food & Medical',
    'Filter Suitable Shelters',
    'Pick min distanceKm (first wins tie)',
    'Assign F, update beds & food (or Unallocated)',
  ];

  return (
    <Card className="p-5">
      <h2 className="font-display text-base font-bold text-brand-purple-dark">
        Allocation Flowchart
      </h2>
      <p className="text-xs text-slate-500">
        Execution flow for each family in registration order
      </p>

      <div className="mt-4 flex flex-col items-center gap-2">
        {steps.map((label, idx) => (
          <div key={label} className="flex w-full max-w-md flex-col items-center">
            <div
              className={`w-full rounded-xl border px-4 py-2.5 text-center text-xs font-semibold ${
                idx === 3 || idx === 4
                  ? 'border-brand-orange/45 bg-brand-orange-light text-[#9A4200]'
                  : 'border-brand-purple/25 bg-brand-purple-light/60 text-brand-purple-dark'
              }`}
            >
              {idx + 1}. {label}
            </div>
            {idx < steps.length - 1 ? (
              <svg width="16" height="18" viewBox="0 0 16 18" aria-hidden="true">
                <path d="M8 0 V13 M4 10 L8 15 L12 10" fill="none" stroke="#673AB7" strokeWidth="1.8" />
              </svg>
            ) : null}
          </div>
        ))}
      </div>
    </Card>
  );
}

export function OopClassDiagramCard() {
  return (
    <Card className="p-5">
      <h2 className="font-display text-base font-bold text-brand-purple-dark">
        OOP Class Diagram
      </h2>
      <p className="text-xs text-slate-500">
        Connected domain entities inside <code className="font-semibold">src/domain/</code>
      </p>

      <div className="mt-4 overflow-x-auto">
        <svg viewBox="0 0 700 250" className="min-w-[580px] w-full" role="img" aria-label="OOP class diagram showing Family, ResourceNeed, Shelter, Allocation, and AllocationEngine">
          <defs>
            <marker id="oop-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#673AB7" />
            </marker>
          </defs>

          {/* Family */}
          <g transform="translate(14, 16)">
            <rect width="175" height="110" rx="12" fill="#FFFFFF" stroke="#673AB7" strokeWidth="1.8" />
            <rect width="175" height="28" rx="12" fill="#673AB7" />
            <text x="87" y="18" textAnchor="middle" className="fill-white text-[12px] font-bold">Family</text>
            <text x="12" y="48" className="fill-slate-700 text-[10.5px]">+ id, name, members</text>
            <text x="12" y="64" className="fill-slate-700 text-[10.5px]">+ medicalRequired, status</text>
            <text x="12" y="80" className="fill-slate-700 text-[10.5px]">+ allocatedShelterId?</text>
            <text x="12" y="98" className="fill-brand-purple text-[10.5px] font-semibold">+ getResourceNeed()</text>
          </g>

          {/* ResourceNeed */}
          <g transform="translate(14, 152)">
            <rect width="175" height="74" rx="12" fill="#FFF0E3" stroke="#FF8A32" strokeWidth="1.6" />
            <text x="87" y="22" textAnchor="middle" className="fill-[#A84A00] text-[12px] font-bold">ResourceNeed</text>
            <text x="12" y="44" className="fill-slate-700 text-[10.5px]">+ foodUnitsRequired</text>
            <text x="12" y="60" className="fill-slate-700 text-[10.5px]">+ medicalRequired</text>
          </g>

          {/* AllocationEngine */}
          <g transform="translate(258, 42)">
            <rect width="184" height="86" rx="12" fill="#EEE7FA" stroke="#39205F" strokeWidth="1.8" />
            <rect width="184" height="28" rx="12" fill="#39205F" />
            <text x="92" y="18" textAnchor="middle" className="fill-white text-[12px] font-bold">AllocationEngine</text>
            <text x="12" y="49" className="fill-brand-purple-dark text-[10.5px] font-semibold">+ allocate(families, shelters)</text>
            <text x="12" y="68" className="fill-brand-purple-dark text-[10.5px] font-semibold">+ *allocateSteps(...)</text>
          </g>

          {/* Allocation */}
          <g transform="translate(258, 152)">
            <rect width="184" height="78" rx="12" fill="#FFFFFF" stroke="#FF8A32" strokeWidth="1.6" />
            <text x="92" y="21" textAnchor="middle" className="fill-[#A84A00] text-[12px] font-bold">Allocation</text>
            <text x="12" y="41" className="fill-slate-700 text-[10.5px]">+ familyId, shelterId</text>
            <text x="12" y="57" className="fill-slate-700 text-[10.5px]">+ distanceKm, status, reason</text>
          </g>

          {/* Shelter */}
          <g transform="translate(505, 16)">
            <rect width="180" height="132" rx="12" fill="#FFFFFF" stroke="#673AB7" strokeWidth="1.8" />
            <rect width="180" height="28" rx="12" fill="#673AB7" />
            <text x="90" y="18" textAnchor="middle" className="fill-white text-[12px] font-bold">Shelter</text>
            <text x="12" y="48" className="fill-slate-700 text-[10.5px]">+ id, name, totalCapacity</text>
            <text x="12" y="64" className="fill-slate-700 text-[10.5px]">+ occupied, distanceKm</text>
            <text x="12" y="80" className="fill-slate-700 text-[10.5px]">+ foodAvailable, hasMedical</text>
            <text x="12" y="98" className="fill-brand-purple text-[10.5px] font-semibold">+ remainingCapacity()</text>
            <text x="12" y="114" className="fill-brand-purple text-[10.5px] font-semibold">+ canAccommodate() / assign()</text>
          </g>

          {/* Connectors */}
          <line x1="101" y1="126" x2="101" y2="148" stroke="#673AB7" strokeWidth="1.6" markerEnd="url(#oop-arrow)" />
          <line x1="189" y1="78" x2="254" y2="78" stroke="#673AB7" strokeWidth="1.6" markerEnd="url(#oop-arrow)" />
          <line x1="505" y1="78" x2="446" y2="78" stroke="#673AB7" strokeWidth="1.6" markerEnd="url(#oop-arrow)" />
          <line x1="350" y1="128" x2="350" y2="148" stroke="#673AB7" strokeWidth="1.6" markerEnd="url(#oop-arrow)" />
        </svg>
      </div>
    </Card>
  );
}
