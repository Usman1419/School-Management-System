'use client';

import {
  Activity,
  Archive,
  ArrowLeft,
  Ban,
  CalendarPlus,
  CheckCircle2,
  CreditCard,
  Info,
  Mail,
  Pencil,
  RefreshCw,
  Upload,
  UserCheck,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState, type ChangeEvent, type FormEvent } from 'react';
import { toast } from 'sonner';
import { AdminBadge, type BadgeVariant } from '@/components/admin/ui/badge';
import { ModalDialog } from '@/components/admin/ui/modal-dialog';
import { ErrorState } from '@/components/shared/error-state';
import { Button } from '@/components/ui/button';
import { useAdminStore } from '@/features/admin/context/admin-store-context';
import {
  getEffectiveInvitationStatus,
  type BillingCycle,
  type Institution,
  type InstitutionStatus,
  type InstitutionType,
  type InvitationStatus,
  type Plan,
  type PlanTierName,
  type SubscriptionStatus,
} from '@/features/admin/data/admin-mock-data';
import { cn } from '@/lib/utils';
import {
  ArchiveInstitutionDialog,
  SuspendInstitutionDialog,
} from './institution-action-dialogs';

type DetailsTab = 'overview' | 'info' | 'admin' | 'subscription' | 'activity';

const STATUS_VARIANTS: Record<InstitutionStatus, BadgeVariant> = {
  Active: 'success',
  Suspended: 'danger',
  Archived: 'neutral',
};

const SUB_VARIANTS: Record<SubscriptionStatus, BadgeVariant> = {
  Active: 'success',
  Trial: 'neutral',
  'Expiring Soon': 'warning',
  Expired: 'danger',
};

