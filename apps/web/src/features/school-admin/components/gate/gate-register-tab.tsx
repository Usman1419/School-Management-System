'use client';

import {
  DoorOpen,
  Download,
  Edit3,
  Eye,
  RotateCcw,
  Search,
} from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { AdminBadge } from '@/components/admin/ui/badge';
import { ModalDialog } from '@/components/admin/ui/modal-dialog';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { useSchoolAdminStore } from '@/features/school-admin/context/school-admin-store';
import type { GateEntryRecord } from '@/features/school-admin/data/school-admin-mock-data';
import { downloadCsv } from '@/features/school-admin/utils/attendance-utils';

const PAGE_SIZE = 10;

export function GateRegisterTab() {
  const { gateRecords, classes, correctGateRecord } = useSchoolAdminStore();

  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [classIdFilter, setClassIdFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState<'ALL' | 'Student' | 'Visitor'>(
    'ALL',
  );
  const [statusFilter, setStatusFilter] = useState<
    'ALL' | 'Check In' | 'Check Out' | 'Late' | 'Inside' | 'Exited'
  >('ALL');
  const [page, setPage] = useState(1);

  const [viewingRecord, setViewingRecord] = useState<GateEntryRecord | null>(
    null,
  );
  const [correctingRecord, setCorrectingRecord] =
    useState<GateEntryRecord | null>(null);
  const [corrDirection, setCorrDirection] = useState<'Check In' | 'Check Out'>(
    'Check In',
  );
  const [corrCollectedBy, setCorrCollectedBy] = useState('');
  const [corrRemarks, setCorrRemarks] = useState('');
  const [corrReason, setCorrReason] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return gateRecords.filter((r) => {
      if (
        q &&
        !r.personName.toLowerCase().includes(q) &&
        !r.reference.toLowerCase().includes(q) &&
        !r.purposeOrClass.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (dateFilter && r.date !== dateFilter) return false;
      if (typeFilter !== 'ALL' && r.type !== typeFilter) return false;
      if (classIdFilter !== 'ALL') {
        const cls = classes.find((c) => c.id === classIdFilter);
        const matchesClass =
          r.classId === classIdFilter ||
          (cls ? r.purposeOrClass.includes(cls.name) : false);
        if (!matchesClass) return false;
      }
      if (statusFilter === 'Check In' && r.direction !== 'Check In')
        return false;
      if (statusFilter === 'Check Out' && r.direction !== 'Check Out')
        return false;
      if (statusFilter === 'Late' && !r.isLateArrival) return false;
      if (
        statusFilter === 'Inside' &&
        !(r.type === 'Visitor' && (r.visitorStatus ?? 'Inside') === 'Inside')
      )
        return false;
      if (
        statusFilter === 'Exited' &&
        !(r.type === 'Visitor' && r.visitorStatus === 'Exited')
      )
        return false;
      return true;
    });
  }, [
    gateRecords,
    search,
    dateFilter,
    typeFilter,
    classIdFilter,
    statusFilter,
    classes,
  ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const clearFilters = () => {
    setSearch('');
    setDateFilter('');
    setClassIdFilter('ALL');
    setTypeFilter('ALL');
    setStatusFilter('ALL');
    setPage(1);
  };

  const handleExportCsv = () => {
    downloadCsv(
      'gate-register.csv',
      [
        'Date',
        'Time',
        'Type',
        'Name',
        'Reference',
        'Class / Purpose',
        'Direction',
        'Late Arrival',
        'Collected By',
        'Visitor Status',
        'Exit Time',
        'Remarks',
      ],
      filtered.map((r) => [
        r.date,
        r.time,
        r.type,
        r.personName,
        r.reference,
        r.purposeOrClass,
        r.direction,
        r.isLateArrival ? 'Yes' : 'No',
        r.collectedBy ?? '',
        r.visitorStatus ?? '',
        r.exitTime ?? '',
        r.remarks ?? '',
      ]),
    );
    toast.success(`Exported ${filtered.length} gate record(s) to CSV.`);
  };

  const openCorrection = (rec: GateEntryRecord) => {
    setCorrectingRecord(rec);
    setCorrDirection(rec.direction);
    setCorrCollectedBy(rec.collectedBy ?? '');
    setCorrRemarks(rec.remarks ?? '');
    setCorrReason('');
  };

  const handleConfirmCorrection = (e: FormEvent) => {
    e.preventDefault();
    if (!correctingRecord) return;
    const res = correctGateRecord({
      id: correctingRecord.id,
      direction: corrDirection,
      collectedBy: corrCollectedBy,
      remarks: corrRemarks,
      reason: corrReason,
    });
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    toast.success('Gate record corrected and logged in audit history.');
    setCorrectingRecord(null);
  };

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="space-y-3 rounded-xl border border-border bg-card p-4 shadow-2xs">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search name, admission/pass ref, class, or purpose..."
              aria-label="Search gate register"
              className="h-9 w-full rounded-md border border-border bg-background pl-9 pr-3 text-xs outline-none focus:border-ring"
            />
          </div>

          <input
            type="date"
            value={dateFilter}
            onChange={(e) => {
              setDateFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter gate register by date"
            className="h-9 rounded-md border border-border bg-background px-3 text-xs outline-none focus:border-ring"
          />

          <select
            value={classIdFilter}
            onChange={(e) => {
              setClassIdFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter gate register by class"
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
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value as 'ALL' | 'Student' | 'Visitor');
              setPage(1);
            }}
            aria-label="Filter gate register by entry type"
            className="h-9 rounded-md border border-border bg-background px-3 text-xs outline-none focus:border-ring"
          >
            <option value="ALL">All Types</option>
            <option value="Student">Student</option>
            <option value="Visitor">Visitor</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(
                  e.target.value as
                    | 'ALL'
                    | 'Check In'
                    | 'Check Out'
                    | 'Late'
                    | 'Inside'
                    | 'Exited',
                );
                setPage(1);
              }}
              aria-label="Filter gate register by status"
              className="h-8 rounded-md border border-border bg-background px-2.5 text-xs outline-none focus:border-ring"
            >
              <option value="ALL">All Statuses</option>
              <option value="Check In">Check In</option>
              <option value="Check Out">Check Out</option>
              <option value="Late">Late Arrival</option>
              <option value="Inside">Visitor Inside</option>
              <option value="Exited">Visitor Exited</option>
            </select>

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

          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">
              {filtered.length} record(s)
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={filtered.length === 0}
              onClick={handleExportCsv}
              className="h-8 gap-1.5 text-xs"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </Button>
          </div>
        </div>
      </div>

      {/* Register Table */}
      {paginated.length === 0 ? (
        <EmptyState
          icon={DoorOpen}
          title="No gate register entries found"
          description="Try clearing filters or logging a new student or visitor entry."
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30 text-xs font-medium text-muted-foreground">
                  <th className="px-4 py-3">Date &amp; Time</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Name &amp; Reference</th>
                  <th className="px-4 py-3">Class / Purpose</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {paginated.map((rec) => (
                  <tr key={rec.id} className="hover:bg-muted/20">
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-muted-foreground">
                      <div className="font-medium text-foreground">
                        {rec.date}
                      </div>
                      <div>{rec.time}</div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs">
                      <AdminBadge variant="neutral">{rec.type}</AdminBadge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-foreground">
                        {rec.personName}
                      </div>
                      <div className="font-mono text-[11px] text-muted-foreground">
                        {rec.reference}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-foreground">
                      <div>{rec.purposeOrClass}</div>
                      {rec.collectedBy ? (
                        <div className="text-[11px] text-muted-foreground">
                          Collected by: {rec.collectedBy}
                        </div>
                      ) : null}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        <AdminBadge
                          variant={
                            rec.type === 'Visitor'
                              ? rec.visitorStatus === 'Exited'
                                ? 'success'
                                : 'warning'
                              : rec.direction === 'Check In'
                                ? rec.isLateArrival
                                  ? 'warning'
                                  : 'success'
                                : 'neutral'
                          }
                        >
                          {rec.type === 'Visitor'
                            ? rec.visitorStatus ?? 'Inside'
                            : rec.direction}
                        </AdminBadge>
                        {rec.isLateArrival ? (
                          <AdminBadge variant="danger">Late</AdminBadge>
                        ) : null}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setViewingRecord(rec)}
                          aria-label={`View details for ${rec.personName}`}
                          className="h-8 gap-1 text-xs"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Details
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => openCorrection(rec)}
                          aria-label={`Correct record for ${rec.personName}`}
                          className="h-8 gap-1 text-xs"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Correct
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 ? (
            <div className="flex items-center justify-between border-t border-border bg-muted/20 px-4 py-3 text-xs">
              <span className="text-muted-foreground">
                Page {currentPage} of {totalPages}
              </span>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={currentPage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="h-7 px-2.5 text-xs"
                >
                  Previous
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={currentPage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="h-7 px-2.5 text-xs"
                >
                  Next
                </Button>
              </div>
            </div>
          ) : null}
        </div>
      )}

      {/* View Details + Audit History Modal */}
      <ModalDialog
        open={Boolean(viewingRecord)}
        onClose={() => setViewingRecord(null)}
        title="Gate Entry Details"
        description={
          viewingRecord
            ? `${viewingRecord.type} · ${viewingRecord.reference}`
            : ''
        }
      >
        {viewingRecord ? (
          <div className="space-y-4 text-xs">
            <dl className="grid grid-cols-2 gap-3 rounded-lg border border-border bg-muted/20 p-3">
              <div>
                <dt className="text-muted-foreground">Name</dt>
                <dd className="mt-0.5 font-medium text-foreground">
                  {viewingRecord.personName}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Date &amp; Time</dt>
                <dd className="mt-0.5 font-medium text-foreground">
                  {viewingRecord.date} · {viewingRecord.time}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Class / Purpose</dt>
                <dd className="mt-0.5 font-medium text-foreground">
                  {viewingRecord.purposeOrClass}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Status / Direction</dt>
                <dd className="mt-0.5 font-medium text-foreground">
                  {viewingRecord.direction}
                  {viewingRecord.isLateArrival ? ' (Late Arrival)' : ''}
                </dd>
              </div>
              {viewingRecord.collectedBy ? (
                <div>
                  <dt className="text-muted-foreground">Collected By</dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    {viewingRecord.collectedBy}
                  </dd>
                </div>
              ) : null}
              {viewingRecord.visitorPhone ? (
                <div>
                  <dt className="text-muted-foreground">Visitor Phone</dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    {viewingRecord.visitorPhone}
                  </dd>
                </div>
              ) : null}
              {viewingRecord.personToVisit ? (
                <div>
                  <dt className="text-muted-foreground">Person to Visit</dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    {viewingRecord.personToVisit}
                  </dd>
                </div>
              ) : null}
              {viewingRecord.exitTime ? (
                <div>
                  <dt className="text-muted-foreground">Exit Time</dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    {viewingRecord.exitTime}
                  </dd>
                </div>
              ) : null}
              <div className="col-span-2">
                <dt className="text-muted-foreground">Remarks</dt>
                <dd className="mt-0.5 text-foreground">
                  {viewingRecord.remarks || '—'}
                </dd>
              </div>
            </dl>

            <div>
              <h4 className="font-semibold text-foreground">
                Audit &amp; Activity History
              </h4>
              {!viewingRecord.auditHistory ||
              viewingRecord.auditHistory.length === 0 ? (
                <p className="mt-1 text-muted-foreground">
                  No audit events recorded.
                </p>
              ) : (
                <ul className="mt-2 space-y-2">
                  {viewingRecord.auditHistory.map((ev) => (
                    <li
                      key={ev.id}
                      className="rounded-lg border border-border bg-background p-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-foreground">
                          {ev.action} · {ev.actor}
                        </span>
                        <span className="text-[11px] text-muted-foreground">
                          {ev.timestamp}
                        </span>
                      </div>
                      <p className="mt-1 text-muted-foreground">{ev.summary}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="flex justify-end">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setViewingRecord(null)}
              >
                Close
              </Button>
            </div>
          </div>
        ) : null}
      </ModalDialog>

      {/* Correct Record Confirmation Modal */}
      <ModalDialog
        open={Boolean(correctingRecord)}
        onClose={() => setCorrectingRecord(null)}
        title="Correct Gate Record"
        description="Historical gate records cannot be deleted. Corrections are logged in the audit trail."
      >
        <form onSubmit={handleConfirmCorrection} className="space-y-3">
          {correctingRecord?.type === 'Student' ? (
            <>
              <div>
                <label
                  htmlFor="corr-dir"
                  className="block text-xs font-medium text-foreground"
                >
                  Direction
                </label>
                <select
                  id="corr-dir"
                  value={corrDirection}
                  onChange={(e) =>
                    setCorrDirection(e.target.value as 'Check In' | 'Check Out')
                  }
                  className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
                >
                  <option value="Check In">Check In</option>
                  <option value="Check Out">Check Out</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="corr-collected"
                  className="block text-xs font-medium text-foreground"
                >
                  Collected By (if Check Out)
                </label>
                <input
                  id="corr-collected"
                  value={corrCollectedBy}
                  onChange={(e) => setCorrCollectedBy(e.target.value)}
                  className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
                />
              </div>
            </>
          ) : null}

          <div>
            <label
              htmlFor="corr-remarks"
              className="block text-xs font-medium text-foreground"
            >
              Remarks
            </label>
            <input
              id="corr-remarks"
              value={corrRemarks}
              onChange={(e) => setCorrRemarks(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            />
          </div>

          <div>
            <label
              htmlFor="corr-reason"
              className="block text-xs font-medium text-foreground"
            >
              Reason for Correction *
            </label>
            <input
              id="corr-reason"
              required
              value={corrReason}
              onChange={(e) => setCorrReason(e.target.value)}
              placeholder="e.g. Wrong guardian name entered at gate"
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setCorrectingRecord(null)}
            >
              Cancel
            </Button>
            <Button type="submit">Confirm Correction</Button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
