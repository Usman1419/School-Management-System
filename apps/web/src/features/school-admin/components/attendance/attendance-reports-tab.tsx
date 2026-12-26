'use client';

import { BarChart3, Download } from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { AdminBadge } from '@/components/admin/ui/badge';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { useSchoolAdminStore } from '@/features/school-admin/context/school-admin-store';
import {
  calculateAttendancePercentage,
  downloadCsv,
  getOperatingDatesInRange,
  getSchoolTodayDate,
} from '@/features/school-admin/utils/attendance-utils';
import { cn } from '@/lib/utils';

type ReportKind =
  | 'daily'
  | 'monthly'
  | 'class-wise'
  | 'student-wise'
  | 'absentees'
  | 'low-attendance';

const REPORT_TABS: Array<{ key: ReportKind; label: string }> = [
  { key: 'daily', label: 'Daily Report' },
  { key: 'monthly', label: 'Monthly Report' },
  { key: 'class-wise', label: 'Class-wise' },
  { key: 'student-wise', label: 'Student-wise' },
  { key: 'absentees', label: 'Absentees List' },
  { key: 'low-attendance', label: 'Low Attendance' },
];

export function AttendanceReportsTab() {
  const { attendance, students, classes, sections, schoolSetup } =
    useSchoolAdminStore();

  const today = getSchoolTodayDate();
  const monthStart = `${today.slice(0, 7)}-01`;

  const [reportKind, setReportKind] = useState<ReportKind>('daily');
  const [fromDate, setFromDate] = useState(monthStart);
  const [toDate, setToDate] = useState(today);
  const [classIdFilter, setClassIdFilter] = useState('ALL');
  const [lowThreshold, setLowThreshold] = useState(75);

  const studentRecords = useMemo(() => {
    return attendance.filter((a) => {
      if (a.personType !== 'Student') return false;
      if (fromDate && a.date < fromDate) return false;
      if (toDate && a.date > toDate) return false;
      if (classIdFilter !== 'ALL') {
        const cls = classes.find((c) => c.id === classIdFilter);
        const matches =
          a.classId === classIdFilter || (cls ? a.className === cls.name : false);
        if (!matches) return false;
      }
      return true;
    });
  }, [attendance, fromDate, toDate, classIdFilter, classes]);

  const dailyRows = useMemo(() => {
    const map = new Map<
      string,
      {
        date: string;
        present: number;
        absent: number;
        late: number;
        leave: number;
        total: number;
      }
    >();
    studentRecords.forEach((r) => {
      const cur = map.get(r.date) ?? {
        date: r.date,
        present: 0,
        absent: 0,
        late: 0,
        leave: 0,
        total: 0,
      };
      cur.total += 1;
      if (r.status === 'Present') cur.present += 1;
      else if (r.status === 'Absent') cur.absent += 1;
      else if (r.status === 'Late') cur.late += 1;
      else if (r.status === 'Leave') cur.leave += 1;
      map.set(r.date, cur);
    });
    return Array.from(map.values()).sort((a, b) => b.date.localeCompare(a.date));
  }, [studentRecords]);

  const monthlyRows = useMemo(() => {
    const map = new Map<
      string,
      {
        month: string;
        present: number;
        absent: number;
        late: number;
        leave: number;
        total: number;
      }
    >();
    studentRecords.forEach((r) => {
      const month = r.date.slice(0, 7);
      const cur = map.get(month) ?? {
        month,
        present: 0,
        absent: 0,
        late: 0,
        leave: 0,
        total: 0,
      };
      cur.total += 1;
      if (r.status === 'Present') cur.present += 1;
      else if (r.status === 'Absent') cur.absent += 1;
      else if (r.status === 'Late') cur.late += 1;
      else if (r.status === 'Leave') cur.leave += 1;
      map.set(month, cur);
    });
    return Array.from(map.values()).sort((a, b) => b.month.localeCompare(a.month));
  }, [studentRecords]);

  const classWiseRows = useMemo(() => {
    const map = new Map<
      string,
      {
        key: string;
        className: string;
        section: string;
        present: number;
        absent: number;
        late: number;
        leave: number;
        total: number;
      }
    >();
    studentRecords.forEach((r) => {
      const key = `${r.className}::${r.section}`;
      const cur = map.get(key) ?? {
        key,
        className: r.className,
        section: r.section,
        present: 0,
        absent: 0,
        late: 0,
        leave: 0,
        total: 0,
      };
      cur.total += 1;
      if (r.status === 'Present') cur.present += 1;
      else if (r.status === 'Absent') cur.absent += 1;
      else if (r.status === 'Late') cur.late += 1;
      else if (r.status === 'Leave') cur.leave += 1;
      map.set(key, cur);
    });
    return Array.from(map.values()).sort((a, b) =>
      a.className.localeCompare(b.className),
    );
  }, [studentRecords]);

  const studentWiseRows = useMemo(() => {
    const relevantStudents = students.filter((s) => {
      if (classIdFilter !== 'ALL' && s.classId !== classIdFilter) return false;
      return true;
    });

    return relevantStudents
      .map((stu) => {
        const operatingDates = getOperatingDatesInRange(
          fromDate,
          toDate,
          schoolSetup.workingDays,
          stu.admissionDate,
        );
        const operatingSet = new Set(operatingDates);
        const recs = studentRecords.filter(
          (r) =>
            r.personId === stu.id &&
            (operatingSet.size === 0 || operatingSet.has(r.date)),
        );
        const present = recs.filter((r) => r.status === 'Present').length;
        const absent = recs.filter((r) => r.status === 'Absent').length;
        const late = recs.filter((r) => r.status === 'Late').length;
        const leave = recs.filter((r) => r.status === 'Leave').length;
        const marked = recs.length;
        const pct = calculateAttendancePercentage(present, late, marked);
        return {
          student: stu,
          operatingDays: operatingDates.length,
          marked,
          present,
          absent,
          late,
          leave,
          pct,
        };
      })
      .sort((a, b) => a.pct - b.pct);
  }, [
    students,
    classIdFilter,
    fromDate,
    toDate,
    schoolSetup.workingDays,
    studentRecords,
  ]);

  const absenteesRows = useMemo(() => {
    return studentRecords
      .filter((r) => r.status === 'Absent')
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [studentRecords]);

  const lowAttendanceRows = useMemo(() => {
    return studentWiseRows.filter(
      (row) => row.marked > 0 && row.pct < lowThreshold,
    );
  }, [studentWiseRows, lowThreshold]);

  const handleExportActive = () => {
    if (reportKind === 'daily') {
      downloadCsv(
        'daily-attendance-report.csv',
        ['Date', 'Present', 'Absent', 'Late', 'On Leave', 'Total Marked', 'Attendance %'],
        dailyRows.map((r) => [
          r.date,
          r.present,
          r.absent,
          r.late,
          r.leave,
          r.total,
          `${calculateAttendancePercentage(r.present, r.late, r.total)}%`,
        ]),
      );
    } else if (reportKind === 'monthly') {
      downloadCsv(
        'monthly-attendance-report.csv',
        ['Month', 'Present', 'Absent', 'Late', 'On Leave', 'Total Marked', 'Attendance %'],
        monthlyRows.map((r) => [
          r.month,
          r.present,
          r.absent,
          r.late,
          r.leave,
          r.total,
          `${calculateAttendancePercentage(r.present, r.late, r.total)}%`,
        ]),
      );
    } else if (reportKind === 'class-wise') {
      downloadCsv(
        'class-wise-attendance-report.csv',
        ['Class', 'Section', 'Present', 'Absent', 'Late', 'On Leave', 'Total Marked', 'Attendance %'],
        classWiseRows.map((r) => [
          r.className,
          r.section,
          r.present,
          r.absent,
          r.late,
          r.leave,
          r.total,
          `${calculateAttendancePercentage(r.present, r.late, r.total)}%`,
        ]),
      );
    } else if (reportKind === 'student-wise' || reportKind === 'low-attendance') {
      const source =
        reportKind === 'low-attendance' ? lowAttendanceRows : studentWiseRows;
      downloadCsv(
        `${reportKind}-attendance-report.csv`,
        [
          'Admission No',
          'Student Name',
          'Class',
          'Section',
          'Operating Days',
          'Marked Days',
          'Present',
          'Absent',
          'Late',
          'On Leave',
          'Attendance %',
        ],
        source.map((r) => [
          r.student.admissionNo,
          r.student.fullName,
          r.student.className,
          r.student.section,
          r.operatingDays,
          r.marked,
          r.present,
          r.absent,
          r.late,
          r.leave,
          `${r.pct}%`,
        ]),
      );
    } else {
      downloadCsv(
        'absentees-report.csv',
        ['Date', 'Admission No', 'Student Name', 'Class', 'Section', 'Remarks'],
        absenteesRows.map((r) => [
          r.date,
          r.admissionNo ?? '',
          r.personName,
          r.className,
          r.section,
          r.remarks ?? '',
        ]),
      );
    }
    toast.success('Report exported to CSV.');
  };

  void sections;

  return (
    <div className="space-y-4">
      {/* Report Controls */}
      <div className="space-y-3 rounded-xl border border-border bg-card p-4 shadow-2xs">
        <div className="flex flex-wrap gap-1.5">
          {REPORT_TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setReportKind(t.key)}
              className={cn(
                'rounded-md border px-3 py-1.5 text-xs font-medium transition-colors',
                reportKind === t.key
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-background text-muted-foreground hover:text-foreground',
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label
              htmlFor="rep-from"
              className="mb-1 block text-xs font-medium text-muted-foreground"
            >
              From Date
            </label>
            <input
              id="rep-from"
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="h-9 w-full rounded-md border border-border bg-background px-3 text-xs outline-none focus:border-ring"
            />
          </div>

          <div>
            <label
              htmlFor="rep-to"
              className="mb-1 block text-xs font-medium text-muted-foreground"
            >
              To Date
            </label>
            <input
              id="rep-to"
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="h-9 w-full rounded-md border border-border bg-background px-3 text-xs outline-none focus:border-ring"
            />
          </div>

          <div>
            <label
              htmlFor="rep-class"
              className="mb-1 block text-xs font-medium text-muted-foreground"
            >
              Class Filter
            </label>
            <select
              id="rep-class"
              value={classIdFilter}
              onChange={(e) => setClassIdFilter(e.target.value)}
              className="h-9 w-full rounded-md border border-border bg-background px-3 text-xs outline-none focus:border-ring"
            >
              <option value="ALL">All Classes</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {reportKind === 'low-attendance' ? (
            <div>
              <label
                htmlFor="rep-threshold"
                className="mb-1 block text-xs font-medium text-muted-foreground"
              >
                Below Threshold (%)
              </label>
              <input
                id="rep-threshold"
                type="number"
                min={1}
                max={100}
                value={lowThreshold}
                onChange={(e) =>
                  setLowThreshold(
                    Math.min(100, Math.max(1, Number(e.target.value) || 75)),
                  )
                }
                className="h-9 w-full rounded-md border border-border bg-background px-3 text-xs outline-none focus:border-ring"
              />
            </div>
          ) : (
            <div className="hidden lg:block" />
          )}

          <div className="flex items-end">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleExportActive}
              className="h-9 w-full gap-1.5 text-xs"
            >
              <Download className="h-3.5 w-3.5" />
              Export Report CSV
            </Button>
          </div>
        </div>

        <p className="text-[11px] text-muted-foreground">
          Operating calendar: <strong>{schoolSetup.workingDays}</strong>.
          Student percentages exclude non-operating days and dates prior to
          admission.
        </p>
      </div>

      {/* Report Body */}
      {reportKind === 'daily' ? (
        dailyRows.length === 0 ? (
          <EmptyState
            icon={BarChart3}
            title="No daily attendance data"
            description="Adjust the date range or class filter."
          />
        ) : (
          <div className="overflow-hidden rounded-xl border border-border bg-card shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30 text-xs font-medium text-muted-foreground">
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Present</th>
                    <th className="px-4 py-3">Absent</th>
                    <th className="px-4 py-3">Late</th>
                    <th className="px-4 py-3">On Leave</th>
                    <th className="px-4 py-3">Marked</th>
                    <th className="px-4 py-3">Attendance %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {dailyRows.map((r) => {
                    const pct = calculateAttendancePercentage(
                      r.present,
                      r.late,
                      r.total,
                    );
                    return (
                      <tr key={r.date} className="hover:bg-muted/20">
                        <td className="px-4 py-3 font-medium">{r.date}</td>
                        <td className="px-4 py-3 text-emerald-700">{r.present}</td>
                        <td className="px-4 py-3 text-rose-700">{r.absent}</td>
                        <td className="px-4 py-3 text-amber-700">{r.late}</td>
                        <td className="px-4 py-3 text-sky-700">{r.leave}</td>
                        <td className="px-4 py-3">{r.total}</td>
                        <td className="px-4 py-3">
                          <AdminBadge
                            variant={pct >= 75 ? 'success' : 'warning'}
                          >
                            {pct}%
                          </AdminBadge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )
      ) : null}

      {reportKind === 'monthly' ? (
        monthlyRows.length === 0 ? (
          <EmptyState
            icon={BarChart3}
            title="No monthly attendance data"
            description="Adjust the date range or class filter."
          />
        ) : (
          <div className="overflow-hidden rounded-xl border border-border bg-card shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30 text-xs font-medium text-muted-foreground">
                    <th className="px-4 py-3">Month</th>
                    <th className="px-4 py-3">Present</th>
                    <th className="px-4 py-3">Absent</th>
                    <th className="px-4 py-3">Late</th>
                    <th className="px-4 py-3">On Leave</th>
                    <th className="px-4 py-3">Marked</th>
                    <th className="px-4 py-3">Attendance %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {monthlyRows.map((r) => {
                    const pct = calculateAttendancePercentage(
                      r.present,
                      r.late,
                      r.total,
                    );
                    return (
                      <tr key={r.month} className="hover:bg-muted/20">
                        <td className="px-4 py-3 font-medium">{r.month}</td>
                        <td className="px-4 py-3 text-emerald-700">{r.present}</td>
                        <td className="px-4 py-3 text-rose-700">{r.absent}</td>
                        <td className="px-4 py-3 text-amber-700">{r.late}</td>
                        <td className="px-4 py-3 text-sky-700">{r.leave}</td>
                        <td className="px-4 py-3">{r.total}</td>
                        <td className="px-4 py-3">
                          <AdminBadge
                            variant={pct >= 75 ? 'success' : 'warning'}
                          >
                            {pct}%
                          </AdminBadge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )
      ) : null}

      {reportKind === 'class-wise' ? (
        classWiseRows.length === 0 ? (
          <EmptyState
            icon={BarChart3}
            title="No class-wise attendance data"
            description="Adjust the date range or class filter."
          />
        ) : (
          <div className="overflow-hidden rounded-xl border border-border bg-card shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30 text-xs font-medium text-muted-foreground">
                    <th className="px-4 py-3">Class &amp; Section</th>
                    <th className="px-4 py-3">Present</th>
                    <th className="px-4 py-3">Absent</th>
                    <th className="px-4 py-3">Late</th>
                    <th className="px-4 py-3">On Leave</th>
                    <th className="px-4 py-3">Marked</th>
                    <th className="px-4 py-3">Attendance %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {classWiseRows.map((r) => {
                    const pct = calculateAttendancePercentage(
                      r.present,
                      r.late,
                      r.total,
                    );
                    return (
                      <tr key={r.key} className="hover:bg-muted/20">
                        <td className="px-4 py-3 font-medium">
                          {r.className} · {r.section}
                        </td>
                        <td className="px-4 py-3 text-emerald-700">{r.present}</td>
                        <td className="px-4 py-3 text-rose-700">{r.absent}</td>
                        <td className="px-4 py-3 text-amber-700">{r.late}</td>
                        <td className="px-4 py-3 text-sky-700">{r.leave}</td>
                        <td className="px-4 py-3">{r.total}</td>
                        <td className="px-4 py-3">
                          <AdminBadge
                            variant={pct >= 75 ? 'success' : 'warning'}
                          >
                            {pct}%
                          </AdminBadge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )
      ) : null}

      {reportKind === 'student-wise' || reportKind === 'low-attendance' ? (
        (() => {
          const rows =
            reportKind === 'low-attendance'
              ? lowAttendanceRows
              : studentWiseRows;
          if (rows.length === 0) {
            return (
              <EmptyState
                icon={BarChart3}
                title={
                  reportKind === 'low-attendance'
                    ? `No students below ${lowThreshold}% attendance`
                    : 'No student attendance data'
                }
                description="Adjust the date range, class filter, or threshold."
              />
            );
          }
          return (
            <div className="overflow-hidden rounded-xl border border-border bg-card shadow-2xs">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/30 text-xs font-medium text-muted-foreground">
                      <th className="px-4 py-3">Student</th>
                      <th className="px-4 py-3">Class &amp; Section</th>
                      <th className="px-4 py-3">Operating Days</th>
                      <th className="px-4 py-3">Marked</th>
                      <th className="px-4 py-3">Present</th>
                      <th className="px-4 py-3">Absent</th>
                      <th className="px-4 py-3">Late</th>
                      <th className="px-4 py-3">Leave</th>
                      <th className="px-4 py-3">Attendance %</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {rows.map((r) => (
                      <tr key={r.student.id} className="hover:bg-muted/20">
                        <td className="px-4 py-3">
                          <div className="font-medium text-foreground">
                            {r.student.fullName}
                          </div>
                          <div className="font-mono text-[11px] text-muted-foreground">
                            {r.student.admissionNo}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">
                          {r.student.className} · {r.student.section}
                        </td>
                        <td className="px-4 py-3 text-xs">{r.operatingDays}</td>
                        <td className="px-4 py-3 text-xs">{r.marked}</td>
                        <td className="px-4 py-3 text-emerald-700">{r.present}</td>
                        <td className="px-4 py-3 text-rose-700">{r.absent}</td>
                        <td className="px-4 py-3 text-amber-700">{r.late}</td>
                        <td className="px-4 py-3 text-sky-700">{r.leave}</td>
                        <td className="px-4 py-3">
                          <AdminBadge
                            variant={
                              r.pct >= lowThreshold ? 'success' : 'danger'
                            }
                          >
                            {r.pct}%
                          </AdminBadge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })()
      ) : null}

      {reportKind === 'absentees' ? (
        absenteesRows.length === 0 ? (
          <EmptyState
            icon={BarChart3}
            title="No absentees in this range"
            description="No students were marked Absent for the selected filters."
          />
        ) : (
          <div className="overflow-hidden rounded-xl border border-border bg-card shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30 text-xs font-medium text-muted-foreground">
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Admission No</th>
                    <th className="px-4 py-3">Student</th>
                    <th className="px-4 py-3">Class &amp; Section</th>
                    <th className="px-4 py-3">Remarks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {absenteesRows.map((r) => (
                    <tr key={r.id} className="hover:bg-muted/20">
                      <td className="whitespace-nowrap px-4 py-3 text-xs">
                        {r.date}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-muted-foreground">
                        {r.admissionNo || '—'}
                      </td>
                      <td className="px-4 py-3 font-medium">{r.personName}</td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {r.className} · {r.section}
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {r.remarks || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      ) : null}
    </div>
  );
}
