import { useEffect, useMemo, useState } from 'react';
import { Pause, Play, RotateCcw, SkipForward } from 'lucide-react';
import { Badge } from '../components/Badge';
import { Card } from '../components/Card';
import { PROJECT_INFO } from '../constants/projectInfo';
import { AllocationEngine, type AllocationTraceEntry } from '../domain/AllocationEngine';
import { Family } from '../domain/Family';
import { Shelter } from '../domain/Shelter';
import { useShelterStore } from '../store/ShelterContext';
import { useToast } from '../store/ToastContext';
import { BipartiteSvgGraph } from '../visualization/BipartiteSvgGraph';
import { NarrationPanel } from '../visualization/NarrationPanel';
import {
  buildFrameLogMessage,
  SPEED_DELAY_MS,
  type AnimationSpeed,
  type PlaybackFrame,
  type StepPhase,
} from '../visualization/types';

export function VisualizationPage() {
  const { families, shelters, allocations, loadSampleData, runAllocation } = useShelterStore();
  const { showToast } = useToast();

  const [frames, setFrames] = useState<PlaybackFrame[]>([]);
  const [frameCursor, setFrameCursor] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<AnimationSpeed>('normal');
  const [logs, setLogs] = useState<string[]>([]);
  const [hasFinishedAnimation, setHasFinishedAnimation] = useState(false);

  const reducedMotion = useMemo(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  );

  // Build snapshot of families, shelters, and committed edges for the current animation frame
  const visualState = useMemo(() => {
    if (frameCursor >= 0 && frames[frameCursor]) {
      const currentFrame = frames[frameCursor];
      const workingFamilies = families.map((f) => f.clone());
      let workingShelters = shelters.map((s) => s.clone());
      const committedEdges: Array<{ familyId: string; shelterId: string; distanceKm: number }> = [];

      // Replay committed steps up to current step
      for (let i = 0; i < currentFrame.stepIndex; i++) {
        const past = frames.find((fr) => fr.stepIndex === i && fr.phase === 'connect')?.entry;
        if (!past) continue;
        workingShelters = past.sheltersAfter.map((s) => s.clone());
        const fam = workingFamilies.find((f) => f.id === past.family.id);
        if (fam) {
          fam.status = past.family.status;
          fam.allocatedShelterId = past.family.allocatedShelterId;
        }
        if (past.chosenShelter) {
          committedEdges.push({
            familyId: past.family.id,
            shelterId: past.chosenShelter.id,
            distanceKm: past.chosenShelter.distanceKm,
          });
        }
      }

      if (currentFrame.phase === 'connect') {
        workingShelters = currentFrame.entry.sheltersAfter.map((s) => s.clone());
        const fam = workingFamilies.find((f) => f.id === currentFrame.entry.family.id);
        if (fam) {
          fam.status = currentFrame.entry.family.status;
          fam.allocatedShelterId = currentFrame.entry.family.allocatedShelterId;
        }
      }

      return {
        displayFamilies: workingFamilies,
        displayShelters: workingShelters,
        activeEntry: currentFrame.entry as AllocationTraceEntry | null,
        activePhase: currentFrame.phase as StepPhase | null,
        committedEdges,
      };
    }

    // Idle or already persisted state
    const persistedEdges = allocations
      .filter((a) => a.status === 'Allocated' && a.shelterId && a.distanceKm !== null)
      .map((a) => ({
        familyId: a.familyId,
        shelterId: a.shelterId as string,
        distanceKm: a.distanceKm as number,
      }));

    return {
      displayFamilies: families,
      displayShelters: shelters,
      activeEntry: null,
      activePhase: null,
      committedEdges: persistedEdges,
    };
  }, [frameCursor, frames, families, shelters, allocations]);

  const advanceOneFrame = () => {
    const next = frameCursor + 1;
    if (next >= frames.length) {
      setIsPlaying(false);
      setHasFinishedAnimation(true);
      setFrameCursor(-1);
      runAllocation();
      showToast('Bipartite allocation animation complete and saved.', 'purple');
      return;
    }
    const nextFrame = frames[next];
    setFrameCursor(next);
    setLogs((oldLogs) => [...oldLogs, buildFrameLogMessage(nextFrame)]);
  };

  useEffect(() => {
    if (!isPlaying || frames.length === 0) return;
    const delay = reducedMotion ? 150 : SPEED_DELAY_MS[speed];
    const timer = window.setTimeout(() => {
      advanceOneFrame();
    }, delay);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, frameCursor, frames, speed, reducedMotion]);

  const handleRunAnimation = () => {
    const pendingCount = families.filter((f) => f.status === 'Pending').length;
    if (pendingCount === 0) {
      showToast('All families are already processed. Click RESET DEMO to replay.', 'info');
      return;
    }

    const engine = new AllocationEngine();
    const traceSteps = Array.from(
      engine.allocateSteps(
        families.map((f) => Family.fromJSON(f.toJSON())),
        shelters.map((s) => Shelter.fromJSON(s.toJSON())),
      ),
    );

    const builtFrames: PlaybackFrame[] = [];
    traceSteps.forEach((entry, stepIndex) => {
      builtFrames.push({ stepIndex, phase: 'focus', entry });
      builtFrames.push({ stepIndex, phase: 'evaluate', entry });
      builtFrames.push({ stepIndex, phase: 'connect', entry });
    });

    setFrames(builtFrames);
    setFrameCursor(0);
    setLogs([buildFrameLogMessage(builtFrames[0])]);
    setHasFinishedAnimation(false);
    setIsPlaying(true);
  };

  const handleResetDemo = () => {
    setIsPlaying(false);
    setFrames([]);
    setFrameCursor(-1);
    setLogs([]);
    setHasFinishedAnimation(false);
    loadSampleData();
    showToast('Demo reset to sample families (F1-F3) and shelters (S1-S5).', 'info');
  };

  const isRunningFrames = frameCursor >= 0 && frames.length > 0;
  const speedOrder: AnimationSpeed[] = ['slow', 'normal', 'fast'];
  const speedIndex = speedOrder.indexOf(speed);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <Badge variant="purple">{PROJECT_INFO.algorithmLabel}</Badge>
          <h1 className="mt-2 font-display text-2xl font-bold text-brand-purple-dark">
            Bipartite Matching Visualization
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Animated bipartite graph tracing live capacity, food, medical, and distance evaluation.
          </p>
        </div>

        <Card className="flex flex-wrap items-center gap-2.5 p-3">
          <button
            type="button"
            onClick={handleRunAnimation}
            disabled={isRunningFrames}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-purple px-4 py-2 text-xs font-bold text-white shadow-purple-sm transition hover:bg-brand-purple-dark disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            RUN ALLOCATION
          </button>

          <button
            type="button"
            onClick={() => setIsPlaying((prev) => !prev)}
            disabled={!isRunningFrames}
            className="inline-flex items-center gap-1.5 rounded-xl border border-brand-purple/25 bg-white px-3 py-2 text-xs font-semibold text-brand-purple-dark transition hover:bg-brand-purple-light disabled:cursor-not-allowed disabled:opacity-45"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {isPlaying ? 'Pause' : 'Resume'}
          </button>

          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              advanceOneFrame();
            }}
            disabled={!isRunningFrames}
            className="inline-flex items-center gap-1.5 rounded-xl border border-brand-purple/25 bg-white px-3 py-2 text-xs font-semibold text-brand-purple-dark transition hover:bg-brand-purple-light disabled:cursor-not-allowed disabled:opacity-45"
          >
            <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
            Next Step
          </button>

          <div className="flex items-center gap-2 rounded-xl bg-brand-bg px-3 py-1.5 text-xs">
            <label htmlFor="viz-speed" className="font-semibold text-slate-600">
              Speed:
            </label>
            <input
              id="viz-speed"
              type="range"
              min={0}
              max={2}
              step={1}
              value={speedIndex}
              onChange={(e) => setSpeed(speedOrder[Number(e.target.value)] ?? 'normal')}
              className="w-20 accent-brand-purple"
              aria-valuetext={speed}
            />
            <span className="w-12 font-bold capitalize text-brand-purple-dark">{speed}</span>
          </div>

          <button
            type="button"
            onClick={handleResetDemo}
            className="inline-flex items-center gap-1.5 rounded-xl border border-brand-orange/40 bg-brand-orange-light px-3.5 py-2 text-xs font-bold text-[#A84A00] transition hover:bg-brand-orange hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            RESET DEMO
          </button>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <BipartiteSvgGraph
            families={visualState.displayFamilies}
            shelters={visualState.displayShelters}
            activeEntry={visualState.activeEntry}
            activePhase={visualState.activePhase}
            committedEdges={visualState.committedEdges}
            reducedMotion={reducedMotion}
          />
        </div>

        <NarrationPanel
          logs={logs}
          finished={hasFinishedAnimation || allocations.length > 0}
          allocations={allocations}
          shelters={visualState.displayShelters}
        />
      </div>
    </div>
  );
}
