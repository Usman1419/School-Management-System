'use client';

import {
  BookOpen,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { AdminBadge } from '@/components/admin/ui/badge';
import { ModalDialog } from '@/components/admin/ui/modal-dialog';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { useSchoolAdminStore } from '@/features/school-admin/context/school-admin-store';
import type { DiaryEntryItem } from '@/features/school-admin/data/school-admin-mock-data';
import { getSchoolTodayDate } from '@/features/school-admin/utils/attendance-utils';

export function DiaryEntriesTab() {
  const {
    diaryEntries,
    classes,
    sections,
    subjectItems,
    staff,
    createDiaryEntry,
    updateDiaryEntry,
    deleteDiaryEntry,
  } = useSchoolAdminStore();

  const activeClasses = useMemo(
    () => classes.filter((c) => c.status === 'Active'),
    [classes],
  );
  const teachers = useMemo(
    () =>
      staff.filter(
        (s) => s.employmentCategory === 'Teaching' && s.status === 'Active',
      ),
    [staff],
  );

  const filterTeacherOptions = useMemo(() => {
    const names = new Set<string>();
    staff.forEach((s) => {
      if (s.employmentCategory === 'Teaching') {
        names.add(s.fullName);
      }
    });
    diaryEntries.forEach((d) => {
      if (d.teacherName.trim()) names.add(d.teacherName.trim());
    });
    return Array.from(names).sort((a, b) => a.localeCompare(b));
  }, [staff, diaryEntries]);

  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [classFilter, setClassFilter] = useState('ALL');
  const [sectionFilter, setSectionFilter] = useState('ALL');
  const [subjectFilter, setSubjectFilter] = useState('ALL');
  const [teacherFilter, setTeacherFilter] = useState('ALL');

  const [formOpen, setFormOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<DiaryEntryItem | null>(null);
  const [deletingEntry, setDeletingEntry] = useState<DiaryEntryItem | null>(
    null,
  );

  const today = getSchoolTodayDate();

  const [entryDate, setEntryDate] = useState(today);
  const [classId, setClassId] = useState('');
  const [sectionId, setSectionId] = useState('');
  const [subject, setSubject] = useState('');
  const [teacherName, setTeacherName] = useState('');
  const [topicCovered, setTopicCovered] = useState('');
  const [homeworkInstructions, setHomeworkInstructions] = useState('');

  useEffect(() => {
    if (!formOpen) return;
    if (editingEntry) {
      setEntryDate(editingEntry.date);
      setClassId(editingEntry.classId);
      setSectionId(editingEntry.sectionId);
      setSubject(editingEntry.subject);
      setTeacherName(editingEntry.teacherName);
      setTopicCovered(editingEntry.topicCovered);
      setHomeworkInstructions(editingEntry.homeworkInstructions);
    } else {
      const defCls = activeClasses[0];
      const defSec = defCls
        ? sections.find((s) => s.classId === defCls.id)
        : undefined;
      setEntryDate(today);
      setClassId(defCls?.id ?? '');
      setSectionId(defSec?.id ?? '');
      setSubject(subjectItems[0]?.name ?? 'Mathematics');
      setTeacherName(teachers[0]?.fullName ?? '');
      setTopicCovered('');
      setHomeworkInstructions('');
    }
  }, [
    formOpen,
    editingEntry,
    activeClasses,
    sections,
    subjectItems,
    teachers,
    today,
  ]);

  const filterSections = useMemo(() => {
    if (classFilter === 'ALL') return [];
    return sections.filter((s) => s.classId === classFilter);
  }, [sections, classFilter]);

  const formSections = useMemo(
    () => sections.filter((s) => s.classId === classId),
    [sections, classId],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return diaryEntries
      .filter((d) => {
        if (
          q &&
          !d.topicCovered.toLowerCase().includes(q) &&
          !d.homeworkInstructions.toLowerCase().includes(q) &&
          !d.subject.toLowerCase().includes(q) &&
          !d.teacherName.toLowerCase().includes(q)
        ) {
          return false;
        }
        if (dateFilter && d.date !== dateFilter) return false;
        if (classFilter !== 'ALL' && d.classId !== classFilter) return false;
        if (sectionFilter !== 'ALL' && d.sectionId !== sectionFilter)
          return false;
        if (subjectFilter !== 'ALL' && d.subject !== subjectFilter)
          return false;
        if (teacherFilter !== 'ALL' && d.teacherName !== teacherFilter)
          return false;
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [
    diaryEntries,
    search,
    dateFilter,
    classFilter,
    sectionFilter,
    subjectFilter,
    teacherFilter,
  ]);

  const clearFilters = () => {
    setSearch('');
    setDateFilter('');
    setClassFilter('ALL');
    setSectionFilter('ALL');
    setSubjectFilter('ALL');
    setTeacherFilter('ALL');
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    const matchedSubj = subjectItems.find(
      (s) => s.name.toLowerCase() === subject.trim().toLowerCase(),
    );
    const matchedTeacher = teachers.find(
      (t) => t.fullName.toLowerCase() === teacherName.trim().toLowerCase(),
    );

    const payload = {
      date: entryDate,
      classId,
      sectionId,
      subject,
      subjectId: matchedSubj?.id,
      teacherName,
      teacherId: matchedTeacher?.id,
      topicCovered,
      homeworkInstructions,
    };

    const res = editingEntry
      ? updateDiaryEntry(editingEntry.id, payload)
      : createDiaryEntry(payload);

    if (!res.ok) {
      toast.error(res.error);
      return;
    }

    toast.success(
      editingEntry ? 'Diary entry updated.' : 'Daily diary entry added.',
    );
    setFormOpen(false);
    setEditingEntry(null);
  };

  const handleConfirmDelete = () => {
    if (!deletingEntry) return;
    deleteDiaryEntry(deletingEntry.id);
    toast.success('Diary entry deleted.');
    setDeletingEntry(null);
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="space-y-3 rounded-xl border border-border bg-card p-4 shadow-2xs">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search topic, subject, teacher..."
                aria-label="Search diary entries"
                className="h-9 w-full rounded-md border border-border bg-background pl-9 pr-3 text-xs outline-none focus:border-ring"
              />
            </div>

            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              aria-label="Filter diary by date"
              className="h-9 rounded-md border border-border bg-background px-3 text-xs outline-none focus:border-ring"
            />

            <select
              value={classFilter}
              onChange={(e) => {
                setClassFilter(e.target.value);
                setSectionFilter('ALL');
              }}
              aria-label="Filter diary by class"
              className="h-9 rounded-md border border-border bg-background px-3 text-xs outline-none focus:border-ring"
            >
              <option value="ALL">All Classes</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            <select
              value={sectionFilter}
              disabled={classFilter === 'ALL'}
              onChange={(e) => setSectionFilter(e.target.value)}
              aria-label="Filter diary by section"
              className="h-9 rounded-md border border-border bg-background px-3 text-xs outline-none focus:border-ring disabled:opacity-50"
            >
              <option value="ALL">All Sections</option>
              {filterSections.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <Button
            type="button"
            size="sm"
            onClick={() => {
              setEditingEntry(null);
              setFormOpen(true);
            }}
            className="h-9 shrink-0 gap-1.5"
          >
            <Plus className="h-4 w-4" />
            New Diary Entry
          </Button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              aria-label="Filter diary by subject"
              className="h-8 rounded-md border border-border bg-background px-2.5 text-xs outline-none focus:border-ring"
            >
              <option value="ALL">All Subjects</option>
              {subjectItems.map((s) => (
                <option key={s.id} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>

            <select
              value={teacherFilter}
              onChange={(e) => setTeacherFilter(e.target.value)}
              aria-label="Filter diary by teacher"
              className="h-8 rounded-md border border-border bg-background px-2.5 text-xs outline-none focus:border-ring"
            >
              <option value="ALL">All Teachers</option>
              {filterTeacherOptions.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>

            <span className="text-xs text-muted-foreground">
              Showing {filtered.length} diary entry(s)
            </span>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="h-8 gap-1 text-xs"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Clear Filters
          </Button>
        </div>
      </div>

      {/* Diary Cards */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No daily diary entries found"
          description="Create a daily lesson diary entry or clear your filters."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((entry) => (
            <article
              key={entry.id}
              className="flex flex-col justify-between rounded-xl border border-border bg-card p-5 shadow-2xs"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <AdminBadge variant="neutral">{entry.date}</AdminBadge>
                      <AdminBadge variant="success">
                        {entry.className} · {entry.section}
                      </AdminBadge>
                    </div>
                    <h3 className="mt-2 text-sm font-semibold text-foreground">
                      {entry.subject} — {entry.topicCovered}
                    </h3>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      Teacher: {entry.teacherName}
                    </p>
                  </div>
                </div>

                <p className="mt-3 rounded-lg border border-border bg-muted/20 p-3 text-xs text-foreground">
                  <span className="font-medium text-muted-foreground">
                    Homework:{' '}
                  </span>
                  {entry.homeworkInstructions}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs">
                <span className="text-[11px] text-muted-foreground">
                  Updated {entry.updatedAt || entry.date}
                </span>
                <div className="inline-flex items-center gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setEditingEntry(entry);
                      setFormOpen(true);
                    }}
                    className="h-8 gap-1 text-xs"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setDeletingEntry(entry)}
                    className="h-8 gap-1 text-xs text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Create / Edit Diary Entry Modal */}
      <ModalDialog
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingEntry(null);
        }}
        title={editingEntry ? 'Edit Diary Entry' : 'New Daily Diary Entry'}
        description="Log daily lesson topics covered and homework instructions."
      >
        <form onSubmit={handleSave} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="dry-date"
                className="block text-xs font-medium text-foreground"
              >
                Date *
              </label>
              <input
                id="dry-date"
                type="date"
                required
                value={entryDate}
                onChange={(e) => setEntryDate(e.target.value)}
                className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              />
            </div>
            <div>
              <label
                htmlFor="dry-subject"
                className="block text-xs font-medium text-foreground"
              >
                Subject *
              </label>
              <select
                id="dry-subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              >
                {subjectItems.map((s) => (
                  <option key={s.id} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="dry-class"
                className="block text-xs font-medium text-foreground"
              >
                Class *
              </label>
              <select
                id="dry-class"
                value={classId}
                onChange={(e) => {
                  const nextCls = e.target.value;
                  setClassId(nextCls);
                  const firstSec = sections.find((s) => s.classId === nextCls);
                  setSectionId(firstSec?.id ?? '');
                }}
                className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              >
                {activeClasses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="dry-section"
                className="block text-xs font-medium text-foreground"
              >
                Section *
              </label>
              <select
                id="dry-section"
                value={sectionId}
                onChange={(e) => setSectionId(e.target.value)}
                className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              >
                {formSections.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="dry-teacher"
              className="block text-xs font-medium text-foreground"
            >
              Teacher *
            </label>
            <select
              id="dry-teacher"
              value={teacherName}
              onChange={(e) => setTeacherName(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            >
              {teachers.map((t) => (
                <option key={t.id} value={t.fullName}>
                  {t.fullName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="dry-topic"
              className="block text-xs font-medium text-foreground"
            >
              Lesson / Topic Covered *
            </label>
            <input
              id="dry-topic"
              required
              value={topicCovered}
              onChange={(e) => setTopicCovered(e.target.value)}
              placeholder="e.g. Chapter 4: Quadratic Equations"
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            />
          </div>

          <div>
            <label
              htmlFor="dry-instructions"
              className="block text-xs font-medium text-foreground"
            >
              Homework Instructions *
            </label>
            <textarea
              id="dry-instructions"
              required
              rows={3}
              value={homeworkInstructions}
              onChange={(e) => setHomeworkInstructions(e.target.value)}
              placeholder="e.g. Revise examples 1-3 and complete Q1-Q5."
              className="mt-1 w-full rounded-md border border-border bg-background p-3 text-sm outline-none focus:border-ring"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setFormOpen(false);
                setEditingEntry(null);
              }}
            >
              Cancel
            </Button>
            <Button type="submit">
              {editingEntry ? 'Save Changes' : 'Add Diary Entry'}
            </Button>
          </div>
        </form>
      </ModalDialog>

      {/* Delete Confirmation */}
      <ModalDialog
        open={Boolean(deletingEntry)}
        onClose={() => setDeletingEntry(null)}
        title="Delete Diary Entry"
        description={
          deletingEntry
            ? `Are you sure you want to delete the ${deletingEntry.subject} diary entry for ${deletingEntry.date}?`
            : ''
        }
      >
        <div className="flex justify-end gap-2 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => setDeletingEntry(null)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={handleConfirmDelete}
          >
            Delete Entry
          </Button>
        </div>
      </ModalDialog>
    </div>
  );
}
