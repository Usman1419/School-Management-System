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

const admissionSchema = z.object({
  fullName: z.string().trim().min(2, 'Student full name is required'),
  dateOfBirth: z.string().min(1, 'Date of birth is required'),
  gender: z.enum(['Male', 'Female', 'Other']),
  bloodGroup: z.string().trim().optional(),
  studentPhone: z.string().trim().optional(),
  address: z.string().trim().min(3, 'Address is required'),
  previousSchool: z.string().trim().optional(),

  fatherName: z.string().trim().min(2, 'Father name is required'),
  motherName: z.string().trim().optional(),
  guardianName: z.string().trim().optional(),
  relationship: z.string().trim().min(2, 'Relationship is required'),
  primaryPhone: z
    .string()
    .trim()
    .min(7, 'Enter a valid primary contact number'),
  secondaryPhone: z.string().trim().optional(),
  guardianEmail: z
    .string()
    .trim()
    .optional()
    .refine(
      (v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
      'Enter a valid email address',
    ),
  guardianAddress: z.string().trim().min(3, 'Guardian address is required'),

  admissionNo: z.string().trim().min(3, 'Admission number is required'),
  admissionDate: z.string().min(1, 'Admission date is required'),
  classId: z.string().min(1, 'Select a class'),
  sectionId: z.string().min(1, 'Select a section'),
  rollNo: z.string().trim().min(1, 'Roll number is required'),
  academicYear: z.string().trim().min(4, 'Academic year is required'),
  status: z.enum(['Active', 'Inactive']),

  emergencyContact: z
    .string()
    .trim()
    .min(7, 'Emergency contact number is required'),
  medicalNotes: z.string().trim().optional(),
  admissionNotes: z.string().trim().optional(),
});

type AdmissionValues = z.infer<typeof admissionSchema>;

export function StudentAdmissionView() {
  const pathname = usePathname();
  const prefix = pathname.startsWith('/school-admin') ? '/school-admin' : '';
  const router = useRouter();
  const {
    classes,
    sections,
    schoolSetup,
    isAdmissionNoTaken,
    addStudent,
  } = useSchoolAdminStore();

  const [photoUrl, setPhotoUrl] = useState<string | undefined>(undefined);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const submittedRef = useRef(false);

  const defaultClassId = classes[0]?.id ?? '';
  const defaultSectionId =
    sections.find((s) => s.classId === defaultClassId)?.id ?? '';

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<AdmissionValues>({
    resolver: zodResolver(admissionSchema),
    defaultValues: {
      gender: 'Male',
      relationship: 'Father',
      classId: defaultClassId,
      sectionId: defaultSectionId,
      academicYear: schoolSetup.academicYear,
      admissionDate: new Date().toISOString().slice(0, 10),
      status: 'Active',
    },
  });

  const selectedClassId = watch('classId');
  const availableSections = sections.filter(
    (s) => s.classId === selectedClassId,
  );

  function handleClassChange(nextClassId: string) {
    setValue('classId', nextClassId, { shouldValidate: true });
    const firstSec = sections.find((s) => s.classId === nextClassId);
    setValue('sectionId', firstSec?.id ?? '', { shouldValidate: true });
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

  function onSubmit(values: AdmissionValues) {
    if (submittedRef.current) return;
    if (isAdmissionNoTaken(values.admissionNo)) {
      setError('admissionNo', {
        type: 'manual',
        message: 'This admission number is already in use.',
      });
      return;
    }

    submittedRef.current = true;
    const res = addStudent({
      admissionNo: values.admissionNo,
      fullName: values.fullName,
      photoUrl,
      dateOfBirth: values.dateOfBirth,
      gender: values.gender,
      bloodGroup: values.bloodGroup,
      studentPhone: values.studentPhone,
      address: values.address,
      previousSchool: values.previousSchool,
      fatherName: values.fatherName,
      motherName: values.motherName,
      guardianName: values.guardianName?.trim() || values.fatherName,
      relationship: values.relationship,
      primaryPhone: values.primaryPhone,
      secondaryPhone: values.secondaryPhone,
      guardianEmail: values.guardianEmail,
      guardianAddress: values.guardianAddress,
      classId: values.classId,
      sectionId: values.sectionId,
      rollNo: values.rollNo,
      academicYear: values.academicYear,
      admissionDate: values.admissionDate,
      status: values.status,
      emergencyContact: values.emergencyContact,
      medicalNotes: values.medicalNotes,
      admissionNotes: values.admissionNotes,
    });

    if (!res.ok || !res.created) {
      submittedRef.current = false;
      toast.error(res.ok ? 'Could not admit student.' : res.error);
      return;
    }

    setIsRedirecting(true);
    toast.success(`${res.created.fullName} admitted (${res.created.admissionNo}).`);
    router.push(`${prefix}/students/${res.created.id}`);
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Students"
        title="Student Admission"
        description={`Admit a new student to ${schoolSetup.schoolName}, ${schoolSetup.location}.`}
        actions={
          <Link href={`${prefix}/students`}>
            <Button variant="outline">
              <ArrowLeft className="h-4 w-4" />
              Back to Students
            </Button>
          </Link>
        }
      />

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="max-w-4xl space-y-6"
        noValidate
      >
        {/* A. Student Information */}
        <section className="rounded-xl border border-border bg-card p-6 shadow-2xs">
          <h3 className="text-sm font-semibold text-foreground">
            A. Student Information
          </h3>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-foreground">
                Student Full Name *
              </label>
              <input
                {...register('fullName')}
                placeholder="e.g. Ayesha Tariq"
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              />
              {errors.fullName ? (
                <p className="mt-1 text-xs text-destructive">
                  {errors.fullName.message}
                </p>
              ) : null}
            </div>

            <div>
              <label className="block text-xs font-medium text-foreground">
                Profile Photo (optional)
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
                      alt="Student preview"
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
              <label className="block text-xs font-medium text-foreground">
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
              <label className="block text-xs font-medium text-foreground">
                Gender *
              </label>
              <select
                {...register('gender')}
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-foreground">
                Blood Group (optional)
              </label>
              <input
                {...register('bloodGroup')}
                placeholder="e.g. O+"
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-foreground">
                Student Phone (optional)
              </label>
              <input
                {...register('studentPhone')}
                placeholder="0300-0000000"
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-foreground">
                Address *
              </label>
              <input
                {...register('address')}
                placeholder="House #, Street, Khanpur"
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              />
              {errors.address ? (
                <p className="mt-1 text-xs text-destructive">
                  {errors.address.message}
                </p>
              ) : null}
            </div>

            <div>
              <label className="block text-xs font-medium text-foreground">
                Previous School (optional)
              </label>
              <input
                {...register('previousSchool')}
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              />
            </div>
          </div>
        </section>

        {/* B. Parent / Guardian Information */}
        <section className="rounded-xl border border-border bg-card p-6 shadow-2xs">
          <h3 className="text-sm font-semibold text-foreground">
            B. Parent / Guardian Information
          </h3>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-foreground">
                Father Name *
              </label>
              <input
                {...register('fatherName')}
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              />
              {errors.fatherName ? (
                <p className="mt-1 text-xs text-destructive">
                  {errors.fatherName.message}
                </p>
              ) : null}
            </div>

            <div>
              <label className="block text-xs font-medium text-foreground">
                Mother Name (optional)
              </label>
              <input
                {...register('motherName')}
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-foreground">
                Guardian Name (optional, defaults to Father)
              </label>
              <input
                {...register('guardianName')}
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-foreground">
                Relationship *
              </label>
              <input
                {...register('relationship')}
                placeholder="Father / Mother / Uncle"
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              />
              {errors.relationship ? (
                <p className="mt-1 text-xs text-destructive">
                  {errors.relationship.message}
                </p>
              ) : null}
            </div>

            <div>
              <label className="block text-xs font-medium text-foreground">
                Primary Contact Number *
              </label>
              <input
                {...register('primaryPhone')}
                placeholder="0300-5550101"
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              />
              {errors.primaryPhone ? (
                <p className="mt-1 text-xs text-destructive">
                  {errors.primaryPhone.message}
                </p>
              ) : null}
            </div>

            <div>
              <label className="block text-xs font-medium text-foreground">
                Secondary Contact Number (optional)
              </label>
              <input
                {...register('secondaryPhone')}
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-foreground">
                Email (optional)
              </label>
              <input
                type="email"
                {...register('guardianEmail')}
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              />
              {errors.guardianEmail ? (
                <p className="mt-1 text-xs text-destructive">
                  {errors.guardianEmail.message}
                </p>
              ) : null}
            </div>

            <div>
              <label className="block text-xs font-medium text-foreground">
                Guardian Address *
              </label>
              <input
                {...register('guardianAddress')}
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              />
              {errors.guardianAddress ? (
                <p className="mt-1 text-xs text-destructive">
                  {errors.guardianAddress.message}
                </p>
              ) : null}
            </div>
          </div>
        </section>

        {/* C. Academic Information */}
        <section className="rounded-xl border border-border bg-card p-6 shadow-2xs">
          <h3 className="text-sm font-semibold text-foreground">
            C. Academic Information
          </h3>
          <div className="mt-3 flex items-start gap-2 rounded-lg border border-border bg-muted/40 p-3 text-xs text-muted-foreground">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-foreground" />
            <span>
              Student login passwords are not created during school admission.
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-foreground">
                Admission Number (Unique) *
              </label>
              <input
                {...register('admissionNo')}
                placeholder="e.g. DPS-2026-006"
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 font-mono text-sm uppercase outline-none focus:border-ring"
              />
              {errors.admissionNo ? (
                <p className="mt-1 text-xs text-destructive">
                  {errors.admissionNo.message}
                </p>
              ) : null}
            </div>

            <div>
              <label className="block text-xs font-medium text-foreground">
                Admission Date *
              </label>
              <input
                type="date"
                {...register('admissionDate')}
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              />
              {errors.admissionDate ? (
                <p className="mt-1 text-xs text-destructive">
                  {errors.admissionDate.message}
                </p>
              ) : null}
            </div>

            <div>
              <label className="block text-xs font-medium text-foreground">
                Class *
              </label>
              <select
                value={selectedClassId}
                onChange={(e) => handleClassChange(e.target.value)}
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              >
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              {errors.classId ? (
                <p className="mt-1 text-xs text-destructive">
                  {errors.classId.message}
                </p>
              ) : null}
            </div>

            <div>
              <label className="block text-xs font-medium text-foreground">
                Section *
              </label>
              <select
                {...register('sectionId')}
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              >
                {availableSections.length === 0 ? (
                  <option value="">No sections in selected class</option>
                ) : (
                  availableSections.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))
                )}
              </select>
              {errors.sectionId ? (
                <p className="mt-1 text-xs text-destructive">
                  {errors.sectionId.message}
                </p>
              ) : null}
            </div>

            <div>
              <label className="block text-xs font-medium text-foreground">
                Roll Number *
              </label>
              <input
                {...register('rollNo')}
                placeholder="e.g. 105"
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              />
              {errors.rollNo ? (
                <p className="mt-1 text-xs text-destructive">
                  {errors.rollNo.message}
                </p>
              ) : null}
            </div>

            <div>
              <label className="block text-xs font-medium text-foreground">
                Academic Year *
              </label>
              <input
                {...register('academicYear')}
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-foreground">
                Admission Status
              </label>
              <select
                {...register('status')}
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>
        </section>

        {/* D. Additional Information */}
        <section className="rounded-xl border border-border bg-card p-6 shadow-2xs">
          <h3 className="text-sm font-semibold text-foreground">
            D. Additional Information
          </h3>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-foreground">
                Emergency Contact *
              </label>
              <input
                {...register('emergencyContact')}
                placeholder="0300-5550101"
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              />
              {errors.emergencyContact ? (
                <p className="mt-1 text-xs text-destructive">
                  {errors.emergencyContact.message}
                </p>
              ) : null}
            </div>

            <div>
              <label className="block text-xs font-medium text-foreground">
                Medical Notes (optional)
              </label>
              <input
                {...register('medicalNotes')}
                placeholder="Allergies or medical instructions"
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-foreground">
                Admission Notes (optional)
              </label>
              <textarea
                rows={2}
                {...register('admissionNotes')}
                className="mt-1.5 w-full rounded-md border border-border bg-background p-3 text-sm outline-none focus:border-ring"
              />
            </div>
          </div>
        </section>

        <div className="flex justify-end gap-3">
          <Link href={`${prefix}/students`}>
            <Button variant="outline">Cancel</Button>
          </Link>
          <Button type="submit" disabled={isSubmitting || isRedirecting}>
            {isSubmitting || isRedirecting
              ? 'Admitting...'
              : 'Admit Student'}
          </Button>
        </div>
      </form>
    </div>
  );
}
