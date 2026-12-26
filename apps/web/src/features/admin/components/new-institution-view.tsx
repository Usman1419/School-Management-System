'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Info, Upload, X } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRef, useState, type ChangeEvent } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { AdminPageHeader } from '@/components/admin/ui/page-header';
import { Button } from '@/components/ui/button';
import { useAdminStore } from '@/features/admin/context/admin-store-context';

const addInstitutionSchema = z
  .object({
    name: z.string().trim().min(2, 'Institution name is required'),
    type: z.enum(['School', 'College']),
    code: z
      .string()
      .trim()
      .min(3, 'Institution code must be at least 3 characters')
      .regex(
        /^[A-Za-z0-9-]+$/,
        'Code can only contain letters, numbers, and hyphens',
      ),
    email: z.string().trim().email('Enter a valid institution email'),
    phone: z.string().trim().min(6, 'Phone number is required'),
    website: z
      .string()
      .trim()
      .optional()
      .refine(
        (val) => !val || /^https?:\/\/.+/.test(val),
        'Website must start with http:// or https://',
      ),
    address: z.string().trim().min(3, 'Address is required'),
    city: z.string().trim().min(2, 'City is required'),
    country: z.string().trim().min(2, 'Country is required'),
    adminFullName: z.string().trim().min(2, 'Admin full name is required'),
    adminEmail: z.string().trim().email('Enter a valid admin email'),
    adminPhone: z.string().trim().optional(),
    planName: z.string().min(1, 'Select a subscription plan'),
    billingCycle: z.enum(['Monthly', 'Yearly']),
    startDate: z.string().min(1, 'Start date is required'),
    expiryDate: z.string().min(1, 'Expiry date is required'),
    customPrice: z.string().optional(),
    customMaxStudents: z.string().optional(),
    customMaxTeachers: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.expiryDate <= data.startDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['expiryDate'],
        message: 'Expiry date must be after start date',
      });
    }
    if (data.planName === 'Custom') {
      const price = Number(data.customPrice);
      const maxStudents = Number(data.customMaxStudents);
      const maxTeachers = Number(data.customMaxTeachers);
      if (!Number.isFinite(price) || price <= 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['customPrice'],
          message: 'Enter a valid custom price',
        });
      }
      if (!Number.isFinite(maxStudents) || maxStudents < 10) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['customMaxStudents'],
          message: 'Enter max students (at least 10)',
        });
      }
      if (!Number.isFinite(maxTeachers) || maxTeachers < 1) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['customMaxTeachers'],
          message: 'Enter max teachers (at least 1)',
        });
      }
    }
  });

type AddInstitutionFormValues = z.infer<typeof addInstitutionSchema>;

