import type { Allocation } from '../domain/Allocation';

function escapeCsv(value: string | number | boolean | null): string {
  const str = value === null ? '' : String(value);
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportAllocationsToCsv(allocations: Allocation[]): void {
  const headers = [
    'Family ID',
    'Family Name',
    'Members',
    'Medical Required',
    'Assigned Shelter ID',
    'Assigned Shelter Name',
    'Distance (km)',
    'Status',
    'Reason',
    'Timestamp',
  ];

  const rows = allocations.map((a) =>
    [
      a.familyId,
      a.familyName,
      a.members,
      a.medicalRequired ? 'Yes' : 'No',
      a.shelterId ?? 'N/A',
      a.shelterName ?? 'Unallocated',
      a.distanceKm ?? 'N/A',
      a.status,
      a.reason,
      a.timestamp,
    ]
      .map(escapeCsv)
      .join(','),
  );

  const csvContent = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `shelter-allocation-results-${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
