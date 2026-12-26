'use client';

import { ClipboardList, DoorOpen, UserCheck } from 'lucide-react';
import { useState } from 'react';
import { AdminPageHeader } from '@/components/admin/ui/page-header';
import { GateDashboardSection } from '@/features/school-admin/components/gate/gate-dashboard-section';
import { GateRegisterTab } from '@/features/school-admin/components/gate/gate-register-tab';
import { StudentGateTab } from '@/features/school-admin/components/gate/student-gate-tab';
import { VisitorGateTab } from '@/features/school-admin/components/gate/visitor-gate-tab';
import { useSchoolAdminStore } from '@/features/school-admin/context/school-admin-store';
import { cn } from '@/lib/utils';

type GateTab = 'students' | 'visitors' | 'register';

export function GateAttendanceView() {
  const { gateRecords, students } = useSchoolAdminStore();
  const [activeTab, setActiveTab] = useState<GateTab>('students');

  const tabs: Array<{
    key: GateTab;
    label: string;
    icon: typeof DoorOpen;
  }> = [
    { key: 'students', label: 'Student Check-In / Out', icon: DoorOpen },
    { key: 'visitors', label: 'Visitor Management', icon: UserCheck },
    { key: 'register', label: 'Gate Register', icon: ClipboardList },
  ];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Every Day"
        title="Gate Attendance"
        description="Monitor campus entry/exit, manage student check-in/check-out, and issue visitor passes."
      />

      <GateDashboardSection gateRecords={gateRecords} students={students} />

      <div
        role="tablist"
        aria-label="Gate Attendance Sections"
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

      {activeTab === 'students' ? <StudentGateTab /> : null}
      {activeTab === 'visitors' ? <VisitorGateTab /> : null}
      {activeTab === 'register' ? <GateRegisterTab /> : null}
    </div>
  );
}