const INVITE_VARIANTS: Record<InvitationStatus, BadgeVariant> = {
  'Invitation Pending': 'warning',
  Accepted: 'success',
  Expired: 'danger',
  Invalidated: 'neutral',
};

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function InstitutionDetailsView({ id }: { id: string }) {
  const searchParams = useSearchParams();
  const initialTab = (searchParams.get('tab') as DetailsTab | null) ?? 'overview';
  const openEditParam = searchParams.get('edit') === '1';

  const {
    plans,
    getInstitutionById,
    isCodeTaken,
    updateInstitution,
    resendAdminInvitation,
    toggleAdminAccountStatus,
    changeSubscriptionPlan,
    extendSubscription,
    reactivateInstitution,
  } = useAdminStore();

  const institution = getInstitutionById(id);

  const [activeTab, setActiveTab] = useState<DetailsTab>(initialTab);
  const [suspendOpen, setSuspendOpen] = useState(false);
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(openEditParam);
  const [planOpen, setPlanOpen] = useState(false);

  if (!institution) {
    return (
      <div className="space-y-4">
        <Link href="/admin/institutions">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4" />
            Back to Institutions
          </Button>
        </Link>
        <ErrorState
          title="Institution not found"
          description="The requested institution does not exist in the current session."
        />
      </div>
    );
  }

  const isArchived = institution.status === 'Archived';
  const effectiveInviteStatus = getEffectiveInvitationStatus(
    institution.admin.invitation,
  );
  const isOverStudentLimit =
    institution.studentsCount > institution.subscription.maxStudents;
  const isOverTeacherLimit =
    institution.teachersCount > institution.subscription.maxTeachers;
  const isOverLimit = isOverStudentLimit || isOverTeacherLimit;

  const studentUsagePct = Math.min(
    100,
    Math.round(
      (institution.studentsCount / Math.max(1, institution.subscription.maxStudents)) *
        100,
    ),
  );
  const teacherUsagePct = Math.min(
    100,
    Math.round(
      (institution.teachersCount / Math.max(1, institution.subscription.maxTeachers)) *
        100,
    ),
  );

  const tabs: { key: DetailsTab; label: string }[] = [
    { key: 'overview', label: 'Overview' },
    { key: 'info', label: 'Institution Information' },
    { key: 'admin', label: 'Admin Information' },
    { key: 'subscription', label: 'Subscription' },
    { key: 'activity', label: 'Activity History' },
  ];

  return (
    <div className="space-y-6">
      {/* Top Back & Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-4">
          {institution.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={institution.logoUrl}
              alt={`${institution.name} logo`}
              className="h-14 w-14 shrink-0 rounded-xl border border-border object-cover"
            />
          ) : (
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-border bg-secondary text-base font-semibold text-foreground">
              {getInitials(institution.name)}
            </div>
          )}

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                {institution.name}
              </h2>
              <AdminBadge variant={STATUS_VARIANTS[institution.status]}>
                {institution.status}
              </AdminBadge>
              <AdminBadge variant="neutral">{institution.type}</AdminBadge>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              <span className="font-mono">{institution.code}</span> ·{' '}
              {institution.city}, {institution.country} · Registered{' '}
              {institution.createdAt}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link href="/admin/institutions">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </Button>
          </Link>
          {!isArchived ? (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setEditOpen(true)}
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  resendAdminInvitation(institution.id);
                  toast.success(
                    `Simulated invitation resent to ${institution.admin.email} (expires in 24h).`,
                  );
                }}
              >
                <Mail className="h-3.5 w-3.5" />
                Resend Invite
              </Button>
            </>
          ) : null}
          {institution.status === 'Active' ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSuspendOpen(true)}
              className="text-amber-700 hover:bg-amber-50"
            >
              <Ban className="h-3.5 w-3.5" />
              Suspend
            </Button>
          ) : institution.status === 'Suspended' ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                reactivateInstitution(institution.id);
                toast.success(`${institution.name} reactivated.`);
              }}
              className="text-emerald-700 hover:bg-emerald-50"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Reactivate
            </Button>
          ) : null}
          {institution.status !== 'Archived' ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setArchiveOpen(true)}
              className="text-destructive hover:bg-rose-50"
            >
              <Archive className="h-3.5 w-3.5" />
              Archive
            </Button>
          ) : null}
        </div>
      </div>

      {/* Suspension / Archived / Over-limit Banners */}
      {institution.status === 'Suspended' && institution.suspensionReason ? (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-900"
        >
          <p className="font-semibold">Institution Suspended</p>
          <p className="mt-0.5">Reason: {institution.suspensionReason}</p>
        </div>
      ) : null}
      {isArchived ? (
        <div
          role="status"
          className="rounded-xl border border-border bg-muted/50 p-4 text-xs text-muted-foreground"
        >
          <p className="font-semibold text-foreground">
            Archived Institution (Read-Only)
          </p>
          <p className="mt-0.5">
            Historical records are preserved. Editing, invitation, and
            subscription mutations are disabled for archived institutions.
          </p>
        </div>
      ) : null}
      {isOverLimit ? (
        <div
          role="status"
          className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900"
        >
          <p className="font-semibold">Plan Usage Limit Exceeded (Warning)</p>
          <p className="mt-0.5">
            {isOverStudentLimit
              ? `Students (${institution.studentsCount.toLocaleString()}) exceed plan limit (${institution.subscription.maxStudents.toLocaleString()}). `
              : ''}
            {isOverTeacherLimit
              ? `Teachers (${institution.teachersCount.toLocaleString()}) exceed plan limit (${institution.subscription.maxTeachers.toLocaleString()}). `
              : ''}
            Actions remain enabled; consider upgrading the subscription plan.
          </p>
        </div>
      ) : null}

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Institution sections"
        className="flex gap-1 overflow-x-auto border-b border-border"
      >
        {tabs.map((tab) => (
          <button
            key={tab.key}
            role="tab"
            type="button"
            aria-selected={activeTab === tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={cn(
              'whitespace-nowrap border-b-2 px-4 py-2.5 text-xs font-medium transition-colors',
              activeTab === tab.key
                ? 'border-primary text-foreground'
                : 'border-transparent text-muted-foreground hover:text-foreground',
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Overview */}
      {activeTab === 'overview' ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-4 rounded-xl border border-border bg-card p-5 shadow-2xs lg:col-span-2">
            <h3 className="text-sm font-semibold text-foreground">
              Institution Summary
            </h3>
            <dl className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
              <div>
                <dt className="text-muted-foreground">Institution Type</dt>
                <dd className="mt-0.5 font-medium text-foreground">
                  {institution.type}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Status</dt>
                <dd className="mt-0.5">
                  <AdminBadge variant={STATUS_VARIANTS[institution.status]}>
                    {institution.status}
                  </AdminBadge>
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Primary Admin</dt>
                <dd className="mt-0.5 font-medium text-foreground">
                  {institution.admin.fullName} ({institution.admin.email})
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Registration Date</dt>
                <dd className="mt-0.5 font-medium text-foreground">
                  {institution.createdAt}
                </dd>
              </div>
            </dl>

            <div className="space-y-3 border-t border-border pt-4">
              <div>
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Student Usage</span>
                  <span className="font-medium text-foreground">
                    {institution.studentsCount.toLocaleString()} /{' '}
                    {institution.subscription.maxStudents.toLocaleString()} (
                    {studentUsagePct}%)
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    style={{ width: `${studentUsagePct}%` }}
                    className="h-full bg-zinc-900"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Teacher Usage</span>
                  <span className="font-medium text-foreground">
                    {institution.teachersCount.toLocaleString()} /{' '}
                    {institution.subscription.maxTeachers.toLocaleString()} (
                    {teacherUsagePct}%)
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    style={{ width: `${teacherUsagePct}%` }}
                    className="h-full bg-zinc-600"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4 rounded-xl border border-border bg-card p-5 shadow-2xs">
            <h3 className="text-sm font-semibold text-foreground">
              Current Plan
            </h3>
            <div className="flex items-center justify-between">
              <span className="text-lg font-semibold text-foreground">
                {institution.subscription.planName}
              </span>
              <AdminBadge variant={SUB_VARIANTS[institution.subscription.status]}>
                {institution.subscription.status}
              </AdminBadge>
            </div>
            <p className="text-xs text-muted-foreground">
              ${institution.subscription.price.toLocaleString()} /{' '}
              {institution.subscription.billingCycle}
            </p>
            <p className="text-xs text-muted-foreground">
              Expires on {institution.subscription.expiryDate}
            </p>
            <Button
              variant="outline"
              size="sm"
              className="w-full"
              onClick={() => setActiveTab('subscription')}
            >
              Manage Subscription
            </Button>
          </div>
        </div>
      ) : null}

      {/* Tab 2: Institution Information */}
      {activeTab === 'info' ? (
        <div className="rounded-xl border border-border bg-card p-6 shadow-2xs">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-foreground">
              Contact &amp; Address
            </h3>
            {!isArchived ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setEditOpen(true)}
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit Information
              </Button>
            ) : null}
          </div>

          <dl className="mt-5 grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
            <div>
              <dt className="text-muted-foreground">Institution Code</dt>
              <dd className="mt-0.5 font-mono font-medium text-foreground">
                {institution.code}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Institution Email</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {institution.email}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Phone</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {institution.phone}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Website</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {institution.website || '—'}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-muted-foreground">Address</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {institution.address}, {institution.city}, {institution.country}
              </dd>
            </div>
          </dl>
        </div>
      ) : null}

      {/* Tab 3: Admin Information */}
      {activeTab === 'admin' ? (
        <div className="space-y-4 rounded-xl border border-border bg-card p-6 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-foreground">
                First Institution Admin
              </h3>
              <p className="text-xs text-muted-foreground">
                Invitation delivery is simulated in frontend preview mode.
              </p>
            </div>
            {!isArchived ? (
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    toggleAdminAccountStatus(institution.id);
                    toast.success(
                      `Admin account marked ${
                        institution.admin.status === 'Active'
                          ? 'Disabled'
                          : 'Active'
                      }.`,
                    );
                  }}
                >
                  <UserCheck className="h-3.5 w-3.5" />
                  {institution.admin.status === 'Active'
                    ? 'Disable Admin User'
                    : 'Enable Admin User'}
                </Button>
                <Button
                  size="sm"
                  onClick={() => {
                    resendAdminInvitation(institution.id);
                    toast.success(
                      `Previous invitation invalidated. New simulated 24h invitation sent to ${institution.admin.email}.`,
                    );
                  }}
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Resend Invitation
                </Button>
              </div>
            ) : null}
          </div>

          <dl className="grid grid-cols-1 gap-4 border-t border-border pt-4 text-xs sm:grid-cols-2">
            <div>
              <dt className="text-muted-foreground">Full Name</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {institution.admin.fullName}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Email</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {institution.admin.email}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Phone</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {institution.admin.phone || '—'}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">User Account Status</dt>
              <dd className="mt-0.5">
                <AdminBadge
                  variant={
                    institution.admin.status === 'Active' ? 'success' : 'danger'
                  }
                >
                  {institution.admin.status}
                </AdminBadge>
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Invitation Status</dt>
              <dd className="mt-0.5">
                <AdminBadge variant={INVITE_VARIANTS[effectiveInviteStatus]}>
                  {effectiveInviteStatus}
                </AdminBadge>
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Invitation Expiry (24h)</dt>
              <dd className="mt-0.5 font-mono text-foreground">
                {institution.admin.invitation.expiresAt.slice(0, 16).replace('T', ' ')} UTC
              </dd>
            </div>
          </dl>

          <div className="flex items-start gap-2 rounded-lg border border-border bg-muted/30 p-3 text-xs text-muted-foreground">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-foreground" />
            <span>
              Resending invalidates the previous token without creating
              duplicate user accounts. Reactivating a suspended institution does
              not re-enable an individually disabled admin user.
            </span>
          </div>
        </div>
      ) : null}

      {/* Tab 4: Subscription */}
      {activeTab === 'subscription' ? (
        <div className="space-y-4 rounded-xl border border-border bg-card p-6 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-foreground">
                Subscription &amp; Limits
              </h3>
              <p className="text-xs text-muted-foreground">
                Manage plan tier, billing cycle, and expiry dates.
              </p>
            </div>
            {!isArchived ? (
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPlanOpen(true)}
                >
                  <CreditCard className="h-3.5 w-3.5" />
                  Change Plan
                </Button>
                <Button
                  size="sm"
                  onClick={() => {
                    extendSubscription(institution.id, 30);
                    toast.success('Subscription extended by 30 days.');
                  }}
                >
                  <CalendarPlus className="h-3.5 w-3.5" />
                  Extend +30 Days
                </Button>
              </div>
            ) : null}
          </div>

          <dl className="grid grid-cols-1 gap-4 border-t border-border pt-4 text-xs sm:grid-cols-3">
            <div>
              <dt className="text-muted-foreground">Plan</dt>
              <dd className="mt-0.5 font-semibold text-foreground">
                {institution.subscription.planName}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Pricing &amp; Cycle</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                ${institution.subscription.price.toLocaleString()} /{' '}
                {institution.subscription.billingCycle}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Status</dt>
              <dd className="mt-0.5">
                <AdminBadge
                  variant={SUB_VARIANTS[institution.subscription.status]}
                >
                  {institution.subscription.status}
                </AdminBadge>
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Start Date</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {institution.subscription.startDate}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Expiry Date</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {institution.subscription.expiryDate}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Capacity Limits</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {institution.subscription.maxStudents.toLocaleString()} students
                · {institution.subscription.maxTeachers.toLocaleString()}{' '}
                teachers
              </dd>
            </div>
          </dl>
        </div>
      ) : null}

      {/* Tab 5: Activity History */}
      {activeTab === 'activity' ? (
        <div className="rounded-xl border border-border bg-card p-6 shadow-2xs">
          <h3 className="text-sm font-semibold text-foreground">
            Institution Activity History
          </h3>
          <ul className="mt-4 divide-y divide-border">
            {institution.activities.map((act) => (
              <li
                key={act.id}
                className="flex items-start gap-3 py-3 first:pt-0 last:pb-0"
              >
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-border bg-muted/40 text-muted-foreground">
                  <Activity className="h-3.5 w-3.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-xs font-medium text-foreground">
                      {act.action}
                    </p>
                    <time className="text-[11px] text-muted-foreground">
                      {act.timestamp}
                    </time>
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {act.actor}
                    {act.details ? ` · ${act.details}` : ''}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {/* Dialogs */}
      <SuspendInstitutionDialog
        institution={suspendOpen ? institution : null}
        onClose={() => setSuspendOpen(false)}
      />
      <ArchiveInstitutionDialog
        institution={archiveOpen ? institution : null}
        onClose={() => setArchiveOpen(false)}
      />
      {editOpen ? (
        <EditInstitutionModal
          open={editOpen}
          institution={institution}
          isCodeTaken={isCodeTaken}
          onSave={(values) => {
            updateInstitution(institution.id, values);
            toast.success(`${values.name} updated.`);
            setEditOpen(false);
          }}
          onClose={() => setEditOpen(false)}
        />
      ) : null}
      {planOpen ? (
        <ChangePlanModal
          open={planOpen}
          institution={institution}
          plans={plans}
          onSave={(values) => {
            changeSubscriptionPlan(institution.id, values);
            toast.success(`Subscription updated to ${values.planName}.`);
            setPlanOpen(false);
          }}
          onClose={() => setPlanOpen(false)}
        />
      ) : null}
    </div>
  );
}

function EditInstitutionModal({
  open,
  institution,
  isCodeTaken,
  onSave,
  onClose,
}: {
  open: boolean;
  institution: Institution;
  isCodeTaken: (code: string, excludeId?: string) => boolean;
  onSave: (values: {
    name: string;
    type: InstitutionType;
    code: string;
    email: string;
    phone: string;
    website?: string;
    logoUrl?: string;
    address: string;
    city: string;
    country: string;
  }) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState(institution.name);
  const [type, setType] = useState<InstitutionType>(institution.type);
  const [code, setCode] = useState(institution.code);
  const [email, setEmail] = useState(institution.email);
  const [phone, setPhone] = useState(institution.phone);
  const [website, setWebsite] = useState(institution.website ?? '');
  const [logoUrl, setLogoUrl] = useState<string | undefined>(
    institution.logoUrl,
  );
  const [address, setAddress] = useState(institution.address);
  const [city, setCity] = useState(institution.city);
  const [country, setCountry] = useState(institution.country);

  function handleLogoChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setLogoUrl(reader.result);
    };
    reader.readAsDataURL(file);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !code.trim() || !email.trim()) {
      toast.error('Name, code, and email are required.');
      return;
    }
    if (isCodeTaken(code, institution.id)) {
      toast.error('Institution code is already in use.');
      return;
    }
    onSave({
      name,
      type,
      code,
      email,
      phone,
      website,
      logoUrl,
      address,
      city,
      country,
    });
  }

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Edit Institution Information"
      description="Update School or College contact details and profile."
    >
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-foreground">
              Institution Name *
            </label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-foreground">
              Type
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as InstitutionType)}
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            >
              <option value="School">School</option>
              <option value="College">College</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-foreground">
              Code *
            </label>
            <input
              required
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 font-mono text-sm outline-none focus:border-ring"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-foreground">
              Email *
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-foreground">
              Phone *
            </label>
            <input
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-foreground">
              Website
            </label>
            <input
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-foreground">
              Logo
            </label>
            <div className="mt-1 flex items-center gap-2">
              <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md border border-border px-2.5 text-xs hover:bg-accent">
                <Upload className="h-3.5 w-3.5" />
                Upload
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoChange}
                  className="sr-only"
                />
              </label>
              {logoUrl ? (
                <button
                  type="button"
                  onClick={() => setLogoUrl(undefined)}
                  className="text-xs text-muted-foreground hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : null}
            </div>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-foreground">
              Address *
            </label>
            <input
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-foreground">
              City *
            </label>
            <input
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-foreground">
              Country *
            </label>
            <input
              required
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            />
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-3">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Save Changes</Button>
        </div>
      </form>
    </ModalDialog>
  );
}

