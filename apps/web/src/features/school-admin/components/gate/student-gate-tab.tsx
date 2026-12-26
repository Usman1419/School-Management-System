'use client';

import { LogIn, LogOut, Search, Users } from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { AdminBadge } from '@/components/admin/ui/badge';
import { ModalDialog } from '@/components/admin/ui/modal-dialog';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { useSchoolAdminStore } from '@/features/school-admin/context/school-admin-store';
import type { SchoolStudent } from '@/features/school-admin/data/school-admin-mock-data';
import { getSchoolTodayDate } from '@/features/school-admin/utils/attendance-utils';

export function StudentGateTab() {
  const { students, classes, gateRecords, recordStudentGateEntry } =
    useSchoolAdminStore();

  const [search, setSearch] = useState('');
  const [classIdFilter, setClassIdFilter] = useState('ALL');
  const [remarksMap, setRemarksMap] = useState<Record<string, string>>({});

  // Check-Out modal state
  const [checkoutTarget, setCheckoutTarget] = useState<SchoolStudent | null>(
    null,
  );
  const [collectedBy, setCollectedBy] = useState('');
  const [checkoutRemarks, setCheckoutRemarks] = useState('');

  const today = getSchoolTodayDate();

  const activeStudents = useMemo(
    () =>
      students.filter((s) => {
        if (s.status !== 'Active') return false;
        if (classIdFilter !== 'ALL' && s.classId !== classIdFilter)
          return false;
        const q = search.trim().toLowerCase();
        if (
          q &&
          !s.fullName.toLowerCase().includes(q) &&
          !s.admissionNo.toLowerCase().includes(q) &&
          !s.className.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      }),
    [students, classIdFilter, search],
  );

  const studentStatusMap = useMemo(() => {
    const map = new Map<
      string,
      { status: 'Not Checked In' | 'Inside Campus' | 'Checked Out'; time?: string }
    >();
    students.forEach((stu) => {
      const todayStu = gateRecords.filter(
        (g) =>
          g.type === 'Student' &&
          g.date === today &&
          (g.personId === stu.id || g.reference === stu.admissionNo),
      );
      const latest = todayStu[0];
      if (!latest) {
        map.set(stu.id, { status: 'Not Checked In' });
      } else if (latest.direction === 'Check In') {
        map.set(stu.id, { status: 'Inside Campus', time: latest.time });
      } else {
        map.set(stu.id, { status: 'Checked Out', time: latest.time });
      }
    });
    return map;
  }, [students, gateRecords, today]);

  const handleCheckIn = (stu: SchoolStudent) => {
    const res = recordStudentGateEntry({
      studentId: stu.id,
      direction: 'Check In',
      remarks: remarksMap[stu.id],
    });
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    setRemarksMap((prev) => ({ ...prev, [stu.id]: '' }));
    toast.success(
      `${stu.fullName} checked in at ${res.created?.time ?? 'gate'}${res.created?.isLateArrival ? ' (Late Arrival)' : ''}.`,
    );
  };

  const openCheckoutModal = (stu: SchoolStudent) => {
    setCheckoutTarget(stu);
    setCollectedBy(stu.guardianName || stu.fatherName || '');
    setCheckoutRemarks(remarksMap[stu.id] ?? '');
  };

  const handleConfirmCheckout = (e: FormEvent) => {
    e.preventDefault();
    if (!checkoutTarget) return;
    if (!collectedBy.trim()) {
      toast.error('Please specify who collected the student.');
      return;
    }
    const res = recordStudentGateEntry({
      studentId: checkoutTarget.id,
      direction: 'Check Out',
      collectedBy: collectedBy.trim(),
      remarks: checkoutRemarks.trim(),
    });
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    setRemarksMap((prev) => ({ ...prev, [checkoutTarget.id]: '' }));
    toast.success(
      `${checkoutTarget.fullName} checked out (collected by ${collectedBy.trim()}).`,
    );
    setCheckoutTarget(null);
  };

  return (
    <div className="space-y-4">
      {/* Search & Class Filter */}
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search student by name, admission no, or class..."
            aria-label="Search students for gate check-in"
            className="h-9 w-full rounded-md border border-border bg-background pl-9 pr-3 text-xs outline-none focus:border-ring"
          />
        </div>

        <select
          value={classIdFilter}
          onChange={(e) => setClassIdFilter(e.target.value)}
          aria-label="Filter students by class"
          className="h-9 rounded-md border border-border bg-background px-3 text-xs outline-none focus:border-ring"
        >
          <option value="ALL">All Classes</option>
          {classes.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Student Roster for Gate Actions */}
      {activeStudents.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No matching active students"
          description="Try clearing the search query or class filter."
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30 text-xs font-medium text-muted-foreground">
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Admission No</th>
                  <th className="px-4 py-3">Class &amp; Section</th>
                  <th className="px-4 py-3">Today&apos;s Status</th>
                  <th className="px-4 py-3">Remarks</th>
                  <th className="px-4 py-3 text-right">Gate Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {activeStudents.map((stu) => {
                  const gateState = studentStatusMap.get(stu.id) ?? {
                    status: 'Not Checked In',
                  };
                  const isInside = gateState.status === 'Inside Campus';
                  const initials = stu.fullName
                    .split(' ')
                    .map((p) => p[0])
                    .slice(0, 2)
                    .join('')
                    .toUpperCase();

                  return (
                    <tr key={stu.id} className="hover:bg-muted/20">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {stu.photoUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={stu.photoUrl}
                              alt={stu.fullName}
                              className="h-9 w-9 rounded-full border border-border object-cover"
                            />
                          ) : (
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-muted text-xs font-semibold text-foreground">
                              {initials}
                            </div>
                          )}
                          <div>
                            <p className="font-medium text-foreground">
                              {stu.fullName}
                            </p>
                            <p className="text-[11px] text-muted-foreground">
                              Guardian: {stu.guardianName}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-muted-foreground">
                        {stu.admissionNo}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-foreground">
                        {stu.className} · {stu.section}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <AdminBadge
                          variant={
                            gateState.status === 'Inside Campus'
                              ? 'success'
                              : gateState.status === 'Checked Out'
                                ? 'neutral'
                                : 'warning'
                          }
                        >
                          {gateState.status}
                          {gateState.time ? ` (${gateState.time})` : ''}
                        </AdminBadge>
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          value={remarksMap[stu.id] ?? ''}
                          onChange={(e) =>
                            setRemarksMap((prev) => ({
                              ...prev,
                              [stu.id]: e.target.value,
                            }))
                          }
                          placeholder="Optional note..."
                          aria-label={`Gate remarks for ${stu.fullName}`}
                          className="h-8 w-full min-w-[140px] rounded-md border border-border bg-background px-2.5 text-xs outline-none focus:border-ring"
                        />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Button
                            type="button"
                            size="sm"
                            variant={isInside ? 'outline' : 'default'}
                            disabled={isInside}
                            onClick={() => handleCheckIn(stu)}
                            className="h-8 gap-1 text-xs"
                          >
                            <LogIn className="h-3.5 w-3.5" />
                            Check In
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={!isInside}
                            onClick={() => openCheckoutModal(stu)}
                            className="h-8 gap-1 text-xs"
                          >
                            <LogOut className="h-3.5 w-3.5" />
                            Check Out
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Check-Out Modal */}
      <ModalDialog
        open={Boolean(checkoutTarget)}
        onClose={() => setCheckoutTarget(null)}
        title="Student Gate Check-Out"
        description={
          checkoutTarget
            ? `Record departure for ${checkoutTarget.fullName} (${checkoutTarget.admissionNo}).`
            : ''
        }
      >
        <form onSubmit={handleConfirmCheckout} className="space-y-4">
          <div>
            <label
              htmlFor="gate-collected-by"
              className="block text-xs font-medium text-foreground"
            >
              Collected By (Parent / Guardian / Self) *
            </label>
            <input
              id="gate-collected-by"
              required
              value={collectedBy}
              onChange={(e) => setCollectedBy(e.target.value)}
              placeholder="e.g. Father - Tariq Mahmood"
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            />
          </div>
          <div>
            <label
              htmlFor="gate-checkout-remarks"
              className="block text-xs font-medium text-foreground"
            >
              Remarks (Optional)
            </label>
            <input
              id="gate-checkout-remarks"
              value={checkoutRemarks}
              onChange={(e) => setCheckoutRemarks(e.target.value)}
              placeholder="Early leave / regular dismissal..."
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setCheckoutTarget(null)}
            >
              Cancel
            </Button>
            <Button type="submit">Confirm Check-Out</Button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
