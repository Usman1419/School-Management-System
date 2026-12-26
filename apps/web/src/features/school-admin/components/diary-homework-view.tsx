'use client';

import { BookOpen, ClipboardList, Plus } from 'lucide-react';
import { useState } from 'react';
import { AdminPageHeader } from '@/components/admin/ui/page-header';
import { Button } from '@/components/ui/button';
import { DiaryDashboardSection } from '@/features/school-admin/components/diary/diary-dashboard-section';
import { DiaryEntriesTab } from '@/features/school-admin/components/diary/diary-entries-tab';
import { HomeworkFormModal } from '@/features/school-admin/components/diary/homework-form-modal';
import { HomeworkListingTab } from '@/features/school-admin/components/diary/homework-listing-tab';
import { useSchoolAdminStore } from '@/features/school-admin/context/school-admin-store';
import type { HomeworkItem } from '@/features/school-admin/data/school-admin-mock-data';
import { cn } from '@/lib/utils';

type DiaryTab = 'homework' | 'diary';

export function DiaryHomeworkView() {
  const { homework, homeworkSubmissions } = useSchoolAdminStore();
  const [activeTab, setActiveTab] = useState<DiaryTab>('homework');
  const [hwModalOpen, setHwModalOpen] = useState(false);
  const [editingHomework, setEditingHomework] = useState<HomeworkItem | null>(
    null,
  );

  const tabs: Array<{
    key: DiaryTab;
    label: string;
    icon: typeof ClipboardList;
  }> = [
    { key: 'homework', label: 'Homework Assignments', icon: ClipboardList },
    { key: 'diary', label: 'Daily Diary Entries', icon: BookOpen },
  ];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Every Day"
        title="Diary and Homework"
        description="Assign homework, track student submissions, and maintain daily class lesson diaries."
        actions={
          <Button
            onClick={() => {
              setEditingHomework(null);
              setHwModalOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Create Homework
          </Button>
        }
      />

      <DiaryDashboardSection
        homework={homework}
        submissions={homeworkSubmissions}
      />

      <div
        role="tablist"
        aria-label="Diary and Homework Sections"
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

      {activeTab === 'homework' ? (
        <HomeworkListingTab
          onEdit={(item) => {
            setEditingHomework(item);
            setHwModalOpen(true);
          }}
        />
      ) : (
        <DiaryEntriesTab />
      )}

      <HomeworkFormModal
        open={hwModalOpen}
        onClose={() => {
          setHwModalOpen(false);
          setEditingHomework(null);
        }}
        editingHomework={editingHomework}
      />
    </div>
  );
}
