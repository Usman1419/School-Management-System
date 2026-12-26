'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  INITIAL_ATTENDANCE,
  INITIAL_CHAT_THREADS,
  INITIAL_CLASSES,
  INITIAL_CLASS_SECTIONS,
  INITIAL_DIARY_ENTRIES,
  INITIAL_EXAMS,
  INITIAL_EXAM_MARKS,
  INITIAL_FEES,
  INITIAL_GATE_RECORDS,
  INITIAL_HOMEWORK,
  INITIAL_HOMEWORK_SUBMISSIONS,
  INITIAL_LEAVE_REQUESTS,
  INITIAL_LECTURES,
  INITIAL_NOTICES,
  INITIAL_PARENTS,
  INITIAL_SCHOOL_SETUP,
  INITIAL_SECTIONS,
  INITIAL_SENT_MESSAGES,
  INITIAL_STAFF,
  INITIAL_STAFF_ATTENDANCE,
  INITIAL_STUDENTS,
  INITIAL_SUBJECTS,
  INITIAL_SUBJECT_ITEMS,
  type AcademicEntityStatus,
  type AttendanceRecord,
  type ChatThread,
  type DiaryEntryItem,
  type ExamMarkRecord,
  type ExamScheduleItem,
  type FeeDueRecord,
  type GateEntryRecord,
  type HomeworkAttachment,
  type HomeworkItem,
  type HomeworkSubmission,
  type HomeworkSubmissionStatus,
  type LeaveRequestItem,
  type SchoolClass,
  type SchoolClassSection,
  type SchoolLecture,
  type SchoolNotice,
  type SchoolParentAccount,
  type SchoolSection,
  type SchoolSetupData,
  type SchoolStaffMember,
  type SchoolStudent,
  type SchoolSubject,
  type SchoolSubjectAssignment,
  type SentMessageItem,
  type StaffAttendanceRecord,
  type StaffAttendanceStatus,
  type StudentAttendanceStatus,
} from '@/features/school-admin/data/school-admin-mock-data';
import {
  formatSchoolTimestamp,
  getSchoolTodayDate,
  isValidYmd,
} from '@/features/school-admin/utils/attendance-utils';

export type ActionResult = { ok: true } | { ok: false; error: string };

interface SchoolAdminStoreValue {
  students: SchoolStudent[];
  parents: SchoolParentAccount[];
  staff: SchoolStaffMember[];
  staffAttendance: StaffAttendanceRecord[];
  getStaffById: (id: string) => SchoolStaffMember | undefined;
  isEmployeeCodeTaken: (code: string, excludeId?: string) => boolean;
  addStaffMember: (
    input: Omit<
      SchoolStaffMember,
      'id' | 'subjectFocus' | 'assignedClasses' | 'todayAttendance'
    >,
  ) => ActionResult & { created?: SchoolStaffMember };
  updateStaffMember: (
    id: string,
    input: Omit<
      SchoolStaffMember,
      'id' | 'subjectFocus' | 'assignedClasses' | 'todayAttendance'
    >,
  ) => ActionResult;
  updateStaffTeachingAssignments: (
    id: string,
    assignedSubjectIds: string[],
    assignedClassIds: string[],
    assignedSectionIds: string[],
  ) => ActionResult;
  toggleStaffStatus: (id: string) => void;
  markStaffAttendance: (
    staffId: string,
    date: string,
    status: StaffAttendanceStatus,
    notes?: string,
  ) => void;
  gateRecords: GateEntryRecord[];
  attendance: AttendanceRecord[];
  homework: HomeworkItem[];
  homeworkSubmissions: HomeworkSubmission[];
  diaryEntries: DiaryEntryItem[];
  leaveRequests: LeaveRequestItem[];
  notices: SchoolNotice[];
  chatThreads: ChatThread[];
  fees: FeeDueRecord[];
  exams: ExamScheduleItem[];
  examMarks: ExamMarkRecord[];
  classSections: SchoolClassSection[];
  subjects: SchoolSubjectAssignment[];
  classes: SchoolClass[];
  sections: SchoolSection[];
  subjectItems: SchoolSubject[];
  lectures: SchoolLecture[];
  sentMessages: SentMessageItem[];
  schoolSetup: SchoolSetupData;
  getStudentById: (id: string) => SchoolStudent | undefined;
  isAdmissionNoTaken: (admissionNo: string, excludeId?: string) => boolean;
  addStudent: (
    input: Omit<SchoolStudent, 'id' | 'className' | 'section'>,
  ) => ActionResult & { created?: SchoolStudent };
  updateStudent: (
    id: string,
    input: Omit<SchoolStudent, 'id' | 'className' | 'section'>,
  ) => ActionResult;
  changeStudentClassSection: (
    id: string,
    classId: string,
    sectionId: string,
  ) => ActionResult;
  toggleStudentStatus: (id: string) => void;
  getClassById: (id: string) => SchoolClass | undefined;
  addClass: (input: Omit<SchoolClass, 'id' | 'createdAt'>) => ActionResult & { created?: SchoolClass };
  updateClass: (id: string, input: Omit<SchoolClass, 'id' | 'createdAt'>) => ActionResult;
  toggleClassStatus: (id: string) => void;
  deleteClass: (id: string) => ActionResult;
  addSection: (input: Omit<SchoolSection, 'id'>) => ActionResult;
  updateSection: (id: string, input: Omit<SchoolSection, 'id'>) => ActionResult;
  deleteSection: (id: string) => ActionResult;
  addSubject: (input: Omit<SchoolSubject, 'id'>) => ActionResult;
  updateSubject: (id: string, input: Omit<SchoolSubject, 'id'>) => ActionResult;
  toggleSubjectClassAssignment: (subjectId: string, classId: string) => void;
  deleteSubject: (id: string) => ActionResult;
  addLecture: (input: Omit<SchoolLecture, 'id'>) => ActionResult;
  updateLecture: (id: string, input: Omit<SchoolLecture, 'id'>) => ActionResult;
  deleteLecture: (id: string) => void;
  addGateRecord: (
    record: Omit<GateEntryRecord, 'id' | 'date' | 'time'>,
  ) => void;
  recordStudentGateEntry: (input: {
    studentId: string;
    direction: 'Check In' | 'Check Out';
    collectedBy?: string;
    remarks?: string;
  }) => ActionResult & { created?: GateEntryRecord };
  recordVisitorEntry: (input: {
    visitorName: string;
    phone: string;
    purpose: string;
    personToVisit: string;
    remarks?: string;
  }) => ActionResult & { created?: GateEntryRecord };
  recordVisitorExit: (input: {
    id: string;
    remarks?: string;
  }) => ActionResult;
  correctGateRecord: (input: {
    id: string;
    direction?: 'Check In' | 'Check Out';
    collectedBy?: string;
    remarks?: string;
    reason: string;
  }) => ActionResult;
  updateAttendanceStatus: (
    id: string,
    status: AttendanceRecord['status'],
  ) => void;
  markClassAttendance: (input: {
    date: string;
    classId: string;
    sectionId: string;
    entries: Array<{
      studentId: string;
      status: StudentAttendanceStatus;
      remarks?: string;
    }>;
    allowOverwrite?: boolean;
    markedBy?: string;
  }) => ActionResult & { createdCount?: number; updatedCount?: number };
  updateStudentAttendanceRecord: (input: {
    id: string;
    status: StudentAttendanceStatus;
    remarks?: string;
    updatedBy?: string;
  }) => ActionResult;
  addHomework: (
    item: Omit<HomeworkItem, 'id' | 'submissionsCount' | 'totalStudents'>,
  ) => void;
  getHomeworkById: (id: string) => HomeworkItem | undefined;
  createHomework: (input: {
    title: string;
    description: string;
    classId: string;
    sectionId: string;
    subject: string;
    subjectId?: string;
    teacherName: string;
    teacherId?: string;
    assignedDate: string;
    dueDate: string;
    maxMarks?: number;
    attachment?: HomeworkAttachment;
  }) => ActionResult & { created?: HomeworkItem };
  updateHomework: (
    id: string,
    input: {
      title: string;
      description: string;
      classId: string;
      sectionId: string;
      subject: string;
      subjectId?: string;
      teacherName: string;
      teacherId?: string;
      assignedDate: string;
      dueDate: string;
      maxMarks?: number;
      attachment?: HomeworkAttachment;
    },
  ) => ActionResult;
  deleteHomework: (id: string) => void;
  updateHomeworkSubmission: (input: {
    id: string;
    status: HomeworkSubmissionStatus;
    marksObtained?: number;
    teacherFeedback?: string;
  }) => ActionResult;
  simulateStudentSubmission: (input: {
    homeworkId: string;
    studentId: string;
    submissionText: string;
    attachmentName?: string;
  }) => ActionResult;
  createDiaryEntry: (input: {
    date: string;
    classId: string;
    sectionId: string;
    subject: string;
    subjectId?: string;
    teacherName: string;
    teacherId?: string;
    topicCovered: string;
    homeworkInstructions: string;
  }) => ActionResult & { created?: DiaryEntryItem };
  updateDiaryEntry: (
    id: string,
    input: {
      date: string;
      classId: string;
      sectionId: string;
      subject: string;
      subjectId?: string;
      teacherName: string;
      teacherId?: string;
      topicCovered: string;
      homeworkInstructions: string;
    },
  ) => ActionResult;
  deleteDiaryEntry: (id: string) => void;
  updateLeaveStatus: (
    id: string,
    status: 'Approved' | 'Rejected',
  ) => void;
  addNotice: (notice: Omit<SchoolNotice, 'id' | 'publishedAt'>) => void;
  toggleNoticeStatus: (id: string) => void;
  sendChatMessage: (threadId: string, text: string) => void;
  markThreadRead: (threadId: string) => void;
  toggleParentAppStatus: (id: string) => void;
  recordFeePayment: (id: string, amountUnits: number) => void;
  updateExamMark: (id: string, obtainedMarks: number) => void;
  addClassSection: (item: Omit<SchoolClassSection, 'id'>) => void;
  addSubjectAssignment: (item: Omit<SchoolSubjectAssignment, 'id'>) => void;
  updateSchoolSetup: (setup: SchoolSetupData) => void;
}

