'use client';

import { BarChart3, CalendarCheck, ClipboardList } from 'lucide-react';
import { useState } from 'react';
import { AdminPageHeader } from '@/components/admin/ui/page-header';
import { AttendanceRegisterTab } from '@/features/school-admin/components/attendance/attendance-register-tab';
import { AttendanceReportsTab } from '@/features/school-admin/components/attendance/attendance-reports-tab';
import { AttendanceSummaryCards } from '@/features/school-admin/components/attendance/attendance-summary-cards';
import { MarkDailyAttendanceTab } from '@/features/school-admin/components/attendance/mark-daily-attendance-tab';
import { useSchoolAdminStore } from '@/features/school-admin/context/school-admin-store';
import { getSchoolTodayDate } from '@/features/school-admin/utils/attendance-utils';
import { cn } from '@/lib/utils';

type AttendanceTab = 'daily' | 'register' | 'reports';

export function AttendanceRegisterView() {
  const { students, attendance, classes, sections } = useSchoolAdminStore();

  const defaultClass = classes.find((c) => c.status === 'Active');
  const defaultSection = defaultClass
    ? sections.find((s) => s.classId === defaultClass.id)
    : undefined;

  const [activeTab, setActiveTab] = useState<AttendanceTab>('daily');
  const [selectedDate, setSelectedDate] = useState(getSchoolTodayDate());
  const [selectedClassId, setSelectedClassId] = useState(
    defaultClass?.id ?? 'ALL',
  );
  const [selectedSectionId, setSelectedSectionId] = useState(
    defaultSection?.id ?? 'ALL',
  );

  // Separate summary-bar filter so user can inspect all classes or a specific class/section
  const [summaryClassId, setSummaryClassId] = useState('ALL');
  const [summarySectionId, setSummarySectionId] = useState('ALL');

  const summarySections =
    summaryClassId === 'ALL'
      ? []
      : sections.filter((s) => s.classId === summaryClassId);

  const tabs: Array<{
    key: AttendanceTab;
    label: string;
    icon: typeof CalendarCheck;
  }> = [
    { key: 'daily', label: 'Mark Daily Attendance', icon: CalendarCheck },
    { key: 'register', label: 'Attendance Register', icon: ClipboardList },
    { key: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
  ];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Every Day"
        title="Student Attendance"
        description="Mark daily class attendance, inspect the full register, and generate attendance reports."
      />

      {/* Attendance Dashboard Summary + Filter */}
      <section className="space-y-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-sm font-semibold text-foreground">
            Attendance Summary
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              aria-label="Summary attendance date"
              className="h-8 rounded-md border border-border bg-background px-2.5 text-xs outline-none focus:border-ring"
            />
            <select
              value={summaryClassId}
              onChange={(e) => {
                setSummaryClassId(e.target.value);
                setSummarySectionId('ALL');
              }}
              aria-label="Summary class filter"
              className="h-8 rounded-md border border-border bg-background px-2.5 text-xs outline-none focus:border-ring"
            >
              <option value="ALL">All Classes</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <select
              value={summarySectionId}
              disabled={summaryClassId === 'ALL'}
              onChange={(e) => setSummarySectionId(e.target.value)}
              aria-label="Summary section filter"
              className="h-8 rounded-md border border-border bg-background px-2.5 text-xs outline-none focus:border-ring disabled:opacity-50"
            >
              <option value="ALL">All Sections</option>
              {summarySections.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <AttendanceSummaryCards
          students={students}
          attendance={attendance}
          selectedDate={selectedDate}
          classIdFilter={summaryClassId}
          sectionIdFilter={summarySectionId}
        />
      </section>

      {/* Main Module Tabs */}
      <div
        role="tablist"
        aria-label="Student Attendance Sections"
        className="flex flex-wrap gap-1 border-b border-border pb-2"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors',
                active
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-muted/40 hover:text-foreground',
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === 'daily' ? (
        <MarkDailyAttendanceTab
          selectedDate={selectedDate}
          onDateChange={setSelectedDate}
          selectedClassId={selectedClassId}
          onClassChange={setSelectedClassId}
          selectedSectionId={selectedSectionId}
          onSectionChange={setSelectedSectionId}
        />
      ) : null}

      {activeTab === 'register' ? <AttendanceRegisterTab /> : null}

      {activeTab === 'reports' ? <AttendanceReportsTab /> : null}
    </div>
  );
}
