import { PROJECT_INFO } from '../constants/projectInfo';

export function Footer() {
  const teamText = PROJECT_INFO.teamMembers
    .map((member) => `${member.name} (${member.rollNumber})`)
    .join(' • ');

  return (
    <footer className="border-t border-brand-purple-light/90 bg-white/75 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl flex-col gap-1.5 px-4 py-4 text-xs text-slate-600 sm:px-6 md:flex-row md:items-center md:justify-between">
        <p className="font-medium text-brand-purple-dark">
          {PROJECT_INFO.college} — Dept. of {PROJECT_INFO.department} ({PROJECT_INFO.academicYear})
        </p>
        <p>
          <span className="font-semibold text-brand-purple">Team:</span> {teamText}
        </p>
      </div>
    </footer>
  );
}