const SchoolAdminStoreContext = createContext<SchoolAdminStoreValue | null>(
  null,
);

function computeGrade(obtained: number, total: number): string {
  const pct = total > 0 ? (obtained / total) * 100 : 0;
  if (pct >= 90) return 'A+';
  if (pct >= 80) return 'A';
  if (pct >= 70) return 'B';
  if (pct >= 60) return 'C';
  if (pct >= 50) return 'D';
  return 'F';
}

export function SchoolAdminStoreProvider({
  children,
}: {
  children: ReactNode;
}) {
  const STORAGE_KEY = 'dps_school_admin_store_v1';
  const [hydrated, setHydrated] = useState(false);

  const [students, setStudents] = useState<SchoolStudent[]>(INITIAL_STUDENTS);
  const [parents, setParents] =
    useState<SchoolParentAccount[]>(INITIAL_PARENTS);
  const [staff, setStaff] = useState<SchoolStaffMember[]>(INITIAL_STAFF);
  const [staffAttendance, setStaffAttendance] = useState<StaffAttendanceRecord[]>(
    INITIAL_STAFF_ATTENDANCE,
  );
  const [gateRecords, setGateRecords] =
    useState<GateEntryRecord[]>(INITIAL_GATE_RECORDS);
  const [attendance, setAttendance] =
    useState<AttendanceRecord[]>(INITIAL_ATTENDANCE);
  const [homework, setHomework] = useState<HomeworkItem[]>(INITIAL_HOMEWORK);
  const [homeworkSubmissions, setHomeworkSubmissions] = useState<
    HomeworkSubmission[]
  >(INITIAL_HOMEWORK_SUBMISSIONS);
  const [diaryEntries, setDiaryEntries] = useState<DiaryEntryItem[]>(
    INITIAL_DIARY_ENTRIES,
  );
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequestItem[]>(
    INITIAL_LEAVE_REQUESTS,
  );
  const [notices, setNotices] = useState<SchoolNotice[]>(INITIAL_NOTICES);
  const [chatThreads, setChatThreads] =
    useState<ChatThread[]>(INITIAL_CHAT_THREADS);
  const [fees, setFees] = useState<FeeDueRecord[]>(INITIAL_FEES);
  const [exams] = useState<ExamScheduleItem[]>(INITIAL_EXAMS);
  const [examMarks, setExamMarks] =
    useState<ExamMarkRecord[]>(INITIAL_EXAM_MARKS);
  const [classSections, setClassSections] = useState<SchoolClassSection[]>(
    INITIAL_CLASS_SECTIONS,
  );
  const [subjects, setSubjects] =
    useState<SchoolSubjectAssignment[]>(INITIAL_SUBJECTS);
  const [classes, setClasses] = useState<SchoolClass[]>(INITIAL_CLASSES);
  const [sections, setSections] = useState<SchoolSection[]>(INITIAL_SECTIONS);
  const [subjectItems, setSubjectItems] = useState<SchoolSubject[]>(
    INITIAL_SUBJECT_ITEMS,
  );
  const [lectures, setLectures] = useState<SchoolLecture[]>(INITIAL_LECTURES);
  const [sentMessages] = useState<SentMessageItem[]>(INITIAL_SENT_MESSAGES);
  const [schoolSetup, setSchoolSetup] =
    useState<SchoolSetupData>(INITIAL_SCHOOL_SETUP);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<{
          students: SchoolStudent[];
          parents: SchoolParentAccount[];
          staff: SchoolStaffMember[];
          staffAttendance: StaffAttendanceRecord[];
          gateRecords: GateEntryRecord[];
          attendance: AttendanceRecord[];
          homework: HomeworkItem[];
          homeworkSubmissions: HomeworkSubmission[];
          diaryEntries: DiaryEntryItem[];
          leaveRequests: LeaveRequestItem[];
          notices: SchoolNotice[];
          chatThreads: ChatThread[];
          fees: FeeDueRecord[];
          examMarks: ExamMarkRecord[];
          classes: SchoolClass[];
          sections: SchoolSection[];
          subjectItems: SchoolSubject[];
          lectures: SchoolLecture[];
          schoolSetup: SchoolSetupData;
        }>;
        if (Array.isArray(parsed.students)) setStudents(parsed.students);
        if (Array.isArray(parsed.parents)) setParents(parsed.parents);
        if (Array.isArray(parsed.staff)) setStaff(parsed.staff);
        if (Array.isArray(parsed.staffAttendance))
          setStaffAttendance(parsed.staffAttendance);
        if (Array.isArray(parsed.gateRecords))
          setGateRecords(parsed.gateRecords);
        if (Array.isArray(parsed.attendance)) setAttendance(parsed.attendance);
        if (Array.isArray(parsed.homework)) setHomework(parsed.homework);
        if (Array.isArray(parsed.homeworkSubmissions))
          setHomeworkSubmissions(parsed.homeworkSubmissions);
        if (Array.isArray(parsed.diaryEntries))
          setDiaryEntries(parsed.diaryEntries);
        if (Array.isArray(parsed.leaveRequests))
          setLeaveRequests(parsed.leaveRequests);
        if (Array.isArray(parsed.notices)) setNotices(parsed.notices);
        if (Array.isArray(parsed.chatThreads))
          setChatThreads(parsed.chatThreads);
        if (Array.isArray(parsed.fees)) setFees(parsed.fees);
        if (Array.isArray(parsed.examMarks)) setExamMarks(parsed.examMarks);
        if (Array.isArray(parsed.classes)) setClasses(parsed.classes);
        if (Array.isArray(parsed.sections)) setSections(parsed.sections);
        if (Array.isArray(parsed.subjectItems))
          setSubjectItems(parsed.subjectItems);
        if (Array.isArray(parsed.lectures)) setLectures(parsed.lectures);
        if (parsed.schoolSetup) setSchoolSetup(parsed.schoolSetup);
      }
    } catch {
      // Ignore corrupted localStorage and fall back to initial mock data.
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          students,
          parents,
          staff,
          staffAttendance,
          gateRecords,
          attendance,
          homework,
          homeworkSubmissions,
          diaryEntries,
          leaveRequests,
          notices,
          chatThreads,
          fees,
          examMarks,
          classes,
          sections,
          subjectItems,
          lectures,
          schoolSetup,
        }),
      );
    } catch {
      // Ignore storage quota errors in restricted environments.
    }
  }, [
    hydrated,
    students,
    parents,
    staff,
    staffAttendance,
    gateRecords,
    attendance,
    homework,
    homeworkSubmissions,
    diaryEntries,
    leaveRequests,
    notices,
    chatThreads,
    fees,
    examMarks,
    classes,
    sections,
    subjectItems,
    lectures,
    schoolSetup,
  ]);

  const addGateRecord = useCallback(
    (record: Omit<GateEntryRecord, 'id' | 'date' | 'time'>) => {
      const now = new Date();
      const created: GateEntryRecord = {
        ...record,
        id: `gate-${Date.now()}`,
        date: getSchoolTodayDate(),
        time: now.toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      };
      setGateRecords((prev) => [created, ...prev]);
    },
    [],
  );

  const recordStudentGateEntry = useCallback(
    (input: {
      studentId: string;
      direction: 'Check In' | 'Check Out';
      collectedBy?: string;
      remarks?: string;
    }): ActionResult & { created?: GateEntryRecord } => {
      const stu = students.find((s) => s.id === input.studentId);
      if (!stu) {
        return { ok: false, error: 'Student not found.' };
      }
      if (stu.status !== 'Active') {
        return {
          ok: false,
          error: `${stu.fullName} is deactivated and cannot be checked in or out.`,
        };
      }

      const today = getSchoolTodayDate();
      const todayEntries = gateRecords.filter(
        (g) =>
          g.type === 'Student' &&
          g.date === today &&
          (g.personId === stu.id || g.reference === stu.admissionNo),
      );
      const latest = todayEntries[0];

      if (input.direction === 'Check In') {
        if (latest && latest.direction === 'Check In') {
          return {
            ok: false,
            error: `${stu.fullName} is already checked in today (${latest.time}). Record a Check Out first.`,
          };
        }
      } else {
        if (!latest || latest.direction !== 'Check In') {
          return {
            ok: false,
            error: `${stu.fullName} is not currently checked in today. Cannot record Check Out.`,
          };
        }
      }

      const now = new Date();
      const time12 = now.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      });
      const time24 = `${String(now.getHours()).padStart(2, '0')}:${String(
        now.getMinutes(),
      ).padStart(2, '0')}`;
      const timestamp = formatSchoolTimestamp();
      const isLateArrival =
        input.direction === 'Check In' &&
        time24 > schoolSetup.attendanceCutoffTime;
      const collectedBy =
        input.direction === 'Check Out'
          ? input.collectedBy?.trim() || stu.guardianName
          : undefined;
      const remarks = input.remarks?.trim() || undefined;

      const created: GateEntryRecord = {
        id: `gate-${Date.now()}`,
        personId: stu.id,
        personName: stu.fullName,
        type: 'Student',
        reference: stu.admissionNo,
        purposeOrClass: `${stu.className} - ${stu.section}`,
        classId: stu.classId,
        sectionId: stu.sectionId,
        className: stu.className,
        section: stu.section,
        direction: input.direction,
        time: time12,
        time24,
        date: today,
        isLateArrival,
        collectedBy,
        remarks,
        updatedAt: timestamp,
        updatedBy: 'Gate Desk',
        auditHistory: [
          {
            id: `ga-${Date.now()}`,
            action: 'Created',
            timestamp,
            actor: 'Gate Desk',
            summary:
              input.direction === 'Check In'
                ? isLateArrival
                  ? `Checked in late (after ${schoolSetup.attendanceCutoffTime}).`
                  : 'Checked in at school gate.'
                : `Checked out (collected by ${collectedBy}).`,
          },
        ],
      };

      setGateRecords((prev) => [created, ...prev]);
      return { ok: true, created };
    },
    [gateRecords, schoolSetup.attendanceCutoffTime, students],
  );

  const recordVisitorEntry = useCallback(
    (input: {
      visitorName: string;
      phone: string;
      purpose: string;
      personToVisit: string;
      remarks?: string;
    }): ActionResult & { created?: GateEntryRecord } => {
      const name = input.visitorName.trim();
      const phone = input.phone.trim();
      const purpose = input.purpose.trim();
      const personToVisit = input.personToVisit.trim();
      if (!name || !phone || !purpose || !personToVisit) {
        return {
          ok: false,
          error:
            'Visitor name, phone, purpose, and person to visit are required.',
        };
      }

      const today = getSchoolTodayDate();
      const now = new Date();
      const time12 = now.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      });
      const time24 = `${String(now.getHours()).padStart(2, '0')}:${String(
        now.getMinutes(),
      ).padStart(2, '0')}`;
      const timestamp = formatSchoolTimestamp();
      const visitorCount =
        gateRecords.filter((g) => g.type === 'Visitor').length + 1;
      const refCode = `VIS-${today.slice(0, 4)}-${String(visitorCount).padStart(3, '0')}`;

      const created: GateEntryRecord = {
        id: `gate-${Date.now()}`,
        personName: name,
        type: 'Visitor',
        reference: refCode,
        purposeOrClass: purpose,
        direction: 'Check In',
        time: time12,
        time24,
        date: today,
        visitorPhone: phone,
        personToVisit,
        visitorStatus: 'Inside',
        remarks: input.remarks?.trim() || undefined,
        updatedAt: timestamp,
        updatedBy: 'Gate Desk',
        auditHistory: [
          {
            id: `ga-${Date.now()}`,
            action: 'Created',
            timestamp,
            actor: 'Gate Desk',
            summary: `Visitor pass ${refCode} issued for ${personToVisit}.`,
          },
        ],
      };

      setGateRecords((prev) => [created, ...prev]);
      return { ok: true, created };
    },
    [gateRecords],
  );

  const recordVisitorExit = useCallback(
    (input: { id: string; remarks?: string }): ActionResult => {
      const target = gateRecords.find(
        (g) => g.id === input.id && g.type === 'Visitor',
      );
      if (!target) {
        return { ok: false, error: 'Visitor record not found.' };
      }
      if (target.visitorStatus === 'Exited') {
        return {
          ok: false,
          error: `${target.personName} has already exited at ${target.exitTime ?? 'earlier'}.`,
        };
      }

      const now = new Date();
      const exitTime = now.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      });
      const timestamp = formatSchoolTimestamp();
      const nextRemarks = input.remarks?.trim() || target.remarks;

      setGateRecords((prev) =>
        prev.map((row) =>
          row.id === input.id
            ? {
                ...row,
                visitorStatus: 'Exited',
                exitTime,
                remarks: nextRemarks,
                updatedAt: timestamp,
                updatedBy: 'Gate Desk',
                auditHistory: [
                  ...(row.auditHistory ?? []),
                  {
                    id: `ga-${Date.now()}`,
                    action: 'Updated',
                    timestamp,
                    actor: 'Gate Desk',
                    summary: `Visitor exit recorded at ${exitTime}.`,
                  },
                ],
              }
            : row,
        ),
      );

      return { ok: true };
    },
    [gateRecords],
  );

  const correctGateRecord = useCallback(
    (input: {
      id: string;
      direction?: 'Check In' | 'Check Out';
      collectedBy?: string;
      remarks?: string;
      reason: string;
    }): ActionResult => {
      const reason = input.reason.trim();
      if (!reason) {
        return {
          ok: false,
          error: 'A correction reason is required for audit compliance.',
        };
      }
      const target = gateRecords.find((g) => g.id === input.id);
      if (!target) {
        return { ok: false, error: 'Gate record not found.' };
      }

      const timestamp = formatSchoolTimestamp();
      setGateRecords((prev) =>
        prev.map((row) =>
          row.id === input.id
            ? {
                ...row,
                direction: input.direction ?? row.direction,
                collectedBy:
                  input.collectedBy !== undefined
                    ? input.collectedBy.trim() || undefined
                    : row.collectedBy,
                remarks:
                  input.remarks !== undefined
                    ? input.remarks.trim() || undefined
                    : row.remarks,
                updatedAt: timestamp,
                updatedBy: 'Principal Office',
                auditHistory: [
                  ...(row.auditHistory ?? []),
                  {
                    id: `ga-${Date.now()}`,
                    action: 'Corrected',
                    timestamp,
                    actor: 'Principal Office',
                    summary: `Record corrected: ${reason}`,
                  },
                ],
              }
            : row,
        ),
      );
      return { ok: true };
    },
    [gateRecords],
  );

  const updateAttendanceStatus = useCallback(
    (id: string, status: AttendanceRecord['status']) => {
      const updatedAt = formatSchoolTimestamp();
      setAttendance((prev) =>
        prev.map((row) =>
          row.id === id ? { ...row, status, updatedAt } : row,
        ),
      );
    },
    [],
  );

  const markClassAttendance = useCallback(
    (input: {
      date: string;
      classId: string;
      sectionId: string;
      entries: Array<{
        studentId: string;
        status: StudentAttendanceStatus;
        remarks?: string;
      }>;
      allowOverwrite?: boolean;
      markedBy?: string;
    }): ActionResult & { createdCount?: number; updatedCount?: number } => {
      if (!isValidYmd(input.date)) {
        return { ok: false, error: 'Please select a valid attendance date.' };
      }
      const cls = classes.find((c) => c.id === input.classId);
      const sec = sections.find((s) => s.id === input.sectionId);
      if (!cls || !sec || sec.classId !== cls.id) {
        return {
          ok: false,
          error: 'Selected class and section relationship is invalid.',
        };
      }
      if (input.entries.length === 0) {
        return {
          ok: false,
          error: 'No eligible active students found in this class and section.',
        };
      }

      const seenIds = new Set<string>();
      for (const entry of input.entries) {
        if (seenIds.has(entry.studentId)) {
          return {
            ok: false,
            error: 'Duplicate student entries detected in submission.',
          };
        }
        seenIds.add(entry.studentId);

        const stu = students.find((s) => s.id === entry.studentId);
        if (!stu) {
          return { ok: false, error: 'One or more selected students do not exist.' };
        }
        if (stu.status !== 'Active') {
          return {
            ok: false,
            error: `${stu.fullName} is deactivated and cannot be marked in new attendance.`,
          };
        }
        if (stu.classId !== input.classId || stu.sectionId !== input.sectionId) {
          return {
            ok: false,
            error: `${stu.fullName} is not enrolled in ${cls.name} (${sec.name}).`,
          };
        }
        if (input.date < stu.admissionDate) {
          return {
            ok: false,
            error: `Cannot mark attendance for ${stu.fullName} before admission date (${stu.admissionDate}).`,
          };
        }
      }

      const existingForDay = attendance.filter(
        (a) =>
          a.personType === 'Student' &&
          a.date === input.date &&
          seenIds.has(a.personId),
      );

      if (existingForDay.length > 0 && !input.allowOverwrite) {
        return {
          ok: false,
          error:
            'Attendance for this class, section, and date is already saved. Confirm Edit Attendance to modify existing records.',
        };
      }

      const updatedAt = formatSchoolTimestamp();
      const updatedBy = input.markedBy?.trim() || 'Principal Office';
      let createdCount = 0;
      let updatedCount = 0;

      setAttendance((prev) => {
        const next = [...prev];
        input.entries.forEach((entry, idx) => {
          const stu = students.find((s) => s.id === entry.studentId)!;
          const existingIdx = next.findIndex(
            (a) =>
              a.personType === 'Student' &&
              a.personId === entry.studentId &&
              a.date === input.date,
          );
          const trimmedRemarks = entry.remarks?.trim() || undefined;

          const existing = existingIdx >= 0 ? next[existingIdx] : undefined;
          if (existing) {
            next[existingIdx] = {
              ...existing,
              status: entry.status,
              remarks: trimmedRemarks,
              updatedAt,
              updatedBy,
            };
            updatedCount += 1;
          } else {
            next.unshift({
              id: `att-${Date.now()}-${idx}`,
              personId: stu.id,
              personName: stu.fullName,
              personType: 'Student',
              admissionNo: stu.admissionNo,
              classId: cls.id,
              sectionId: sec.id,
              className: cls.name,
              section: sec.name,
              date: input.date,
              status: entry.status,
              remarks: trimmedRemarks,
              updatedAt,
              updatedBy,
            });
            createdCount += 1;
          }
        });
        return next;
      });

      return { ok: true, createdCount, updatedCount };
    },
    [attendance, classes, sections, students],
  );

  const updateStudentAttendanceRecord = useCallback(
    (input: {
      id: string;
      status: StudentAttendanceStatus;
      remarks?: string;
      updatedBy?: string;
    }): ActionResult => {
      const target = attendance.find(
        (a) => a.id === input.id && a.personType === 'Student',
      );
      if (!target) {
        return { ok: false, error: 'Attendance record not found.' };
      }
      const updatedAt = formatSchoolTimestamp();
      const updatedBy = input.updatedBy?.trim() || 'Principal Office';
      const trimmedRemarks = input.remarks?.trim() || undefined;
      setAttendance((prev) =>
        prev.map((row) =>
          row.id === input.id
            ? {
                ...row,
                status: input.status,
                remarks: trimmedRemarks,
                updatedAt,
                updatedBy,
              }
            : row,
        ),
      );
      return { ok: true };
    },
    [attendance],
  );

  const addHomework = useCallback(
    (item: Omit<HomeworkItem, 'id' | 'submissionsCount' | 'totalStudents'>) => {
      const created: HomeworkItem = {
        ...item,
        id: `hw-${Date.now()}`,
        submissionsCount: 0,
        totalStudents: 28,
      };
      setHomework((prev) => [created, ...prev]);
    },
    [],
  );

  const getHomeworkById = useCallback(
    (id: string) => homework.find((h) => h.id === id),
    [homework],
  );

  const createHomework = useCallback(
    (input: {
      title: string;
      description: string;
      classId: string;
      sectionId: string;
      subject: string;
      subjectId?: string;
      teacherName: string;
      teacherId?: string;
      assignedDate: string;
      dueDate: string;
      maxMarks?: number;
      attachment?: HomeworkAttachment;
    }): ActionResult & { created?: HomeworkItem } => {
      if (
        !input.title.trim() ||
        !input.description.trim() ||
        !input.subject.trim() ||
        !input.teacherName.trim()
      ) {
        return {
          ok: false,
          error: 'Title, instructions, subject, and teacher are required.',
        };
      }
      if (!isValidYmd(input.assignedDate) || !isValidYmd(input.dueDate)) {
        return { ok: false, error: 'Please select valid assignment and due dates.' };
      }
      if (input.dueDate < input.assignedDate) {
        return {
          ok: false,
          error: 'Due date cannot be earlier than the assignment date.',
        };
      }
      const cls = classes.find((c) => c.id === input.classId);
      const sec = sections.find((s) => s.id === input.sectionId);
      if (!cls || !sec || sec.classId !== cls.id) {
        return { ok: false, error: 'Selected class and section are invalid.' };
      }
      if (input.maxMarks !== undefined && (Number.isNaN(input.maxMarks) || input.maxMarks < 0)) {
        return { ok: false, error: 'Maximum marks cannot be negative.' };
      }

      const enrolled = students.filter(
        (s) =>
          s.status === 'Active' &&
          s.classId === cls.id &&
          s.sectionId === sec.id,
      );
      const newId = `hw-${Date.now()}`;
      const updatedAt = formatSchoolTimestamp();

      const created: HomeworkItem = {
        id: newId,
        title: input.title.trim(),
        description: input.description.trim(),
        classId: cls.id,
        sectionId: sec.id,
        className: cls.name,
        section: sec.name,
        subjectId: input.subjectId,
        subject: input.subject.trim(),
        teacherId: input.teacherId,
        teacherName: input.teacherName.trim(),
        assignedDate: input.assignedDate,
        dueDate: input.dueDate,
        maxMarks: input.maxMarks,
        attachment: input.attachment,
        submissionsCount: 0,
        totalStudents: enrolled.length,
        updatedAt,
      };

      const initialSubs: HomeworkSubmission[] = enrolled.map((stu, idx) => ({
        id: `subm-${Date.now()}-${idx}`,
        homeworkId: newId,
        studentId: stu.id,
        studentName: stu.fullName,
        admissionNo: stu.admissionNo,
        status: 'Pending',
        isSimulated: false,
      }));

      setHomework((prev) => [created, ...prev]);
      if (initialSubs.length > 0) {
        setHomeworkSubmissions((prev) => [...initialSubs, ...prev]);
      }
      return { ok: true, created };
    },
    [classes, sections, students],
  );

  const updateHomework = useCallback(
    (
      id: string,
      input: {
        title: string;
        description: string;
        classId: string;
        sectionId: string;
        subject: string;
        subjectId?: string;
        teacherName: string;
        teacherId?: string;
        assignedDate: string;
        dueDate: string;
        maxMarks?: number;
        attachment?: HomeworkAttachment;
      },
    ): ActionResult => {
      if (
        !input.title.trim() ||
        !input.description.trim() ||
        !input.subject.trim() ||
        !input.teacherName.trim()
      ) {
        return {
          ok: false,
          error: 'Title, instructions, subject, and teacher are required.',
        };
      }
      if (!isValidYmd(input.assignedDate) || !isValidYmd(input.dueDate)) {
        return { ok: false, error: 'Please select valid assignment and due dates.' };
      }
      if (input.dueDate < input.assignedDate) {
        return {
          ok: false,
          error: 'Due date cannot be earlier than the assignment date.',
        };
      }
      const cls = classes.find((c) => c.id === input.classId);
      const sec = sections.find((s) => s.id === input.sectionId);
      if (!cls || !sec || sec.classId !== cls.id) {
        return { ok: false, error: 'Selected class and section are invalid.' };
      }
      if (input.maxMarks !== undefined && (Number.isNaN(input.maxMarks) || input.maxMarks < 0)) {
        return { ok: false, error: 'Maximum marks cannot be negative.' };
      }

      const updatedAt = formatSchoolTimestamp();
      setHomework((prev) =>
        prev.map((hw) =>
          hw.id === id
            ? {
                ...hw,
                title: input.title.trim(),
                description: input.description.trim(),
                classId: cls.id,
                sectionId: sec.id,
                className: cls.name,
                section: sec.name,
                subjectId: input.subjectId,
                subject: input.subject.trim(),
                teacherId: input.teacherId,
                teacherName: input.teacherName.trim(),
                assignedDate: input.assignedDate,
                dueDate: input.dueDate,
                maxMarks: input.maxMarks,
                attachment: input.attachment,
                updatedAt,
              }
            : hw,
        ),
      );
      return { ok: true };
    },
    [classes, sections],
  );

  const deleteHomework = useCallback((id: string) => {
    setHomework((prev) => prev.filter((hw) => hw.id !== id));
    setHomeworkSubmissions((prev) => prev.filter((s) => s.homeworkId !== id));
  }, []);

  const updateHomeworkSubmission = useCallback(
    (input: {
      id: string;
      status: HomeworkSubmissionStatus;
      marksObtained?: number;
      teacherFeedback?: string;
    }): ActionResult => {
      const target = homeworkSubmissions.find((s) => s.id === input.id);
      if (!target) {
        return { ok: false, error: 'Submission record not found.' };
      }
      const hw = homework.find((h) => h.id === target.homeworkId);
      if (input.marksObtained !== undefined) {
        if (Number.isNaN(input.marksObtained) || input.marksObtained < 0) {
          return { ok: false, error: 'Marks cannot be negative.' };
        }
        if (hw?.maxMarks !== undefined && input.marksObtained > hw.maxMarks) {
          return {
            ok: false,
            error: `Marks cannot exceed maximum marks (${hw.maxMarks}).`,
          };
        }
      }

      const timestamp = formatSchoolTimestamp();
      const nextSubs = homeworkSubmissions.map((s) =>
        s.id === input.id
          ? {
              ...s,
              status: input.status,
              submittedAt:
                input.status !== 'Pending'
                  ? s.submittedAt ?? timestamp
                  : undefined,
              marksObtained: input.marksObtained,
              teacherFeedback: input.teacherFeedback?.trim() || undefined,
              updatedAt: timestamp,
            }
          : s,
      );
      setHomeworkSubmissions(nextSubs);

      if (hw) {
        const count = nextSubs.filter(
          (s) => s.homeworkId === hw.id && s.status !== 'Pending',
        ).length;
        setHomework((prev) =>
          prev.map((h) =>
            h.id === hw.id
              ? { ...h, submissionsCount: count, updatedAt: timestamp }
              : h,
          ),
        );
      }
      return { ok: true };
    },
    [homework, homeworkSubmissions],
  );

  const simulateStudentSubmission = useCallback(
    (input: {
      homeworkId: string;
      studentId: string;
      submissionText: string;
      attachmentName?: string;
    }): ActionResult => {
      const hw = homework.find((h) => h.id === input.homeworkId);
      const stu = students.find((s) => s.id === input.studentId);
      if (!hw || !stu) {
        return { ok: false, error: 'Homework or student not found.' };
      }
      if (!input.submissionText.trim()) {
        return { ok: false, error: 'Please enter sample submission notes.' };
      }

      const timestamp = formatSchoolTimestamp();
      const today = getSchoolTodayDate();
      const status: HomeworkSubmissionStatus =
        today > hw.dueDate ? 'Late' : 'Submitted';

      const existing = homeworkSubmissions.find(
        (s) => s.homeworkId === hw.id && s.studentId === stu.id,
      );

      let nextSubs: HomeworkSubmission[];
      if (existing) {
        nextSubs = homeworkSubmissions.map((s) =>
          s.id === existing.id
            ? {
                ...s,
                status,
                submittedAt: timestamp,
                submissionText: input.submissionText.trim(),
                attachmentName: input.attachmentName?.trim() || s.attachmentName,
                isSimulated: true,
                updatedAt: timestamp,
              }
            : s,
        );
      } else {
        const created: HomeworkSubmission = {
          id: `subm-${Date.now()}`,
          homeworkId: hw.id,
          studentId: stu.id,
          studentName: stu.fullName,
          admissionNo: stu.admissionNo,
          status,
          submittedAt: timestamp,
          submissionText: input.submissionText.trim(),
          attachmentName: input.attachmentName?.trim() || undefined,
          isSimulated: true,
          updatedAt: timestamp,
        };
        nextSubs = [created, ...homeworkSubmissions];
      }

      setHomeworkSubmissions(nextSubs);
      const count = nextSubs.filter(
        (s) => s.homeworkId === hw.id && s.status !== 'Pending',
      ).length;
      setHomework((prev) =>
        prev.map((h) =>
          h.id === hw.id
            ? {
                ...h,
                submissionsCount: count,
                totalStudents: Math.max(h.totalStudents, nextSubs.filter((s) => s.homeworkId === hw.id).length),
                updatedAt: timestamp,
              }
            : h,
        ),
      );
      return { ok: true };
    },
    [homework, homeworkSubmissions, students],
  );

  const createDiaryEntry = useCallback(
    (input: {
      date: string;
      classId: string;
      sectionId: string;
      subject: string;
      subjectId?: string;
      teacherName: string;
      teacherId?: string;
      topicCovered: string;
      homeworkInstructions: string;
    }): ActionResult & { created?: DiaryEntryItem } => {
      if (!isValidYmd(input.date)) {
        return { ok: false, error: 'Please select a valid diary date.' };
      }
      if (
        !input.subject.trim() ||
        !input.teacherName.trim() ||
        !input.topicCovered.trim() ||
        !input.homeworkInstructions.trim()
      ) {
        return {
          ok: false,
          error:
            'Subject, teacher, lesson topic, and homework instructions are required.',
        };
      }
      const cls = classes.find((c) => c.id === input.classId);
      const sec = sections.find((s) => s.id === input.sectionId);
      if (!cls || !sec || sec.classId !== cls.id) {
        return { ok: false, error: 'Selected class and section are invalid.' };
      }

      const created: DiaryEntryItem = {
        id: `dry-${Date.now()}`,
        date: input.date,
        classId: cls.id,
        sectionId: sec.id,
        className: cls.name,
        section: sec.name,
        subjectId: input.subjectId,
        subject: input.subject.trim(),
        teacherId: input.teacherId,
        teacherName: input.teacherName.trim(),
        topicCovered: input.topicCovered.trim(),
        homeworkInstructions: input.homeworkInstructions.trim(),
        updatedAt: formatSchoolTimestamp(),
      };
      setDiaryEntries((prev) => [created, ...prev]);
      return { ok: true, created };
    },
    [classes, sections],
  );

  const updateDiaryEntry = useCallback(
    (
      id: string,
      input: {
        date: string;
        classId: string;
        sectionId: string;
        subject: string;
        subjectId?: string;
        teacherName: string;
        teacherId?: string;
        topicCovered: string;
        homeworkInstructions: string;
      },
    ): ActionResult => {
      if (!isValidYmd(input.date)) {
        return { ok: false, error: 'Please select a valid diary date.' };
      }
      if (
        !input.subject.trim() ||
        !input.teacherName.trim() ||
        !input.topicCovered.trim() ||
        !input.homeworkInstructions.trim()
      ) {
        return {
          ok: false,
          error:
            'Subject, teacher, lesson topic, and homework instructions are required.',
        };
      }
      const cls = classes.find((c) => c.id === input.classId);
      const sec = sections.find((s) => s.id === input.sectionId);
      if (!cls || !sec || sec.classId !== cls.id) {
        return { ok: false, error: 'Selected class and section are invalid.' };
      }

      const updatedAt = formatSchoolTimestamp();
      setDiaryEntries((prev) =>
        prev.map((d) =>
          d.id === id
            ? {
                ...d,
                date: input.date,
                classId: cls.id,
                sectionId: sec.id,
                className: cls.name,
                section: sec.name,
                subjectId: input.subjectId,
                subject: input.subject.trim(),
                teacherId: input.teacherId,
                teacherName: input.teacherName.trim(),
                topicCovered: input.topicCovered.trim(),
                homeworkInstructions: input.homeworkInstructions.trim(),
                updatedAt,
              }
            : d,
        ),
      );
      return { ok: true };
    },
    [classes, sections],
  );

  const deleteDiaryEntry = useCallback((id: string) => {
    setDiaryEntries((prev) => prev.filter((d) => d.id !== id));
  }, []);

  const updateLeaveStatus = useCallback(
    (id: string, status: 'Approved' | 'Rejected') => {
      setLeaveRequests((prev) =>
        prev.map((req) => (req.id === id ? { ...req, status } : req)),
      );
    },
    [],
  );

  const addNotice = useCallback(
    (notice: Omit<SchoolNotice, 'id' | 'publishedAt'>) => {
      const created: SchoolNotice = {
        ...notice,
        id: `not-${Date.now()}`,
        publishedAt: new Date().toISOString().slice(0, 10),
      };
      setNotices((prev) => [created, ...prev]);
    },
    [],
  );

  const toggleNoticeStatus = useCallback((id: string) => {
    setNotices((prev) =>
      prev.map((n) =>
        n.id === id
          ? { ...n, status: n.status === 'Published' ? 'Draft' : 'Published' }
          : n,
      ),
    );
  }, []);

  const sendChatMessage = useCallback((threadId: string, text: string) => {
    const time = new Date().toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
    setChatThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              lastMessageTime: time,
              messages: [
                ...t.messages,
                { id: `msg-${Date.now()}`, sender: 'Principal', text, time },
              ],
            }
          : t,
      ),
    );
  }, []);

  const markThreadRead = useCallback((threadId: string) => {
    setChatThreads((prev) =>
      prev.map((t) => (t.id === threadId ? { ...t, unread: 0 } : t)),
    );
  }, []);

  const toggleParentAppStatus = useCallback((id: string) => {
    setParents((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              appStatus:
                p.appStatus === 'Active' ? 'Pending Activation' : 'Active',
            }
          : p,
      ),
    );
  }, []);

  const recordFeePayment = useCallback((id: string, amountUnits: number) => {
    setFees((prev) =>
      prev.map((f) => {
        if (f.id !== id) return f;
        const nextPaid = Math.min(f.amountUnits, f.paidUnits + amountUnits);
        const nextStatus =
          nextPaid >= f.amountUnits
            ? 'Paid'
            : nextPaid > 0
              ? 'Partial'
              : 'Pending';
        return { ...f, paidUnits: nextPaid, status: nextStatus };
      }),
    );
  }, []);

  const updateExamMark = useCallback((id: string, obtainedMarks: number) => {
    setExamMarks((prev) =>
      prev.map((m) =>
        m.id === id
          ? {
              ...m,
              obtainedMarks,
              grade: computeGrade(obtainedMarks, m.totalMarks),
            }
          : m,
      ),
    );
  }, []);

  const addClassSection = useCallback(
    (item: Omit<SchoolClassSection, 'id'>) => {
      setClassSections((prev) => [
        { ...item, id: `cs-${Date.now()}` },
        ...prev,
      ]);
    },
    [],
  );

  const addSubjectAssignment = useCallback(
    (item: Omit<SchoolSubjectAssignment, 'id'>) => {
      setSubjects((prev) => [{ ...item, id: `sub-${Date.now()}` }, ...prev]);
    },
    [],
  );

  const updateSchoolSetup = useCallback((setup: SchoolSetupData) => {
    setSchoolSetup(setup);
  }, []);

  const getStaffById = useCallback(
    (id: string) => staff.find((s) => s.id === id),
    [staff],
  );

  const isEmployeeCodeTaken = useCallback(
    (code: string, excludeId?: string) => {
      const norm = code.trim().toLowerCase();
      return staff.some(
        (s) => s.id !== excludeId && s.employeeCode.trim().toLowerCase() === norm,
      );
    },
    [staff],
  );

  const formatAssignmentsSummary = useCallback(
    (
      category: SchoolStaffMember['employmentCategory'],
      designation: string,
      subjectIds: string[],
      classIds: string[],
    ) => {
      if (category === 'Non-teaching') {
        return {
          subjectFocus: designation || 'Administration',
          assignedClasses: 'Non-teaching',
        };
      }
      const subNames = subjectIds
        .map((id) => subjectItems.find((s) => s.id === id)?.name)
        .filter(Boolean);
      const clsNames = classIds
        .map((id) => classes.find((c) => c.id === id)?.name)
        .filter(Boolean);
      return {
        subjectFocus: subNames.length > 0 ? subNames.join(', ') : 'General',
        assignedClasses:
          clsNames.length > 0 ? clsNames.join(', ') : 'Unassigned',
      };
    },
    [subjectItems, classes],
  );

  const addStaffMember = useCallback(
    (
      input: Omit<
        SchoolStaffMember,
        'id' | 'subjectFocus' | 'assignedClasses' | 'todayAttendance'
      >,
    ): ActionResult & { created?: SchoolStaffMember } => {
      if (isEmployeeCodeTaken(input.employeeCode)) {
        return { ok: false, error: 'Employee ID must be unique.' };
      }
      const isTeaching = input.employmentCategory === 'Teaching';
      const subIds = isTeaching ? input.assignedSubjectIds : [];
      const clsIds = isTeaching ? input.assignedClassIds : [];
      const secIds = isTeaching
        ? input.assignedSectionIds.filter((secId) => {
            const sec = sections.find((s) => s.id === secId);
            return sec ? clsIds.includes(sec.classId) : false;
          })
        : [];
      const summary = formatAssignmentsSummary(
        input.employmentCategory,
        input.designation,
        subIds,
        clsIds,
      );

      const created: SchoolStaffMember = {
        ...input,
        id: `stf-${Date.now()}`,
        employeeCode: input.employeeCode.trim().toUpperCase(),
        fullName: input.fullName.trim(),
        assignedSubjectIds: subIds,
        assignedClassIds: clsIds,
        assignedSectionIds: secIds,
        subjectFocus: summary.subjectFocus,
        assignedClasses: summary.assignedClasses,
        todayAttendance: input.status === 'On Leave' ? 'On Leave' : 'Present',
      };
      setStaff((prev) => [created, ...prev]);
      return { ok: true, created };
    },
    [isEmployeeCodeTaken, sections, formatAssignmentsSummary],
  );

  const updateStaffMember = useCallback(
    (
      id: string,
      input: Omit<
        SchoolStaffMember,
        'id' | 'subjectFocus' | 'assignedClasses' | 'todayAttendance'
      >,
    ): ActionResult => {
      if (isEmployeeCodeTaken(input.employeeCode, id)) {
        return { ok: false, error: 'Employee ID must be unique.' };
      }
      const existing = staff.find((s) => s.id === id);
      if (!existing) return { ok: false, error: 'Employee not found.' };

      const isTeaching = input.employmentCategory === 'Teaching';
      const subIds = isTeaching ? input.assignedSubjectIds : [];
      const clsIds = isTeaching ? input.assignedClassIds : [];
      const secIds = isTeaching
        ? input.assignedSectionIds.filter((secId) => {
            const sec = sections.find((s) => s.id === secId);
            return sec ? clsIds.includes(sec.classId) : false;
          })
        : [];
      const summary = formatAssignmentsSummary(
        input.employmentCategory,
        input.designation,
        subIds,
        clsIds,
      );

      setStaff((prev) =>
        prev.map((s) =>
          s.id === id
            ? {
                ...s,
                ...input,
                id,
                employeeCode: input.employeeCode.trim().toUpperCase(),
                fullName: input.fullName.trim(),
                assignedSubjectIds: subIds,
                assignedClassIds: clsIds,
                assignedSectionIds: secIds,
                subjectFocus: summary.subjectFocus,
                assignedClasses: summary.assignedClasses,
              }
            : s,
        ),
      );
      return { ok: true };
    },
    [staff, isEmployeeCodeTaken, sections, formatAssignmentsSummary],
  );

  const updateStaffTeachingAssignments = useCallback(
    (
      id: string,
      assignedSubjectIds: string[],
      assignedClassIds: string[],
      assignedSectionIds: string[],
    ): ActionResult => {
      const target = staff.find((s) => s.id === id);
      if (!target) return { ok: false, error: 'Employee not found.' };
      if (target.employmentCategory !== 'Teaching') {
        return {
          ok: false,
          error: 'Non-teaching staff cannot receive teaching assignments.',
        };
      }
      const validSecIds = assignedSectionIds.filter((secId) => {
        const sec = sections.find((s) => s.id === secId);
        return sec ? assignedClassIds.includes(sec.classId) : false;
      });
      const summary = formatAssignmentsSummary(
        'Teaching',
        target.designation,
        assignedSubjectIds,
        assignedClassIds,
      );
      setStaff((prev) =>
        prev.map((s) =>
          s.id === id
            ? {
                ...s,
                assignedSubjectIds,
                assignedClassIds,
                assignedSectionIds: validSecIds,
                subjectFocus: summary.subjectFocus,
                assignedClasses: summary.assignedClasses,
              }
            : s,
        ),
      );
      return { ok: true };
    },
    [staff, sections, formatAssignmentsSummary],
  );

  const toggleStaffStatus = useCallback((id: string) => {
    setStaff((prev) =>
      prev.map((s) =>
        s.id === id
          ? {
              ...s,
              status: s.status === 'Active' ? 'Inactive' : 'Active',
            }
          : s,
      ),
    );
  }, []);

  const markStaffAttendance = useCallback(
    (
      staffId: string,
      date: string,
      status: StaffAttendanceStatus,
      notes?: string,
    ) => {
      setStaffAttendance((prev) => {
        const exists = prev.find(
          (r) => r.staffId === staffId && r.date === date,
        );
        if (exists) {
          return prev.map((r) =>
            r.id === exists.id ? { ...r, status, notes } : r,
          );
        }
        return [
          { id: `satt-${Date.now()}`, staffId, date, status, notes },
          ...prev,
        ];
      });
      if (date === '2026-12-25') {
        setStaff((prev) =>
          prev.map((s) =>
            s.id === staffId
              ? {
                  ...s,
                  todayAttendance:
                    status === 'Leave'
                      ? 'On Leave'
                      : status === 'Absent'
                        ? 'Absent'
                        : 'Present',
                }
              : s,
          ),
        );
      }
    },
    [],
  );

  const getStudentById = useCallback(
    (id: string) => students.find((s) => s.id === id),
    [students],
  );

  const isAdmissionNoTaken = useCallback(
    (admissionNo: string, excludeId?: string) => {
      const norm = admissionNo.trim().toLowerCase();
      return students.some(
        (s) => s.id !== excludeId && s.admissionNo.trim().toLowerCase() === norm,
      );
    },
    [students],
  );

  const addStudent = useCallback(
    (
      input: Omit<SchoolStudent, 'id' | 'className' | 'section'>,
    ): ActionResult & { created?: SchoolStudent } => {
      if (isAdmissionNoTaken(input.admissionNo)) {
        return { ok: false, error: 'Admission number must be unique.' };
      }
      const cls = classes.find((c) => c.id === input.classId);
      const sec = sections.find(
        (s) => s.id === input.sectionId && s.classId === input.classId,
      );
      if (!cls || !sec) {
        return {
          ok: false,
          error: 'Selected section does not belong to the selected class.',
        };
      }
      const created: SchoolStudent = {
        ...input,
        id: `stu-${Date.now()}`,
        admissionNo: input.admissionNo.trim().toUpperCase(),
        fullName: input.fullName.trim(),
        className: cls.name,
        section: sec.name,
      };
      setStudents((prev) => [created, ...prev]);
      setSections((prev) =>
        prev.map((s) =>
          s.id === sec.id ? { ...s, studentCount: s.studentCount + 1 } : s,
        ),
      );
      return { ok: true, created };
    },
    [classes, sections, isAdmissionNoTaken],
  );

  const updateStudent = useCallback(
    (
      id: string,
      input: Omit<SchoolStudent, 'id' | 'className' | 'section'>,
    ): ActionResult => {
      if (isAdmissionNoTaken(input.admissionNo, id)) {
        return { ok: false, error: 'Admission number must be unique.' };
      }
      const existing = students.find((s) => s.id === id);
      if (!existing) return { ok: false, error: 'Student not found.' };
      const cls = classes.find((c) => c.id === input.classId);
      const sec = sections.find(
        (s) => s.id === input.sectionId && s.classId === input.classId,
      );
      if (!cls || !sec) {
        return {
          ok: false,
          error: 'Selected section does not belong to the selected class.',
        };
      }
      setStudents((prev) =>
        prev.map((s) =>
          s.id === id
            ? {
                ...input,
                id,
                admissionNo: input.admissionNo.trim().toUpperCase(),
                fullName: input.fullName.trim(),
                className: cls.name,
                section: sec.name,
              }
            : s,
        ),
      );
      if (existing.sectionId !== sec.id) {
        setSections((prev) =>
          prev.map((s) => {
            if (s.id === existing.sectionId) {
              return { ...s, studentCount: Math.max(0, s.studentCount - 1) };
            }
            if (s.id === sec.id) {
              return { ...s, studentCount: s.studentCount + 1 };
            }
            return s;
          }),
        );
      }
      return { ok: true };
    },
    [students, classes, sections, isAdmissionNoTaken],
  );

  const changeStudentClassSection = useCallback(
    (id: string, classId: string, sectionId: string): ActionResult => {
      const existing = students.find((s) => s.id === id);
      if (!existing) return { ok: false, error: 'Student not found.' };
      const cls = classes.find((c) => c.id === classId);
      const sec = sections.find(
        (s) => s.id === sectionId && s.classId === classId,
      );
      if (!cls || !sec) {
        return {
          ok: false,
          error: 'Selected section does not belong to the selected class.',
        };
      }
      setStudents((prev) =>
        prev.map((s) =>
          s.id === id
            ? { ...s, classId, sectionId, className: cls.name, section: sec.name }
            : s,
        ),
      );
      if (existing.sectionId !== sec.id) {
        setSections((prev) =>
          prev.map((s) => {
            if (s.id === existing.sectionId) {
              return { ...s, studentCount: Math.max(0, s.studentCount - 1) };
            }
            if (s.id === sec.id) {
              return { ...s, studentCount: s.studentCount + 1 };
            }
            return s;
          }),
        );
      }
      return { ok: true };
    },
    [students, classes, sections],
  );

  const toggleStudentStatus = useCallback((id: string) => {
    setStudents((prev) =>
      prev.map((s) =>
        s.id === id
          ? { ...s, status: s.status === 'Active' ? 'Inactive' : 'Active' }
          : s,
      ),
    );
  }, []);

  const getClassById = useCallback(
    (id: string) => classes.find((c) => c.id === id),
    [classes],
  );

  const addClass = useCallback(
    (
      input: Omit<SchoolClass, 'id' | 'createdAt'>,
    ): ActionResult & { created?: SchoolClass } => {
      const nameNorm = input.name.trim().toLowerCase();
      const codeNorm = input.code.trim().toLowerCase();
      if (classes.some((c) => c.name.trim().toLowerCase() === nameNorm)) {
        return { ok: false, error: 'A class with this name already exists.' };
      }
      if (classes.some((c) => c.code.trim().toLowerCase() === codeNorm)) {
        return { ok: false, error: 'A class with this code already exists.' };
      }
      const created: SchoolClass = {
        ...input,
        id: `cls-${Date.now()}`,
        name: input.name.trim(),
        code: input.code.trim().toUpperCase(),
        description: input.description.trim(),
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setClasses((prev) => [created, ...prev]);
      return { ok: true, created };
    },
    [classes],
  );

  const updateClass = useCallback(
    (id: string, input: Omit<SchoolClass, 'id' | 'createdAt'>): ActionResult => {
      const nameNorm = input.name.trim().toLowerCase();
      const codeNorm = input.code.trim().toLowerCase();
      if (
        classes.some(
          (c) => c.id !== id && c.name.trim().toLowerCase() === nameNorm,
        )
      ) {
        return { ok: false, error: 'A class with this name already exists.' };
      }
      if (
        classes.some(
          (c) => c.id !== id && c.code.trim().toLowerCase() === codeNorm,
        )
      ) {
        return { ok: false, error: 'A class with this code already exists.' };
      }
      setClasses((prev) =>
        prev.map((c) =>
          c.id === id
            ? {
                ...c,
                name: input.name.trim(),
                code: input.code.trim().toUpperCase(),
                description: input.description.trim(),
                classTeacherId: input.classTeacherId,
                status: input.status,
              }
            : c,
        ),
      );
      return { ok: true };
    },
    [classes],
  );

  const toggleClassStatus = useCallback((id: string) => {
    setClasses((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              status: (c.status === 'Active'
                ? 'Inactive'
                : 'Active') as AcademicEntityStatus,
            }
          : c,
      ),
    );
  }, []);

  const deleteClass = useCallback(
    (id: string): ActionResult => {
      const target = classes.find((c) => c.id === id);
      if (!target) return { ok: false, error: 'Class not found.' };

      const linkedSections = sections.filter((s) => s.classId === id).length;
      const linkedStudents = students.filter(
        (s) => s.className.toLowerCase() === target.name.toLowerCase(),
      ).length;
      const linkedAttendance = attendance.filter(
        (a) => a.className.toLowerCase() === target.name.toLowerCase(),
      ).length;
      const linkedExams = exams.filter(
        (e) => e.className.toLowerCase() === target.name.toLowerCase(),
      ).length;
      const linkedHomework = homework.filter(
        (h) => h.className.toLowerCase() === target.name.toLowerCase(),
      ).length;
      const linkedLectures = lectures.filter((l) => l.classId === id).length;

      const blockers: string[] = [];
      if (linkedSections > 0) blockers.push(`${linkedSections} section(s)`);
      if (linkedStudents > 0) blockers.push(`${linkedStudents} student(s)`);
      if (linkedAttendance > 0)
        blockers.push(`${linkedAttendance} attendance record(s)`);
      if (linkedExams > 0) blockers.push(`${linkedExams} exam(s)`);
      if (linkedHomework > 0) blockers.push(`${linkedHomework} homework item(s)`);
      if (linkedLectures > 0) blockers.push(`${linkedLectures} lecture(s)`);

      if (blockers.length > 0) {
        return {
          ok: false,
          error: `Cannot delete ${target.name} because it has linked records: ${blockers.join(', ')}. Deactivate it instead to preserve history.`,
        };
      }

      setClasses((prev) => prev.filter((c) => c.id !== id));
      setSubjectItems((prev) =>
        prev.map((sub) => ({
          ...sub,
          assignedClassIds: sub.assignedClassIds.filter((cid) => cid !== id),
        })),
      );
      return { ok: true };
    },
    [classes, sections, students, attendance, exams, homework, lectures],
  );

  const addSection = useCallback(
    (input: Omit<SchoolSection, 'id'>): ActionResult => {
      const nameNorm = input.name.trim().toLowerCase();
      if (
        sections.some(
          (s) =>
            s.classId === input.classId &&
            s.name.trim().toLowerCase() === nameNorm,
        )
      ) {
        return {
          ok: false,
          error: 'Section name must be unique within this class.',
        };
      }
      setSections((prev) => [
        {
          ...input,
          id: `sec-${Date.now()}`,
          name: input.name.trim(),
          room: input.room.trim(),
        },
        ...prev,
      ]);
      return { ok: true };
    },
    [sections],
  );

  const updateSection = useCallback(
    (id: string, input: Omit<SchoolSection, 'id'>): ActionResult => {
      const nameNorm = input.name.trim().toLowerCase();
      if (
        sections.some(
          (s) =>
            s.id !== id &&
            s.classId === input.classId &&
            s.name.trim().toLowerCase() === nameNorm,
        )
      ) {
        return {
          ok: false,
          error: 'Section name must be unique within this class.',
        };
      }
      setSections((prev) =>
        prev.map((s) =>
          s.id === id
            ? {
                ...s,
                name: input.name.trim(),
                classTeacherId: input.classTeacherId,
                room: input.room.trim(),
                studentCount: input.studentCount,
              }
            : s,
        ),
      );
      return { ok: true };
    },
    [sections],
  );

  const deleteSection = useCallback(
    (id: string): ActionResult => {
      const sec = sections.find((s) => s.id === id);
      if (!sec) return { ok: false, error: 'Section not found.' };
      const cls = classes.find((c) => c.id === sec.classId);
      const linkedStudents = cls
        ? students.filter(
            (st) =>
              st.className.toLowerCase() === cls.name.toLowerCase() &&
              st.section.toLowerCase() === sec.name.toLowerCase(),
          ).length
        : 0;
      const linkedLectures = lectures.filter((l) => l.sectionId === id).length;

      if (linkedStudents > 0 || linkedLectures > 0) {
        return {
          ok: false,
          error: `Cannot delete ${sec.name}: linked to ${linkedStudents} student(s) and ${linkedLectures} lecture(s).`,
        };
      }
      setSections((prev) => prev.filter((s) => s.id !== id));
      return { ok: true };
    },
    [sections, classes, students, lectures],
  );

  const addSubject = useCallback(
    (input: Omit<SchoolSubject, 'id'>): ActionResult => {
      const codeNorm = input.code.trim().toLowerCase();
      if (subjectItems.some((s) => s.code.trim().toLowerCase() === codeNorm)) {
        return { ok: false, error: 'Subject code must be unique.' };
      }
      setSubjectItems((prev) => [
        {
          ...input,
          id: `subj-${Date.now()}`,
          name: input.name.trim(),
          code: input.code.trim().toUpperCase(),
          description: input.description.trim(),
        },
        ...prev,
      ]);
      return { ok: true };
    },
    [subjectItems],
  );

  const updateSubject = useCallback(
    (id: string, input: Omit<SchoolSubject, 'id'>): ActionResult => {
      const codeNorm = input.code.trim().toLowerCase();
      if (
        subjectItems.some(
          (s) => s.id !== id && s.code.trim().toLowerCase() === codeNorm,
        )
      ) {
        return { ok: false, error: 'Subject code must be unique.' };
      }
      setSubjectItems((prev) =>
        prev.map((s) =>
          s.id === id
            ? {
                ...s,
                name: input.name.trim(),
                code: input.code.trim().toUpperCase(),
                description: input.description.trim(),
                assignedClassIds: input.assignedClassIds,
                teacherId: input.teacherId,
                status: input.status,
              }
            : s,
        ),
      );
      return { ok: true };
    },
    [subjectItems],
  );

  const toggleSubjectClassAssignment = useCallback(
    (subjectId: string, classId: string) => {
      setSubjectItems((prev) =>
        prev.map((s) => {
          if (s.id !== subjectId) return s;
          const exists = s.assignedClassIds.includes(classId);
          return {
            ...s,
            assignedClassIds: exists
              ? s.assignedClassIds.filter((id) => id !== classId)
              : [...s.assignedClassIds, classId],
          };
        }),
      );
    },
    [],
  );

  const deleteSubject = useCallback(
    (id: string): ActionResult => {
      const sub = subjectItems.find((s) => s.id === id);
      if (!sub) return { ok: false, error: 'Subject not found.' };
      const linkedLectures = lectures.filter((l) => l.subjectId === id).length;
      if (linkedLectures > 0) {
        return {
          ok: false,
          error: `Cannot delete ${sub.name}: it is scheduled in ${linkedLectures} timetable lecture(s). Remove those lectures first.`,
        };
      }
      setSubjectItems((prev) => prev.filter((s) => s.id !== id));
      return { ok: true };
    },
    [subjectItems, lectures],
  );

  const validateLecture = useCallback(
    (input: Omit<SchoolLecture, 'id'>, excludeId?: string): ActionResult => {
      if (input.endTime <= input.startTime) {
        return {
          ok: false,
          error: 'End time must be strictly after start time.',
        };
      }
      const overlaps = (aStart: string, aEnd: string, bStart: string, bEnd: string) =>
        aStart < bEnd && bStart < aEnd;

      const teacherConflict = lectures.find(
        (l) =>
          l.id !== excludeId &&
          l.day === input.day &&
          l.teacherId === input.teacherId &&
          overlaps(l.startTime, l.endTime, input.startTime, input.endTime),
      );
      if (teacherConflict) {
        return {
          ok: false,
          error: `Teacher already has a lecture on ${input.day} from ${teacherConflict.startTime} to ${teacherConflict.endTime}.`,
        };
      }

      const sectionConflict = lectures.find(
        (l) =>
          l.id !== excludeId &&
          l.day === input.day &&
          l.classId === input.classId &&
          l.sectionId === input.sectionId &&
          overlaps(l.startTime, l.endTime, input.startTime, input.endTime),
      );
      if (sectionConflict) {
        return {
          ok: false,
          error: `This class section already has a lecture on ${input.day} from ${sectionConflict.startTime} to ${sectionConflict.endTime}.`,
        };
      }

      return { ok: true };
    },
    [lectures],
  );

  const addLecture = useCallback(
    (input: Omit<SchoolLecture, 'id'>): ActionResult => {
      const check = validateLecture(input);
      if (!check.ok) return check;
      setLectures((prev) => [
        ...prev,
        { ...input, id: `lec-${Date.now()}`, room: input.room.trim() },
      ]);
      return { ok: true };
    },
    [validateLecture],
  );

  const updateLecture = useCallback(
    (id: string, input: Omit<SchoolLecture, 'id'>): ActionResult => {
      const check = validateLecture(input, id);
      if (!check.ok) return check;
      setLectures((prev) =>
        prev.map((l) =>
          l.id === id ? { ...input, id, room: input.room.trim() } : l,
        ),
      );
      return { ok: true };
    },
    [validateLecture],
  );

  const deleteLecture = useCallback((id: string) => {
    setLectures((prev) => prev.filter((l) => l.id !== id));
  }, []);

  const value = useMemo<SchoolAdminStoreValue>(
    () => ({
      students,
      parents,
      staff,
      staffAttendance,
      getStaffById,
      isEmployeeCodeTaken,
      addStaffMember,
      updateStaffMember,
      updateStaffTeachingAssignments,
      toggleStaffStatus,
      markStaffAttendance,
      gateRecords,
      attendance,
      homework,
      homeworkSubmissions,
      diaryEntries,
      leaveRequests,
      notices,
      chatThreads,
      fees,
      exams,
      examMarks,
      classSections,
      subjects,
      classes,
      sections,
      subjectItems,
      lectures,
      sentMessages,
      schoolSetup,
      getStudentById,
      isAdmissionNoTaken,
      addStudent,
      updateStudent,
      changeStudentClassSection,
      toggleStudentStatus,
      getClassById,
      addClass,
      updateClass,
      toggleClassStatus,
      deleteClass,
      addSection,
      updateSection,
      deleteSection,
      addSubject,
      updateSubject,
      toggleSubjectClassAssignment,
      deleteSubject,
      addLecture,
      updateLecture,
      deleteLecture,
      addGateRecord,
      recordStudentGateEntry,
      recordVisitorEntry,
      recordVisitorExit,
      correctGateRecord,
      updateAttendanceStatus,
      markClassAttendance,
      updateStudentAttendanceRecord,
      addHomework,
      getHomeworkById,
      createHomework,
      updateHomework,
      deleteHomework,
      updateHomeworkSubmission,
      simulateStudentSubmission,
      createDiaryEntry,
      updateDiaryEntry,
      deleteDiaryEntry,
      updateLeaveStatus,
      addNotice,
      toggleNoticeStatus,
      sendChatMessage,
      markThreadRead,
      toggleParentAppStatus,
      recordFeePayment,
      updateExamMark,
      addClassSection,
      addSubjectAssignment,
      updateSchoolSetup,
    }),
    [
      students,
      parents,
      staff,
      staffAttendance,
      getStaffById,
      isEmployeeCodeTaken,
      addStaffMember,
      updateStaffMember,
      updateStaffTeachingAssignments,
      toggleStaffStatus,
      markStaffAttendance,
      gateRecords,
      attendance,
      homework,
      homeworkSubmissions,
      diaryEntries,
      leaveRequests,
      notices,
      chatThreads,
      fees,
      exams,
      examMarks,
      classSections,
      subjects,
      classes,
      sections,
      subjectItems,
      lectures,
      sentMessages,
      schoolSetup,
      getStudentById,
      isAdmissionNoTaken,
      addStudent,
      updateStudent,
      changeStudentClassSection,
      toggleStudentStatus,
      getClassById,
      addClass,
      updateClass,
      toggleClassStatus,
      deleteClass,
      addSection,
      updateSection,
      deleteSection,
      addSubject,
      updateSubject,
      toggleSubjectClassAssignment,
      deleteSubject,
      addLecture,
      updateLecture,
      deleteLecture,
      addGateRecord,
      recordStudentGateEntry,
      recordVisitorEntry,
      recordVisitorExit,
      correctGateRecord,
      updateAttendanceStatus,
      markClassAttendance,
      updateStudentAttendanceRecord,
      addHomework,
      getHomeworkById,
      createHomework,
      updateHomework,
      deleteHomework,
      updateHomeworkSubmission,
      simulateStudentSubmission,
      createDiaryEntry,
      updateDiaryEntry,
      deleteDiaryEntry,
      updateLeaveStatus,
      addNotice,
      toggleNoticeStatus,
      sendChatMessage,
      markThreadRead,
      toggleParentAppStatus,
      recordFeePayment,
      updateExamMark,
      addClassSection,
      addSubjectAssignment,
      updateSchoolSetup,
    ],
  );

  return (
    <SchoolAdminStoreContext.Provider value={value}>
      {children}
    </SchoolAdminStoreContext.Provider>
  );
}

export function useSchoolAdminStore(): SchoolAdminStoreValue {
  const ctx = useContext(SchoolAdminStoreContext);
  if (!ctx) {
    throw new Error(
      'useSchoolAdminStore must be used within SchoolAdminStoreProvider',
    );
  }
  return ctx;
}
