import type { SchoolSetupData, StudentAttendanceStatus } from '@/features/school-admin/data/school-admin-mock-data';

const DEFAULT_DEMO_TODAY = '2026-12-25';

function parseYmdParts(dateStr: string): [number, number, number] {
  const parts = dateStr.split('-');
  return [
    Number(parts[0] ?? 0),
    Number(parts[1] ?? 0),
    Number(parts[2] ?? 0),
  ];
}

export function isValidYmd(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const [y, m, d] = parseYmdParts(dateStr);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

/**
 * Returns today's school date in YYYY-MM-DD using local calendar fields,
 * falling back to the demo date if system clock is earlier than 2026.
 */
export function getSchoolTodayDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  if (y < 2026) return DEFAULT_DEMO_TODAY;
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatSchoolTimestamp(): string {
  const now = new Date();
  const datePart = getSchoolTodayDate();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${datePart} ${hh}:${mm}`;
}

export function getDayOfWeekUtc(dateStr: string): number {
  const [y, m, d] = parseYmdParts(dateStr);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay(); // 0=Sun, 6=Sat
}

/**
 * Evaluates whether the school operates on a given YYYY-MM-DD date
 * based on `schoolSetup.workingDays` (e.g. "Monday - Saturday" or "Monday - Friday").
 */
export function isSchoolOperatingDay(
  dateStr: string,
  workingDays: SchoolSetupData['workingDays'],
): boolean {
  if (!isValidYmd(dateStr)) return false;
  const day = getDayOfWeekUtc(dateStr);
  const lower = workingDays.toLowerCase();
  if (lower.includes('friday') && !lower.includes('saturday')) {
    return day >= 1 && day <= 5;
  }
  // Default: Monday - Saturday (Sunday closed)
  return day !== 0;
}

/**
 * Enumerates operating YYYY-MM-DD dates within [startDate, endDate],
 * optionally excluding dates prior to a student's admissionDate.
 */
export function getOperatingDatesInRange(
  startDate: string,
  endDate: string,
  workingDays: string,
  admissionDate?: string,
): string[] {
  if (!isValidYmd(startDate) || !isValidYmd(endDate)) return [];
  const effectiveStart =
    admissionDate && isValidYmd(admissionDate) && admissionDate > startDate
      ? admissionDate
      : startDate;
  if (effectiveStart > endDate) return [];

  const [sy, sm, sd] = parseYmdParts(effectiveStart);
  const [ey, em, ed] = parseYmdParts(endDate);
  const cur = new Date(Date.UTC(sy, sm - 1, sd));
  const end = new Date(Date.UTC(ey, em - 1, ed));

  const dates: string[] = [];
  let guard = 0;
  while (cur <= end && guard < 400) {
    const y = cur.getUTCFullYear();
    const m = String(cur.getUTCMonth() + 1).padStart(2, '0');
    const d = String(cur.getUTCDate()).padStart(2, '0');
    const ymd = `${y}-${m}-${d}`;
    if (isSchoolOperatingDay(ymd, workingDays)) {
      dates.push(ymd);
    }
    cur.setUTCDate(cur.getUTCDate() + 1);
    guard += 1;
  }
  return dates;
}

export function calculateAttendancePercentage(
  presentCount: number,
  lateCount: number,
  denominator: number,
): number {
  if (denominator <= 0) return 0;
  return Math.round(((presentCount + lateCount) / denominator) * 100);
}

export function getStatusLabel(status: StudentAttendanceStatus): string {
  return status === 'Leave' ? 'On Leave' : status;
}

function escapeCsvCell(value: string | number | undefined): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function downloadCsv(
  filename: string,
  headers: string[],
  rows: Array<Array<string | number | undefined>>,
): void {
  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ];
  const blob = new Blob([lines.join('\r\n')], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
