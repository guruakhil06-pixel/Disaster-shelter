import { useState } from 'react';
import { Award, Cpu, DatabaseBackup, GraduationCap, Trash2, Users } from 'lucide-react';
import { Badge } from '../components/Badge';
import { Card } from '../components/Card';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { PROJECT_INFO } from '../constants/projectInfo';
import { useShelterStore } from '../store/ShelterContext';
import { useToast } from '../store/ToastContext';

const TECH_STACK = [
  'React 19',
  'TypeScript',
  'Vite',
  'Tailwind CSS',
  'Recharts',
  'Lucide React',
  'React Router',
  'LocalStorage',
];

const OBJECTIVES = [
  'Model displaced families, emergency shelters, and food/medical resource needs using Object-Oriented Programming.',
  'Represent family-to-shelter suitability as a bipartite model and compute nearest-suitable assignments rapidly.',
  'Prevent double allocation and enforce capacity, food stock, and medical facility constraints consistently.',
  'Provide transparent per-family evaluation traces, animated bipartite visualization, and client-side CSV reporting.',
];

export function AboutPage() {
  const { loadSampleData, clearAllData } = useShelterStore();
  const { showToast } = useToast();
  const [confirmMode, setConfirmMode] = useState<'sample' | 'clear' | null>(null);

  return (
    <div className="space-y-6">
      <Card className="glass-panel p-6 sm:p-8">
        <Badge variant="dark-purple">Problem Statement #{PROJECT_INFO.problemStatementNo}</Badge>
        <h1 className="mt-3 font-display text-2xl font-extrabold text-brand-purple-dark sm:text-3xl">
          {PROJECT_INFO.title}
        </h1>
        <p className="mt-3 max-w-4xl text-sm leading-relaxed text-slate-700">
          {PROJECT_INFO.problemStatement}
        </p>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <div className="flex items-center gap-2.5">
            <Award className="h-5 w-5 text-brand-orange" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-brand-purple-dark">
              Project Objectives
            </h2>
          </div>
          <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
            {OBJECTIVES.map((obj) => (
              <li key={obj} className="flex items-start gap-2.5 rounded-xl bg-brand-bg p-3 text-xs leading-relaxed">
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-brand-purple" />
                <span>{obj}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-2.5">
            <Cpu className="h-5 w-5 text-brand-purple" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-brand-purple-dark">
              Technology Stack & Architecture
            </h2>
          </div>
          <p className="mt-2 text-xs text-slate-600">
            100% client-side architecture with pure TypeScript OOP domain logic in{' '}
            <code>src/domain/</code> decoupled from React UI components.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {TECH_STACK.map((tech) => (
              <Badge key={tech} variant="purple">
                {tech}
              </Badge>
            ))}
          </div>

          <div className="mt-6 border-t border-brand-purple-light pt-4">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Dataset Controls
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmMode('sample')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-brand-purple-light px-3.5 py-2 text-xs font-semibold text-brand-purple-dark transition hover:bg-brand-purple hover:text-white"
              >
                <DatabaseBackup className="h-3.5 w-3.5" aria-hidden="true" />
                Load Sample Data
              </button>
              <button
                type="button"
                onClick={() => setConfirmMode('clear')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-brand-orange/40 bg-brand-orange-light px-3.5 py-2 text-xs font-semibold text-[#A84A00] transition hover:bg-brand-orange hover:text-white"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Clear All Data
              </button>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <div className="flex items-center gap-2.5">
            <GraduationCap className="h-5 w-5 text-brand-purple" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-brand-purple-dark">
              Institution & Guidance
            </h2>
          </div>
          <dl className="mt-4 space-y-3 text-sm">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                College
              </dt>
              <dd className="mt-0.5 font-semibold text-brand-purple-dark">
                {PROJECT_INFO.college}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Department
              </dt>
              <dd className="mt-0.5 font-medium text-slate-800">{PROJECT_INFO.department}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Academic Year
              </dt>
              <dd className="mt-0.5 font-medium text-slate-800">{PROJECT_INFO.academicYear}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Project Mentor
              </dt>
              <dd className="mt-0.5 font-semibold text-brand-purple">{PROJECT_INFO.mentor}</dd>
            </div>
          </dl>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-2.5">
            <Users className="h-5 w-5 text-brand-orange" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-brand-purple-dark">
              Team Members
            </h2>
          </div>
          <div className="mt-4 space-y-3">
            {PROJECT_INFO.teamMembers.map((member, index) => (
              <div
                key={member.rollNumber}
                className="flex items-center justify-between rounded-xl border border-brand-purple-light bg-brand-bg/80 px-4 py-3.5"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-purple text-xs font-bold text-white">
                    {index + 1}
                  </span>
                  <span className="font-display text-sm font-bold text-brand-purple-dark">
                    {member.name}
                  </span>
                </div>
                <Badge variant="orange">{member.rollNumber}</Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <ConfirmDialog
        open={confirmMode === 'sample'}
        title="Load Sample Data?"
        message="Restore the 3 sample families and 5 shelters and clear current allocations?"
        confirmLabel="Load Sample Data"
        tone="purple"
        onCancel={() => setConfirmMode(null)}
        onConfirm={() => {
          loadSampleData();
          setConfirmMode(null);
          showToast('Sample dataset restored.', 'purple');
        }}
      />

      <ConfirmDialog
        open={confirmMode === 'clear'}
        title="Clear All Data?"
        message="This will remove every family, shelter, and allocation record from LocalStorage."
        confirmLabel="Clear All Data"
        tone="orange"
        onCancel={() => setConfirmMode(null)}
        onConfirm={() => {
          clearAllData();
          setConfirmMode(null);
          showToast('All families, shelters, and allocations cleared.', 'orange');
        }}
      />
    </div>
  );
}
