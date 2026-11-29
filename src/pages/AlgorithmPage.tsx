import { AlertCircle, BookOpen, Cpu, Utensils } from 'lucide-react';
import { AlgorithmFlowchartCard, OopClassDiagramCard } from '../components/AlgorithmDiagrams';
import { Badge } from '../components/Badge';
import { Card } from '../components/Card';
import { PROJECT_INFO } from '../constants/projectInfo';
import { FOOD_PER_MEMBER } from '../domain/Family';

const TEN_STEPS = [
  'Loop through all registered shelters for the current pending family (skipping families already allocated).',
  'Capacity check: verify totalCapacity - occupied >= family.members.',
  'Food check: verify foodAvailable >= family.members * FOOD_PER_MEMBER.',
  'Medical check: if family.medicalRequired is true, verify shelter.hasMedical is true.',
  'Collect every shelter that passes all checks into the suitable shelter set.',
  'Select the suitable shelter with the smallest distanceKm (first registered shelter wins distance ties).',
  'Increase the selected shelter occupied count by family.members.',
  'Reduce the selected shelter foodAvailable by family.members * FOOD_PER_MEMBER.',
  'Record the Allocation result with timestamp and human-readable selection reason.',
  'If the suitable set is empty, mark the family Unallocated with the specific constraint shortfall.',
];

const PSEUDOCODE = `for each family in families (in registration order):
  if family.status == "Allocated": continue

  suitable = []
  for each shelter in shelters:
    if (shelter.totalCapacity - shelter.occupied >= family.members)
       and (shelter.foodAvailable >= family.members * FOOD_PER_MEMBER)
       and (not family.medicalRequired or shelter.hasMedical):
      suitable.add(shelter)

  if suitable is empty:
    family.status = "Unallocated"
    record Allocation(null, reason="No suitable shelter")
  else:
    best = min(suitable, key = shelter.distanceKm) // tie-break: first registered
    best.occupied += family.members
    best.foodAvailable -= family.members * FOOD_PER_MEMBER
    family.status = "Allocated"
    record Allocation(best, reason="Nearest suitable shelter")`;

export function AlgorithmPage() {
  return (
    <div className="space-y-6">
      <div>
        <Badge variant="purple">{PROJECT_INFO.algorithmLabel}</Badge>
        <h1 className="mt-2 font-display text-2xl font-bold text-brand-purple-dark">
          Algorithm Explanation & OOP Architecture
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Formal walkthrough of the bipartite allocation model, constraints, complexity, and OOP classes.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-brand-purple" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-brand-purple-dark">
              10-Step Greedy Logic
            </h2>
          </div>
          <ol className="mt-4 space-y-2 text-xs leading-relaxed text-slate-700">
            {TEN_STEPS.map((step, index) => (
              <li key={step} className="flex items-start gap-2.5 rounded-xl bg-brand-bg px-3 py-2">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-purple text-[11px] font-bold text-white">
                  {index + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </Card>

        <AlgorithmFlowchartCard />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="font-display text-base font-bold text-brand-purple-dark">
            Algorithm Pseudocode
          </h2>
          <pre className="mt-3 overflow-x-auto rounded-xl bg-brand-purple-dark p-4 text-xs leading-relaxed text-brand-purple-light">
            <code>{PSEUDOCODE}</code>
          </pre>
        </Card>

        <OopClassDiagramCard />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="p-5">
          <div className="flex items-center gap-2">
            <Cpu className="h-5 w-5 text-brand-purple" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-brand-purple-dark">
              Time & Space Complexity
            </h2>
          </div>
          <p className="mt-3 text-sm font-bold text-brand-purple">
            Time: O(F × S) &nbsp;|&nbsp; Space: O(F + S)
          </p>
          <p className="mt-2 text-xs leading-relaxed text-slate-600">
            For <strong>F</strong> registered families and <strong>S</strong> shelters, each pending
            family scans all <strong>S</strong> shelters once to filter suitability and select the
            minimum distance. Trace storage scales linearly with evaluated pairs.
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-2">
            <Utensils className="h-5 w-5 text-brand-orange" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-brand-purple-dark">
              Food Consumption Assumption
            </h2>
          </div>
          <p className="mt-3 text-sm font-bold text-[#A84A00]">
            FOOD_PER_MEMBER = {FOOD_PER_MEMBER} unit per person
          </p>
          <p className="mt-2 text-xs leading-relaxed text-slate-600">
            Each family member consumes exactly <strong>{FOOD_PER_MEMBER}</strong> food unit. This
            is defined as a single named constant (<code>FOOD_PER_MEMBER</code>) in{' '}
            <code>src/domain/Family.ts</code> to stay aligned with the reference Java model.
          </p>
        </Card>

        <Card className="border-brand-orange/40 bg-brand-orange-light/55 p-5">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-brand-orange" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-[#9A4200]">
              Limitations & Future Scope
            </h2>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-[#7B3500]">
            This system implements <strong>{PROJECT_INFO.algorithmLabel}</strong>. Greedy
            selection is fast and fair by registration order, but it is not guaranteed to maximise
            the total number of allocated families across all edge cases.
          </p>
          <p className="mt-2 text-xs font-medium text-[#7B3500]">
            <strong>Future Scope:</strong> Future extensions could evaluate global maximum
            bipartite matching or min-cost flow formulations for global optimality.
          </p>
        </Card>
      </div>

      <Card className="p-5">
        <h2 className="font-display text-base font-bold text-brand-purple-dark">
          Worked Example (Preloaded Sample Dataset)
        </h2>
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="rounded-xl bg-brand-bg p-3.5 text-xs">
            <p className="font-bold text-brand-purple-dark">1. Raju (5 members, Medical: Yes)</p>
            <p className="mt-1 text-slate-600">
              Suitable: Mayuri (3 km), Sr (5 km). Nearest: <strong>Mayuri (3 km)</strong>.
              Mayuri becomes 5/10 occupied, 20 food left.
            </p>
          </div>
          <div className="rounded-xl bg-brand-bg p-3.5 text-xs">
            <p className="font-bold text-brand-purple-dark">2. Rao (6 members, Medical: No)</p>
            <p className="mt-1 text-slate-600">
              Suitable: SV (2 km), Sr (5 km), AIIMS (1 km). Nearest: <strong>AIIMS (1 km)</strong>.
              AIIMS becomes 6/12 occupied, 18 food left.
            </p>
          </div>
          <div className="rounded-xl bg-brand-bg p-3.5 text-xs">
            <p className="font-bold text-brand-purple-dark">3. Chari (4 members, Medical: Yes)</p>
            <p className="mt-1 text-slate-600">
              Suitable: Mayuri (3 km, 5 beds left), Sr (5 km). Nearest: <strong>Mayuri (3 km)</strong>.
              Remaining capacities: Mayuri 1, SV 6, Sr 8, AIIMS 6, IIT 3.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
