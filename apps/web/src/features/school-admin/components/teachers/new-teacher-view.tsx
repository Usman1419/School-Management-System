'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Info, Upload, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useRef, useState, type ChangeEvent } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { AdminPageHeader } from '@/components/admin/ui/page-header';
import { Button } from '@/components/ui/button';
import { useSchoolAdminStore } from '@/features/school-admin/context/school-admin-store';
import type { SchoolStaffMember } from '@/features/school-admin/data/school-admin-mock-data';

const staffSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required'),
  dateOfBirth: z.string().min(1, 'Date of birth is required'),
  gender: z.enum(['Male', 'Female', 'Other']),
  phone: z.string().trim().min(7, 'Valid phone number is required'),
  email: z.string().trim().email('Enter a valid email address'),
  address: z.string().trim().min(3, 'Address is required'),
  emergencyContact: z.string().trim().min(7, 'Emergency contact is required'),

  employeeCode: z.string().trim().min(3, 'Employee ID is required'),
  designation: z.string().trim().min(2, 'Designation is required'),
  employmentCategory: z.enum(['Teaching', 'Non-teaching']),
  employmentType: z.enum(['Full-time', 'Part-time', 'Contract']),
  joiningDate: z.string().min(1, 'Joining date is required'),
  basicSalaryUnits: z.string().optional(),
  status: z.enum(['Active', 'Inactive', 'On Leave']),
  qualifications: z.string().trim().min(2, 'Qualifications are required'),
  experienceYears: z
    .string()
    .refine(
      (v) => v.trim() !== '' && Number.isFinite(Number(v)) && Number(v) >= 0,
      'Enter valid years of experience',
    ),
});

type StaffFormValues = z.infer<typeof staffSchema>;

