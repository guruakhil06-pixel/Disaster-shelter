import type { AllocationTraceEntry } from '../domain/AllocationEngine';
import type { Family } from '../domain/Family';
import type { Shelter } from '../domain/Shelter';
import { getUnsuitableReasonLabel, type StepPhase } from './types';

interface BipartiteSvgGraphProps {
  families: Family[];
  shelters: Shelter[];
  activeEntry: AllocationTraceEntry | null;
  activePhase: StepPhase | null;
  committedEdges: Array<{ familyId: string; shelterId: string; distanceKm: number }>;
  reducedMotion: boolean;
}

export function BipartiteSvgGraph({
  families,
  shelters,
  activeEntry,
  activePhase,
  committedEdges,
  reducedMotion,
}: BipartiteSvgGraphProps) {
  const rowCount = Math.max(families.length, shelters.length, 1);
  const rowHeight = 96;
  const svgHeight = Math.max(420, rowCount * rowHeight + 60);
  const svgWidth = 820;

  const leftX = 34;
  const nodeWidth = 232;
  const nodeHeight = 72;
  const rightX = svgWidth - nodeWidth - 34;

  const getY = (index: number, total: number) => {
    const usable = svgHeight - 50;
    const step = usable / Math.max(total, 1);
    return 25 + step * index + (step - nodeHeight) / 2;
  };

  const familyCoords = new Map<string, { x: number; y: number }>();
  families.forEach((f, idx) => {
    familyCoords.set(f.id, { x: leftX, y: getY(idx, families.length) });
  });

  const shelterCoords = new Map<string, { x: number; y: number }>();
  shelters.forEach((s, idx) => {
    shelterCoords.set(s.id, { x: rightX, y: getY(idx, shelters.length) });
  });

  const isIdle = activeEntry === null;

  return (
    <div className="w-full overflow-x-auto rounded-2xl border border-brand-purple-light bg-white/90 p-3 shadow-purple-sm">
      <svg
        viewBox={`0 0 ${svgWidth} ${svgHeight}`}
        className="h-auto min-w-[680px] w-full"
        role="img"
        aria-label="Bipartite matching graph between families and emergency shelters"
      >
        <defs>
          <marker
            id="arrow-orange"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#FF8A32" />
          </marker>
        </defs>

        <text x={leftX} y={18} className="fill-brand-purple-dark text-[11px] font-bold uppercase tracking-wider">
          Displaced Families (Left Set)
        </text>
        <text x={rightX} y={18} className="fill-brand-purple-dark text-[11px] font-bold uppercase tracking-wider">
          Emergency Shelters (Right Set)
        </text>

        {/* Potential dashed edges when idle (before or after allocation) */}
        {isIdle &&
          families.map((family) => {
            if (family.status === 'Allocated') return null;
            const fPos = familyCoords.get(family.id);
            if (!fPos) return null;
            return shelters.map((shelter) => {
              if (!shelter.canAccommodate(family)) return null;
              const sPos = shelterCoords.get(shelter.id);
              if (!sPos) return null;
              return (
                <line
                  key={`cand-${family.id}-${shelter.id}`}
                  x1={fPos.x + nodeWidth}
                  y1={fPos.y + nodeHeight / 2}
                  x2={sPos.x}
                  y2={sPos.y + nodeHeight / 2}
                  stroke="#673AB7"
                  strokeOpacity={0.22}
                  strokeWidth={1.75}
                  strokeDasharray="6 5"
                />
              );
            });
          })}

        {/* Active evaluation candidate lines */}
        {activeEntry &&
          (activePhase === 'evaluate' || activePhase === 'connect') &&
          activeEntry.evaluatedShelters.map((ev) => {
            if (!ev.suitable) return null;
            const fPos = familyCoords.get(activeEntry.family.id);
            const sPos = shelterCoords.get(ev.shelter.id);
            if (!fPos || !sPos) return null;
            const isChosen =
              activePhase === 'connect' && activeEntry.chosenShelter?.id === ev.shelter.id;
            if (isChosen) return null;
            return (
              <line
                key={`eval-${ev.shelter.id}`}
                x1={fPos.x + nodeWidth}
                y1={fPos.y + nodeHeight / 2}
                x2={sPos.x}
                y2={sPos.y + nodeHeight / 2}
                stroke="#673AB7"
                strokeOpacity={0.45}
                strokeWidth={2}
                strokeDasharray="5 4"
              />
            );
          })}

        {/* Committed allocation edges */}
        {committedEdges.map((edge) => {
          const fPos = familyCoords.get(edge.familyId);
          const sPos = shelterCoords.get(edge.shelterId);
          if (!fPos || !sPos) return null;
          const midX = (fPos.x + nodeWidth + sPos.x) / 2;
          const midY = (fPos.y + sPos.y + nodeHeight) / 2;
          return (
            <g key={`commit-${edge.familyId}-${edge.shelterId}`}>
              <line
                x1={fPos.x + nodeWidth}
                y1={fPos.y + nodeHeight / 2}
                x2={sPos.x - 4}
                y2={sPos.y + nodeHeight / 2}
                stroke="#FF8A32"
                strokeWidth={3}
                markerEnd="url(#arrow-orange)"
              />
              <rect
                x={midX - 24}
                y={midY - 11}
                width={48}
                height={20}
                rx={10}
                fill="#FFF0E3"
                stroke="#FF8A32"
                strokeWidth={1}
              />
              <text
                x={midX}
                y={midY + 3}
                textAnchor="middle"
                className="fill-[#A84A00] text-[10px] font-bold"
              >
                {edge.distanceKm} km
              </text>
            </g>
          );
        })}

        {/* Animated drawing edge for currently chosen shelter */}
        {activeEntry &&
          activePhase === 'connect' &&
          activeEntry.chosenShelter &&
          (() => {
            const fPos = familyCoords.get(activeEntry.family.id);
            const sPos = shelterCoords.get(activeEntry.chosenShelter.id);
            if (!fPos || !sPos) return null;
            return (
              <line
                key={`anim-${activeEntry.family.id}-${activeEntry.chosenShelter.id}`}
                x1={fPos.x + nodeWidth}
                y1={fPos.y + nodeHeight / 2}
                x2={sPos.x - 4}
                y2={sPos.y + nodeHeight / 2}
                stroke="#FF8A32"
                strokeWidth={3.5}
                markerEnd="url(#arrow-orange)"
                className={reducedMotion ? '' : 'animate-draw-edge'}
                style={
                  reducedMotion
                    ? undefined
                    : { strokeDasharray: 460, strokeDashoffset: 460 }
                }
              />
            );
          })()}

        {/* Left column: Family nodes */}
        {families.map((family) => {
          const pos = familyCoords.get(family.id);
          if (!pos) return null;
          const isActive = activeEntry?.family.id === family.id;
          const isAllocated = family.status === 'Allocated';
          const isUnallocated = family.status === 'Unallocated';

          return (
            <g key={family.id} transform={`translate(${pos.x}, ${pos.y})`}>
              <rect
                width={nodeWidth}
                height={nodeHeight}
                rx={14}
                fill={isActive ? '#EEE7FA' : '#FFFFFF'}
                stroke={isActive ? '#FF8A32' : isAllocated ? '#673AB7' : '#D9CCF3'}
                strokeWidth={isActive ? 2.5 : 1.5}
              />
              <text x={14} y={24} className="fill-brand-purple-dark text-[13px] font-bold">
                {family.name} ({family.id})
              </text>
              <text x={14} y={42} className="fill-slate-600 text-[11px] font-medium">
                Members: {family.members} · Food: {family.members}
              </text>
              <text
                x={14}
                y={59}
                className={`text-[10px] font-bold ${
                  isAllocated
                    ? 'fill-brand-purple'
                    : isUnallocated
                      ? 'fill-brand-orange'
                      : 'fill-slate-500'
                }`}
              >
                Status: {family.status}
              </text>
              {family.medicalRequired ? (
                <g transform="translate(162, 14)">
                  <rect width={56} height={20} rx={10} fill="#FFF0E3" stroke="#FF8A32" strokeWidth={1} />
                  <text x={28} y={13.5} textAnchor="middle" className="fill-[#A84A00] text-[10px] font-bold">
                    + Medical
                  </text>
                </g>
              ) : null}
            </g>
          );
        })}

        {/* Right column: Shelter nodes */}
        {shelters.map((shelter) => {
          const pos = shelterCoords.get(shelter.id);
          if (!pos) return null;
          const evalInfo = activeEntry?.evaluatedShelters.find(
            (e) => e.shelter.id === shelter.id,
          );
          const isEvaluating =
            activeEntry && (activePhase === 'evaluate' || activePhase === 'connect');
          const isSuitable = Boolean(evalInfo?.suitable);
          const isChosen =
            activePhase === 'connect' && activeEntry?.chosenShelter?.id === shelter.id;
          const isDimmed = Boolean(isEvaluating && !isSuitable);

          return (
            <g
              key={shelter.id}
              transform={`translate(${pos.x}, ${pos.y})`}
              opacity={isDimmed ? 0.42 : 1}
              className="transition-opacity duration-200"
            >
              <rect
                width={nodeWidth}
                height={nodeHeight}
                rx={14}
                fill={isChosen ? '#FFF0E3' : isSuitable && isEvaluating ? '#EEE7FA' : '#FFFFFF'}
                stroke={isChosen ? '#FF8A32' : isSuitable && isEvaluating ? '#673AB7' : '#D9CCF3'}
                strokeWidth={isChosen ? 2.8 : isSuitable && isEvaluating ? 2.2 : 1.5}
              />
              <text x={14} y={24} className="fill-brand-purple-dark text-[13px] font-bold">
                {shelter.name} ({shelter.distanceKm} km)
              </text>
              <text x={14} y={42} className="fill-slate-600 text-[11px] font-medium">
                Remaining: {shelter.remainingCapacity()}/{shelter.totalCapacity} · Food: {shelter.foodAvailable}
              </text>
              <text x={14} y={59} className="fill-slate-500 text-[10px] font-semibold">
                {shelter.hasMedical ? 'Medical Ready' : 'No Medical'}
              </text>
              {isDimmed && evalInfo ? (
                <g transform="translate(110, 44)">
                  <rect width={110} height={19} rx={8} fill="#FFF0E3" stroke="#FF8A32" strokeWidth={0.8} />
                  <text x={55} y={13} textAnchor="middle" className="fill-[#A84A00] text-[9.5px] font-bold">
                    {getUnsuitableReasonLabel(evalInfo)}
                  </text>
                </g>
              ) : null}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
