'use client';

import { DoorOpen, LogOut, Plus, Search, UserCheck } from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { AdminBadge } from '@/components/admin/ui/badge';
import { ModalDialog } from '@/components/admin/ui/modal-dialog';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { useSchoolAdminStore } from '@/features/school-admin/context/school-admin-store';
import type { GateEntryRecord } from '@/features/school-admin/data/school-admin-mock-data';

export function VisitorGateTab() {
  const { gateRecords, recordVisitorEntry, recordVisitorExit } =
    useSchoolAdminStore();

  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const [visitorName, setVisitorName] = useState('');
  const [phone, setPhone] = useState('');
  const [purpose, setPurpose] = useState('');
  const [personToVisit, setPersonToVisit] = useState('');
  const [remarks, setRemarks] = useState('');

  const [exitTarget, setExitTarget] = useState<GateEntryRecord | null>(null);
  const [exitRemarks, setExitRemarks] = useState('');

  const visitorRecords = useMemo(
    () => gateRecords.filter((g) => g.type === 'Visitor'),
    [gateRecords],
  );

  const insideVisitors = useMemo(
    () =>
      visitorRecords.filter(
        (v) => (v.visitorStatus ?? 'Inside') === 'Inside',
      ),
    [visitorRecords],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return visitorRecords;
    return visitorRecords.filter(
      (v) =>
        v.personName.toLowerCase().includes(q) ||
        v.reference.toLowerCase().includes(q) ||
        (v.visitorPhone ?? '').toLowerCase().includes(q) ||
        (v.personToVisit ?? '').toLowerCase().includes(q) ||
        v.purposeOrClass.toLowerCase().includes(q),
    );
  }, [visitorRecords, search]);

  const handleLogVisitor = (e: FormEvent) => {
    e.preventDefault();
    const res = recordVisitorEntry({
      visitorName,
      phone,
      purpose,
      personToVisit,
      remarks,
    });
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    toast.success(
      `Visitor pass ${res.created?.reference ?? ''} issued for ${visitorName.trim()}.`,
    );
    setVisitorName('');
    setPhone('');
    setPurpose('');
    setPersonToVisit('');
    setRemarks('');
    setModalOpen(false);
  };

  const handleConfirmExit = (e: FormEvent) => {
    e.preventDefault();
    if (!exitTarget) return;
    const res = recordVisitorExit({
      id: exitTarget.id,
      remarks: exitRemarks,
    });
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    toast.success(`Exit recorded for visitor ${exitTarget.personName}.`);
    setExitTarget(null);
    setExitRemarks('');
  };

  return (
    <div className="space-y-4">
      {/* Currently Inside Visitors */}
      <div className="rounded-xl border border-border bg-card p-4 shadow-2xs">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <UserCheck className="h-4 w-4 text-amber-600" />
            <h3 className="text-sm font-semibold text-foreground">
              Currently Inside Visitors ({insideVisitors.length})
            </h3>
          </div>
          <Button type="button" size="sm" onClick={() => setModalOpen(true)}>
            <Plus className="h-4 w-4" />
            Log Visitor Entry
          </Button>
        </div>

        {insideVisitors.length === 0 ? (
          <p className="mt-3 text-xs text-muted-foreground">
            No visitors are currently inside the campus.
          </p>
        ) : (
          <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {insideVisitors.map((v) => (
              <div
                key={v.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-border bg-muted/20 p-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-foreground">
                    {v.personName}
                  </p>
                  <p className="font-mono text-[11px] text-muted-foreground">
                    {v.reference} · {v.time}
                  </p>
                  <p className="truncate text-[11px] text-muted-foreground">
                    Visiting: {v.personToVisit || 'Office'}
                  </p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setExitTarget(v);
                    setExitRemarks(v.remarks ?? '');
                  }}
                  className="h-8 shrink-0 gap-1 text-xs"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Record Exit
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Search */}
      <div className="relative w-full sm:max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search visitor name, pass ref, phone, or host..."
          aria-label="Search visitors"
          className="h-9 w-full rounded-md border border-border bg-card pl-9 pr-3 text-xs outline-none focus:border-ring"
        />
      </div>

      {/* Visitor Register Table */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={DoorOpen}
          title="No visitor records found"
          description="Log a new visitor entry or clear your search filter."
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30 text-xs font-medium text-muted-foreground">
                  <th className="px-4 py-3">Visitor</th>
                  <th className="px-4 py-3">Pass Ref</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Purpose &amp; Host</th>
                  <th className="px-4 py-3">Entry / Exit</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((v) => {
                  const status = v.visitorStatus ?? 'Inside';
                  return (
                    <tr key={v.id} className="hover:bg-muted/20">
                      <td className="px-4 py-3 font-medium text-foreground">
                        {v.personName}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-muted-foreground">
                        {v.reference}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-muted-foreground">
                        {v.visitorPhone || '—'}
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <div className="text-foreground">{v.purposeOrClass}</div>
                        <div className="text-[11px] text-muted-foreground">
                          Host: {v.personToVisit || '—'}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-muted-foreground">
                        <div>In: {v.date} · {v.time}</div>
                        {v.exitTime ? (
                          <div>Out: {v.exitTime}</div>
                        ) : null}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <AdminBadge
                          variant={status === 'Inside' ? 'warning' : 'success'}
                        >
                          {status}
                        </AdminBadge>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        {status === 'Inside' ? (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setExitTarget(v);
                              setExitRemarks(v.remarks ?? '');
                            }}
                            className="h-8 gap-1 text-xs"
                          >
                            <LogOut className="h-3.5 w-3.5" />
                            Exit
                          </Button>
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            Completed
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Log Visitor Modal */}
      <ModalDialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Log Visitor Entry"
        description="Issue a campus visitor pass and record entry time."
      >
        <form onSubmit={handleLogVisitor} className="space-y-3">
          <div>
            <label
              htmlFor="vis-name"
              className="block text-xs font-medium text-foreground"
            >
              Visitor Full Name *
            </label>
            <input
              id="vis-name"
              required
              value={visitorName}
              onChange={(e) => setVisitorName(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            />
          </div>
          <div>
            <label
              htmlFor="vis-phone"
              className="block text-xs font-medium text-foreground"
            >
              Phone Number *
            </label>
            <input
              id="vis-phone"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0300-XXXXXXX"
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            />
          </div>
          <div>
            <label
              htmlFor="vis-host"
              className="block text-xs font-medium text-foreground"
            >
              Person to Visit *
            </label>
            <input
              id="vis-host"
              required
              value={personToVisit}
              onChange={(e) => setPersonToVisit(e.target.value)}
              placeholder="Principal / Accounts / Teacher name"
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            />
          </div>
          <div>
            <label
              htmlFor="vis-purpose"
              className="block text-xs font-medium text-foreground"
            >
              Purpose of Visit *
            </label>
            <input
              id="vis-purpose"
              required
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              placeholder="Parent meeting / Document verification..."
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            />
          </div>
          <div>
            <label
              htmlFor="vis-remarks"
              className="block text-xs font-medium text-foreground"
            >
              Remarks (Optional)
            </label>
            <input
              id="vis-remarks"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit">Issue Visitor Pass</Button>
          </div>
        </form>
      </ModalDialog>

      {/* Record Visitor Exit Modal */}
      <ModalDialog
        open={Boolean(exitTarget)}
        onClose={() => setExitTarget(null)}
        title="Record Visitor Exit"
        description={
          exitTarget
            ? `Confirm campus exit for ${exitTarget.personName} (${exitTarget.reference}).`
            : ''
        }
      >
        <form onSubmit={handleConfirmExit} className="space-y-4">
          <div>
            <label
              htmlFor="vis-exit-remarks"
              className="block text-xs font-medium text-foreground"
            >
              Exit Remarks (Optional)
            </label>
            <input
              id="vis-exit-remarks"
              value={exitRemarks}
              onChange={(e) => setExitRemarks(e.target.value)}
              placeholder="Pass returned at gate..."
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setExitTarget(null)}
            >
              Cancel
            </Button>
            <Button type="submit">Confirm Exit</Button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