function addDaysIso(startStr: string, days: number): string {
  const d = new Date(`${startStr}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return startStr;
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function NewInstitutionView() {
  const router = useRouter();
  const { plans, createInstitution, isCodeTaken, isAdminEmailTaken } =
    useAdminStore();
  const activePlans = plans.filter((p) => p.status === 'Active');
  const [logoUrl, setLogoUrl] = useState<string | undefined>(undefined);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const submittedRef = useRef(false);

  const today = new Date().toISOString().slice(0, 10);
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<AddInstitutionFormValues>({
    resolver: zodResolver(addInstitutionSchema),
    defaultValues: {
      type: 'School',
      planName: 'Growth',
      billingCycle: 'Monthly',
      startDate: today,
      expiryDate: addDaysIso(today, 30),
      customPrice: '499',
      customMaxStudents: '1500',
      customMaxTeachers: '100',
    },
  });

  const selectedPlan = watch('planName');
  const selectedCycle = watch('billingCycle');
  const startDate = watch('startDate');

  function handleLogoChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setLogoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  function handleCycleChange(cycle: 'Monthly' | 'Yearly') {
    setValue('billingCycle', cycle, { shouldValidate: true });
    if (startDate) {
      setValue('expiryDate', addDaysIso(startDate, cycle === 'Yearly' ? 365 : 30), {
        shouldValidate: true,
      });
    }
  }

  function onSubmit(values: AddInstitutionFormValues) {
    if (submittedRef.current) return;
    if (isCodeTaken(values.code)) {
      setError('code', {
        type: 'manual',
        message: 'This institution code is already in use.',
      });
      return;
    }
    if (isAdminEmailTaken(values.adminEmail)) {
      setError('adminEmail', {
        type: 'manual',
        message: 'This admin email already exists in platform users.',
      });
      return;
    }

    submittedRef.current = true;
    setIsRedirecting(true);

    const created = createInstitution({
      name: values.name,
      type: values.type,
      code: values.code,
      email: values.email,
      phone: values.phone,
      website: values.website,
      logoUrl,
      address: values.address,
      city: values.city,
      country: values.country,
      adminFullName: values.adminFullName,
      adminEmail: values.adminEmail,
      adminPhone: values.adminPhone,
      planName: values.planName,
      billingCycle: values.billingCycle,
      startDate: values.startDate,
      expiryDate: values.expiryDate,
      customPrice:
        values.planName === 'Custom' ? Number(values.customPrice) : undefined,
      customMaxStudents:
        values.planName === 'Custom'
          ? Number(values.customMaxStudents)
          : undefined,
      customMaxTeachers:
        values.planName === 'Custom'
          ? Number(values.customMaxTeachers)
          : undefined,
    });

    toast.success(
      `${created.name} created as Active. Simulated 24-hour invitation prepared for ${created.admin.email}.`,
    );
    router.push(`/admin/institutions/${created.id}`);
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Institutions"
        title="Add Institution"
        description="Onboard a new School or College together with its primary institution administrator and subscription."
        actions={
          <Link href="/admin/institutions">
            <Button variant="outline">
              <ArrowLeft className="h-4 w-4" />
              Back to Institutions
            </Button>
          </Link>
        }
      />

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="max-w-4xl space-y-6"
        noValidate
      >
        {/* Section 1: Institution Information */}
        <section className="rounded-xl border border-border bg-card p-6 shadow-2xs">
          <h3 className="text-sm font-semibold text-foreground">
            1. Institution Information
          </h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Core identity and contact details for the School or College.
          </p>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="inst-name"
                className="block text-xs font-medium text-foreground"
              >
                Institution Name *
              </label>
              <input
                id="inst-name"
                {...register('name')}
                placeholder="e.g. Oakridge International School"
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              />
              {errors.name ? (
                <p className="mt-1 text-xs text-destructive">
                  {errors.name.message}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="inst-type"
                className="block text-xs font-medium text-foreground"
              >
                Institution Type *
              </label>
              <select
                id="inst-type"
                {...register('type')}
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              >
                <option value="School">School</option>
                <option value="College">College</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="inst-code"
                className="block text-xs font-medium text-foreground"
              >
                Institution Code (Unique) *
              </label>
              <input
                id="inst-code"
                {...register('code')}
                placeholder="e.g. OAK-SCH"
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 font-mono text-sm uppercase outline-none focus:border-ring"
              />
              {errors.code ? (
                <p className="mt-1 text-xs text-destructive">
                  {errors.code.message}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="inst-email"
                className="block text-xs font-medium text-foreground"
              >
                Institution Email *
              </label>
              <input
                id="inst-email"
                type="email"
                {...register('email')}
                placeholder="contact@institution.edu"
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              />
              {errors.email ? (
                <p className="mt-1 text-xs text-destructive">
                  {errors.email.message}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="inst-phone"
                className="block text-xs font-medium text-foreground"
              >
                Phone *
              </label>
              <input
                id="inst-phone"
                {...register('phone')}
                placeholder="+1 (512) 555-0100"
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              />
              {errors.phone ? (
                <p className="mt-1 text-xs text-destructive">
                  {errors.phone.message}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="inst-website"
                className="block text-xs font-medium text-foreground"
              >
                Website (optional)
              </label>
              <input
                id="inst-website"
                {...register('website')}
                placeholder="https://institution.edu"
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              />
              {errors.website ? (
                <p className="mt-1 text-xs text-destructive">
                  {errors.website.message}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="inst-logo"
                className="block text-xs font-medium text-foreground"
              >
                Logo Upload (optional)
              </label>
              <div className="mt-1.5 flex items-center gap-3">
                <label
                  htmlFor="inst-logo"
                  className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md border border-border bg-background px-3 text-xs font-medium text-foreground hover:bg-accent"
                >
                  <Upload className="h-3.5 w-3.5" />
                  Choose image
                </label>
                <input
                  id="inst-logo"
                  type="file"
                  accept="image/*"
                  onChange={handleLogoChange}
                  className="sr-only"
                />
                {logoUrl ? (
                  <div className="flex items-center gap-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={logoUrl}
                      alt="Logo preview"
                      className="h-9 w-9 rounded-md border border-border object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setLogoUrl(undefined)}
                      aria-label="Remove logo"
                      className="rounded p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <span className="text-xs text-muted-foreground">
                    PNG, JPG or SVG
                  </span>
                )}
              </div>
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="inst-address"
                className="block text-xs font-medium text-foreground"
              >
                Street Address *
              </label>
              <input
                id="inst-address"
                {...register('address')}
                placeholder="450 Oakridge Parkway"
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              />
              {errors.address ? (
                <p className="mt-1 text-xs text-destructive">
                  {errors.address.message}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="inst-city"
                className="block text-xs font-medium text-foreground"
              >
                City *
              </label>
              <input
                id="inst-city"
                {...register('city')}
                placeholder="Austin"
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              />
              {errors.city ? (
                <p className="mt-1 text-xs text-destructive">
                  {errors.city.message}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="inst-country"
                className="block text-xs font-medium text-foreground"
              >
                Country *
              </label>
              <input
                id="inst-country"
                {...register('country')}
                placeholder="USA"
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              />
              {errors.country ? (
                <p className="mt-1 text-xs text-destructive">
                  {errors.country.message}
                </p>
              ) : null}
            </div>
          </div>
        </section>

        {/* Section 2: First Institution Admin */}
        <section className="rounded-xl border border-border bg-card p-6 shadow-2xs">
          <h3 className="text-sm font-semibold text-foreground">
            2. First Institution Admin
          </h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Created together with the institution. No password is entered here.
          </p>

          <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-border bg-muted/40 p-3 text-xs text-muted-foreground">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-foreground" />
            <span>
              Admin invitation status starts as{' '}
              <strong className="text-foreground">Invitation Pending</strong>{' '}
              with a 24-hour expiry. Email delivery is simulated in frontend
              preview mode.
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="admin-name"
                className="block text-xs font-medium text-foreground"
              >
                Full Name *
              </label>
              <input
                id="admin-name"
                {...register('adminFullName')}
                placeholder="e.g. Dr. Rachel Adams"
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              />
              {errors.adminFullName ? (
                <p className="mt-1 text-xs text-destructive">
                  {errors.adminFullName.message}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-medium text-foreground"
              >
                Admin Email (Unique) *
              </label>
              <input
                id="admin-email"
                type="email"
                {...register('adminEmail')}
                placeholder="admin@institution.edu"
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              />
              {errors.adminEmail ? (
                <p className="mt-1 text-xs text-destructive">
                  {errors.adminEmail.message}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="admin-phone"
                className="block text-xs font-medium text-foreground"
              >
                Phone (optional)
              </label>
              <input
                id="admin-phone"
                {...register('adminPhone')}
                placeholder="+1 (512) 555-0190"
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              />
            </div>
          </div>
        </section>

        {/* Section 3: Subscription Setup */}
        <section className="rounded-xl border border-border bg-card p-6 shadow-2xs">
          <h3 className="text-sm font-semibold text-foreground">
            3. Subscription Setup
          </h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Assign a predefined plan or configure custom pricing and limits.
          </p>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="sub-plan"
                className="block text-xs font-medium text-foreground"
              >
                Subscription Plan *
              </label>
              <select
                id="sub-plan"
                {...register('planName')}
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              >
                {activePlans.map((plan) => (
                  <option key={plan.id} value={plan.name}>
                    {plan.name} ($
                    {selectedCycle === 'Monthly'
                      ? `${plan.pricing.monthlyPrice}/mo`
                      : `${plan.pricing.yearlyPrice}/yr`}
                    )
                  </option>
                ))}
                <option value="Custom">Custom Plan</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="sub-cycle"
                className="block text-xs font-medium text-foreground"
              >
                Billing Cycle *
              </label>
              <select
                id="sub-cycle"
                value={selectedCycle}
                onChange={(e) =>
                  handleCycleChange(e.target.value as 'Monthly' | 'Yearly')
                }
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              >
                <option value="Monthly">Monthly</option>
                <option value="Yearly">Yearly</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="sub-start"
                className="block text-xs font-medium text-foreground"
              >
                Start Date *
              </label>
              <input
                id="sub-start"
                type="date"
                {...register('startDate')}
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              />
              {errors.startDate ? (
                <p className="mt-1 text-xs text-destructive">
                  {errors.startDate.message}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="sub-expiry"
                className="block text-xs font-medium text-foreground"
              >
                Expiry Date *
              </label>
              <input
                id="sub-expiry"
                type="date"
                {...register('expiryDate')}
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              />
              {errors.expiryDate ? (
                <p className="mt-1 text-xs text-destructive">
                  {errors.expiryDate.message}
                </p>
              ) : null}
            </div>

            {selectedPlan === 'Custom' ? (
              <>
                <div>
                  <label
                    htmlFor="custom-price"
                    className="block text-xs font-medium text-foreground"
                  >
                    Custom Price (USD) *
                  </label>
                  <input
                    id="custom-price"
                    type="number"
                    min={1}
                    {...register('customPrice')}
                    className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
                  />
                  {errors.customPrice ? (
                    <p className="mt-1 text-xs text-destructive">
                      {errors.customPrice.message}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label
                    htmlFor="custom-students"
                    className="block text-xs font-medium text-foreground"
                  >
                    Max Students *
                  </label>
                  <input
                    id="custom-students"
                    type="number"
                    min={10}
                    {...register('customMaxStudents')}
                    className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
                  />
                  {errors.customMaxStudents ? (
                    <p className="mt-1 text-xs text-destructive">
                      {errors.customMaxStudents.message}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label
                    htmlFor="custom-teachers"
                    className="block text-xs font-medium text-foreground"
                  >
                    Max Teachers *
                  </label>
                  <input
                    id="custom-teachers"
                    type="number"
                    min={1}
                    {...register('customMaxTeachers')}
                    className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
                  />
                  {errors.customMaxTeachers ? (
                    <p className="mt-1 text-xs text-destructive">
                      {errors.customMaxTeachers.message}
                    </p>
                  ) : null}
                </div>
              </>
            ) : null}
          </div>
        </section>

        <div className="flex items-center justify-end gap-3">
          <Link href="/admin/institutions">
            <Button variant="outline">Cancel</Button>
          </Link>
          <Button type="submit" disabled={isSubmitting || isRedirecting}>
            {isSubmitting || isRedirecting ? 'Creating...' : 'Create Institution'}
          </Button>
        </div>
      </form>
    </div>
  );
}