export function NewTeacherView() {
  const pathname = usePathname();
  const prefix = pathname.startsWith('/school-admin') ? '/school-admin' : '';
  const router = useRouter();
  const {
    classes,
    sections,
    subjectItems,
    schoolSetup,
    isEmployeeCodeTaken,
    addStaffMember,
  } = useSchoolAdminStore();

  const [photoUrl, setPhotoUrl] = useState<string | undefined>(undefined);
  const [assignedSubjectIds, setAssignedSubjectIds] = useState<string[]>([]);
  const [assignedClassIds, setAssignedClassIds] = useState<string[]>([]);
  const [assignedSectionIds, setAssignedSectionIds] = useState<string[]>([]);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const submittedRef = useRef(false);

  const {
    register,
    handleSubmit,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<StaffFormValues>({
    resolver: zodResolver(staffSchema),
    defaultValues: {
      gender: 'Female',
      employmentCategory: 'Teaching',
      employmentType: 'Full-time',
      joiningDate: new Date().toISOString().slice(0, 10),
      status: 'Active',
      experienceYears: '2',
    },
  });

  const category = watch('employmentCategory');
  const eligibleSections = sections.filter((s) =>
    assignedClassIds.includes(s.classId),
  );

  function toggleItem(
    id: string,
    setter: React.Dispatch<React.SetStateAction<string[]>>,
  ) {
    setter((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  function handleClassToggle(classId: string) {
    setAssignedClassIds((prev) => {
      const exists = prev.includes(classId);
      const next = exists
        ? prev.filter((c) => c !== classId)
        : [...prev, classId];
      if (exists) {
        const classSecIds = sections
          .filter((s) => s.classId === classId)
          .map((s) => s.id);
        setAssignedSectionIds((secPrev) =>
          secPrev.filter((sid) => !classSecIds.includes(sid)),
        );
      }
      return next;
    });
  }

  function handlePhotoChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setPhotoUrl(reader.result);
    };
    reader.readAsDataURL(file);
  }

  function deriveRole(
    cat: 'Teaching' | 'Non-teaching',
    desig: string,
  ): SchoolStaffMember['role'] {
    if (cat === 'Teaching') {
      return desig.toLowerCase().includes('senior')
        ? 'Senior Teacher'
        : 'Teacher';
    }
    if (desig.toLowerCase().includes('account')) return 'Accountant';
    if (desig.toLowerCase().includes('coord')) return 'Coordinator';
    return 'Clerk';
  }

  function onSubmit(values: StaffFormValues) {
    if (submittedRef.current) return;
    if (isEmployeeCodeTaken(values.employeeCode)) {
      setError('employeeCode', {
        type: 'manual',
        message: 'This Employee ID is already in use.',
      });
      return;
    }

    submittedRef.current = true;
    const isTeaching = values.employmentCategory === 'Teaching';
    const salaryNum =
      values.basicSalaryUnits && values.basicSalaryUnits.trim() !== ''
        ? Number(values.basicSalaryUnits)
        : undefined;

    const res = addStaffMember({
      employeeCode: values.employeeCode,
      fullName: values.fullName,
      photoUrl,
      dateOfBirth: values.dateOfBirth,
      gender: values.gender,
      email: values.email,
      address: values.address,
      emergencyContact: values.emergencyContact,
      role: deriveRole(values.employmentCategory, values.designation),
      designation: values.designation,
      employmentCategory: values.employmentCategory,
      employmentType: values.employmentType,
      joiningDate: values.joiningDate,
      basicSalaryUnits:
        salaryNum !== undefined && Number.isFinite(salaryNum) && salaryNum >= 0
          ? salaryNum
          : undefined,
      qualifications: values.qualifications,
      experienceYears: Number(values.experienceYears),
      assignedSubjectIds: isTeaching ? assignedSubjectIds : [],
      assignedClassIds: isTeaching ? assignedClassIds : [],
      assignedSectionIds: isTeaching ? assignedSectionIds : [],
      phone: values.phone,
      status: values.status,
    });

    if (!res.ok || !res.created) {
      submittedRef.current = false;
      toast.error(res.ok ? 'Could not register employee.' : res.error);
      return;
    }

    setIsRedirecting(true);
    toast.success(
      `${res.created.fullName} registered (${res.created.employeeCode}).`,
    );
    router.push(`${prefix}/teachers/${res.created.id}`);
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Teachers and Staff"
        title="Add Teacher / Staff"
        description={`Register a teaching or non-teaching employee at ${schoolSetup.schoolName}.`}
        actions={
          <Link href={`${prefix}/teachers`}>
            <Button variant="outline">
              <ArrowLeft className="h-4 w-4" />
              Back to Teachers &amp; Staff
            </Button>
          </Link>
        }
      />

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="max-w-4xl space-y-6"
        noValidate
      >
        {/* A. Personal Information */}
        <section className="rounded-xl border border-border bg-card p-6 shadow-2xs">
          <h3 className="text-sm font-semibold text-foreground">
            A. Personal Information
          </h3>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium">Full Name *</label>
              <input
                {...register('fullName')}
                placeholder="e.g. Sadia Qureshi"
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              />
              {errors.fullName ? (
                <p className="mt-1 text-xs text-destructive">
                  {errors.fullName.message}
                </p>
              ) : null}
            </div>

            <div>
              <label className="block text-xs font-medium">
                Photo Upload (optional)
              </label>
              <div className="mt-1.5 flex items-center gap-3">
                <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md border border-border bg-background px-3 text-xs font-medium hover:bg-accent">
                  <Upload className="h-3.5 w-3.5" />
                  Upload Photo
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoChange}
                    className="sr-only"
                  />
                </label>
                {photoUrl ? (
                  <div className="flex items-center gap-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photoUrl}
                      alt="Employee preview"
                      className="h-9 w-9 rounded-full border border-border object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setPhotoUrl(undefined)}
                      aria-label="Remove photo"
                      className="rounded p-1 text-muted-foreground hover:bg-accent"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : null}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium">
                Date of Birth *
              </label>
              <input
                type="date"
                {...register('dateOfBirth')}
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              />
              {errors.dateOfBirth ? (
                <p className="mt-1 text-xs text-destructive">
                  {errors.dateOfBirth.message}
                </p>
              ) : null}
            </div>

            <div>
              <label className="block text-xs font-medium">Gender *</label>
              <select
                {...register('gender')}
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              >
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium">Phone Number *</label>
              <input
                {...register('phone')}
                placeholder="0311-5550201"
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              />
              {errors.phone ? (
                <p className="mt-1 text-xs text-destructive">
                  {errors.phone.message}
                </p>
              ) : null}
            </div>

            <div>
              <label className="block text-xs font-medium">Email *</label>
              <input
                type="email"
                {...register('email')}
                placeholder="staff@demopublicschool.edu"
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              />
              {errors.email ? (
                <p className="mt-1 text-xs text-destructive">
                  {errors.email.message}
                </p>
              ) : null}
            </div>

            <div>
              <label className="block text-xs font-medium">Address *</label>
              <input
                {...register('address')}
                placeholder="Model Town, Khanpur"
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              />
              {errors.address ? (
                <p className="mt-1 text-xs text-destructive">
                  {errors.address.message}
                </p>
              ) : null}
            </div>

            <div>
              <label className="block text-xs font-medium">
                Emergency Contact *
              </label>
              <input
                {...register('emergencyContact')}
                placeholder="0300-5550291"
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              />
              {errors.emergencyContact ? (
                <p className="mt-1 text-xs text-destructive">
                  {errors.emergencyContact.message}
                </p>
              ) : null}
            </div>
          </div>
        </section>

        {/* B. Employment Information */}
        <section className="rounded-xl border border-border bg-card p-6 shadow-2xs">
          <h3 className="text-sm font-semibold text-foreground">
            B. Employment Information
          </h3>
          <div className="mt-3 flex items-start gap-2 rounded-lg border border-border bg-muted/40 p-3 text-xs text-muted-foreground">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-foreground" />
            <span>
              Login credentials and passwords are not created during employee
              registration.
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium">
                Employee ID (Unique) *
              </label>
              <input
                {...register('employeeCode')}
                placeholder="e.g. EMP-105"
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 font-mono text-sm uppercase outline-none focus:border-ring"
              />
              {errors.employeeCode ? (
                <p className="mt-1 text-xs text-destructive">
                  {errors.employeeCode.message}
                </p>
              ) : null}
            </div>

            <div>
              <label className="block text-xs font-medium">Designation *</label>
              <input
                {...register('designation')}
                placeholder="e.g. Mathematics Teacher / Clerk"
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              />
              {errors.designation ? (
                <p className="mt-1 text-xs text-destructive">
                  {errors.designation.message}
                </p>
              ) : null}
            </div>

            <div>
              <label className="block text-xs font-medium">
                Employment Category *
              </label>
              <select
                {...register('employmentCategory')}
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              >
                <option value="Teaching">Teaching</option>
                <option value="Non-teaching">Non-teaching</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium">
                Employment Type *
              </label>
              <select
                {...register('employmentType')}
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              >
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium">Joining Date *</label>
              <input
                type="date"
                {...register('joiningDate')}
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              />
              {errors.joiningDate ? (
                <p className="mt-1 text-xs text-destructive">
                  {errors.joiningDate.message}
                </p>
              ) : null}
            </div>

            <div>
              <label className="block text-xs font-medium">
                Employment Status
              </label>
              <select
                {...register('status')}
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              >
                <option value="Active">Active</option>
                <option value="On Leave">On Leave</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium">
                Qualifications *
              </label>
              <input
                {...register('qualifications')}
                placeholder="e.g. M.Sc. Mathematics, B.Ed."
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              />
              {errors.qualifications ? (
                <p className="mt-1 text-xs text-destructive">
                  {errors.qualifications.message}
                </p>
              ) : null}
            </div>

            <div>
              <label className="block text-xs font-medium">
                Experience (Years) *
              </label>
              <input
                type="number"
                min={0}
                {...register('experienceYears')}
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              />
              {errors.experienceYears ? (
                <p className="mt-1 text-xs text-destructive">
                  {errors.experienceYears.message}
                </p>
              ) : null}
            </div>

            <div>
              <label className="block text-xs font-medium">
                Basic Salary (optional mock units)
              </label>
              <input
                type="number"
                min={0}
                {...register('basicSalaryUnits')}
                placeholder="Sample units (mock)"
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              />
            </div>
          </div>
        </section>

        {/* C. Teaching Assignments (only for Teaching category) */}
        {category === 'Teaching' ? (
          <section className="rounded-xl border border-border bg-card p-6 shadow-2xs">
            <h3 className="text-sm font-semibold text-foreground">
              C. Teaching Assignments
            </h3>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Assign subjects, classes, and sections from the school catalog.
            </p>

            <div className="mt-4 space-y-4">
              <div>
                <span className="block text-xs font-medium text-foreground">
                  Subjects
                </span>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  {subjectItems.map((sub) => (
                    <label
                      key={sub.id}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border px-2.5 py-1 text-xs hover:bg-muted/40"
                    >
                      <input
                        type="checkbox"
                        checked={assignedSubjectIds.includes(sub.id)}
                        onChange={() =>
                          toggleItem(sub.id, setAssignedSubjectIds)
                        }
                        className="h-3.5 w-3.5 accent-zinc-900"
                      />
                      {sub.name} ({sub.code})
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <span className="block text-xs font-medium text-foreground">
                  Classes
                </span>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  {classes.map((cls) => (
                    <label
                      key={cls.id}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border px-2.5 py-1 text-xs hover:bg-muted/40"
                    >
                      <input
                        type="checkbox"
                        checked={assignedClassIds.includes(cls.id)}
                        onChange={() => handleClassToggle(cls.id)}
                        className="h-3.5 w-3.5 accent-zinc-900"
                      />
                      {cls.name}
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <span className="block text-xs font-medium text-foreground">
                  Sections (filtered by selected classes)
                </span>
                {eligibleSections.length === 0 ? (
                  <p className="mt-1 text-xs text-muted-foreground">
                    Select one or more classes above to choose specific
                    sections.
                  </p>
                ) : (
                  <div className="mt-1.5 flex flex-wrap gap-2">
                    {eligibleSections.map((sec) => {
                      const clsName =
                        classes.find((c) => c.id === sec.classId)?.name ?? '';
                      return (
                        <label
                          key={sec.id}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border px-2.5 py-1 text-xs hover:bg-muted/40"
                        >
                          <input
                            type="checkbox"
                            checked={assignedSectionIds.includes(sec.id)}
                            onChange={() =>
                              toggleItem(sec.id, setAssignedSectionIds)
                            }
                            className="h-3.5 w-3.5 accent-zinc-900"
                          />
                          {clsName} · {sec.name}
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </section>
        ) : (
          <div className="rounded-xl border border-border bg-muted/30 p-4 text-xs text-muted-foreground">
            Non-teaching staff members do not receive subject or class teaching
            assignments.
          </div>
        )}

        <div className="flex justify-end gap-3">
          <Link href={`${prefix}/teachers`}>
            <Button variant="outline">Cancel</Button>
          </Link>
          <Button type="submit" disabled={isSubmitting || isRedirecting}>
            {isSubmitting || isRedirecting
              ? 'Registering...'
              : 'Save Employee'}
          </Button>
        </div>
      </form>
    </div>
  );
}