function ChangePlanModal({
  open,
  institution,
  plans,
  onSave,
  onClose,
}: {
  open: boolean;
  institution: Institution;
  plans: Plan[];
  onSave: (values: {
    planName: PlanTierName;
    billingCycle: BillingCycle;
    price: number;
    maxStudents: number;
    maxTeachers: number;
  }) => void;
  onClose: () => void;
}) {
  const activePlans = plans.filter((p) => p.status === 'Active');
  const [planName, setPlanName] = useState<PlanTierName>(
    institution.subscription.planName,
  );
  const [billingCycle, setBillingCycle] = useState<BillingCycle>(
    institution.subscription.billingCycle,
  );
  const [customPrice, setCustomPrice] = useState(
    String(institution.subscription.price),
  );
  const [customStudents, setCustomStudents] = useState(
    String(institution.subscription.maxStudents),
  );
  const [customTeachers, setCustomTeachers] = useState(
    String(institution.subscription.maxTeachers),
  );

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (planName === 'Custom') {
      const price = Number(customPrice);
      const maxStudents = Number(customStudents);
      const maxTeachers = Number(customTeachers);
      if (!Number.isFinite(price) || price <= 0) {
        toast.error('Enter a valid custom price.');
        return;
      }
      onSave({
        planName,
        billingCycle,
        price,
        maxStudents: Math.max(10, maxStudents || 1000),
        maxTeachers: Math.max(1, maxTeachers || 80),
      });
      return;
    }
    const found = plans.find((p) => p.name === planName);
    onSave({
      planName,
      billingCycle,
      price:
        billingCycle === 'Monthly'
          ? (found?.pricing.monthlyPrice ?? 399)
          : (found?.pricing.yearlyPrice ?? 3990),
      maxStudents: found?.limits.students.unlimited
        ? 10000
        : (found?.limits.students.max ?? 2000),
      maxTeachers: found?.limits.teachers.unlimited
        ? 750
        : (found?.limits.teachers.max ?? 150),
    });
  }

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Change Subscription Plan"
      description={`Update plan tier and billing cycle for ${institution.name}.`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-foreground">
            Plan
          </label>
          <select
            value={planName}
            onChange={(e) => setPlanName(e.target.value as PlanTierName)}
            className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
          >
            {activePlans.map((p) => (
              <option key={p.id} value={p.name}>
                {p.name}
              </option>
            ))}
            <option value="Custom">Custom Plan</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-foreground">
            Billing Cycle
          </label>
          <select
            value={billingCycle}
            onChange={(e) => setBillingCycle(e.target.value as BillingCycle)}
            className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
          >
            <option value="Monthly">Monthly</option>
            <option value="Yearly">Yearly</option>
          </select>
        </div>

        {planName === 'Custom' ? (
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-xs font-medium text-foreground">
                Price ($)
              </label>
              <input
                type="number"
                min={1}
                value={customPrice}
                onChange={(e) => setCustomPrice(e.target.value)}
                className="mt-1 h-9 w-full rounded-md border border-border bg-background px-2 text-sm outline-none focus:border-ring"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-foreground">
                Max Students
              </label>
              <input
                type="number"
                min={10}
                value={customStudents}
                onChange={(e) => setCustomStudents(e.target.value)}
                className="mt-1 h-9 w-full rounded-md border border-border bg-background px-2 text-sm outline-none focus:border-ring"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-foreground">
                Max Teachers
              </label>
              <input
                type="number"
                min={1}
                value={customTeachers}
                onChange={(e) => setCustomTeachers(e.target.value)}
                className="mt-1 h-9 w-full rounded-md border border-border bg-background px-2 text-sm outline-none focus:border-ring"
              />
            </div>
          </div>
        ) : null}

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Update Plan</Button>
        </div>
      </form>
    </ModalDialog>
  );
}
