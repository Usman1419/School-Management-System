export type StudentGender = 'Male' | 'Female' | 'Other';

export interface SchoolStudent {
  id: string;
  admissionNo: string;
  fullName: string;
  photoUrl?: string;
  dateOfBirth: string;
  gender: StudentGender;
  bloodGroup?: string;
  studentPhone?: string;
  address: string;
  previousSchool?: string;
  fatherName: string;
  motherName?: string;
  guardianName: string;
  relationship: string;
  primaryPhone: string;
  secondaryPhone?: string;
  guardianEmail?: string;
  guardianAddress: string;
  classId: string;
  sectionId: string;
  className: string;
  section: string;
  rollNo: string;
  academicYear: string;
  admissionDate: string;
  status: 'Active' | 'Inactive';
  emergencyContact: string;
  medicalNotes?: string;
  admissionNotes?: string;
}

export interface SchoolParentAccount {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  linkedStudents: string[];
  appStatus: 'Active' | 'Pending Activation';
  lastLogin: string;
}

export type EmploymentCategory = 'Teaching' | 'Non-teaching';
export type EmploymentType = 'Full-time' | 'Part-time' | 'Contract';
export type StaffStatus = 'Active' | 'Inactive' | 'On Leave';
export type StaffAttendanceStatus = 'Present' | 'Absent' | 'Late' | 'Leave';

export interface StaffAttendanceRecord {
  id: string;
  staffId: string;
  date: string;
  status: StaffAttendanceStatus;
  notes?: string;
}

export interface SchoolStaffMember {
  id: string;
  employeeCode: string;
  fullName: string;
  photoUrl?: string;
  dateOfBirth: string;
  gender: 'Male' | 'Female' | 'Other';
  email: string;
  address: string;
  emergencyContact: string;
  role: 'Teacher' | 'Senior Teacher' | 'Coordinator' | 'Accountant' | 'Clerk';
  designation: string;
  employmentCategory: EmploymentCategory;
  employmentType: EmploymentType;
  joiningDate: string;
  basicSalaryUnits?: number;
  qualifications: string;
  experienceYears: number;
  assignedSubjectIds: string[];
  assignedClassIds: string[];
  assignedSectionIds: string[];
  subjectFocus: string;
  assignedClasses: string;
  phone: string;
  todayAttendance: 'Present' | 'Absent' | 'On Leave';
  status: StaffStatus;
}

export interface GateEntryAuditItem {
  id: string;
  action: 'Created' | 'Updated' | 'Corrected';
  timestamp: string;
  actor: string;
  summary: string;
}

export interface GateEntryRecord {
  id: string;
  personId?: string;
  personName: string;
  type: 'Student' | 'Visitor';
  reference: string;
  purposeOrClass: string;
  classId?: string;
  sectionId?: string;
  className?: string;
  section?: string;
  direction: 'Check In' | 'Check Out';
  time: string;
  time24?: string;
  date: string;
  isLateArrival?: boolean;
  collectedBy?: string;
  visitorPhone?: string;
  personToVisit?: string;
  exitTime?: string;
  visitorStatus?: 'Inside' | 'Exited';
  remarks?: string;
  updatedAt?: string;
  updatedBy?: string;
  auditHistory?: GateEntryAuditItem[];
}

export type StudentAttendanceStatus = 'Present' | 'Absent' | 'Late' | 'Leave';

export interface AttendanceRecord {
  id: string;
  personId: string;
  personName: string;
  personType: 'Student' | 'Teacher';
  admissionNo?: string;
  classId?: string;
  sectionId?: string;
  className: string;
  section: string;
  date: string;
  status: StudentAttendanceStatus;
  remarks?: string;
  updatedAt?: string;
  updatedBy?: string;
}

export interface HomeworkAttachment {
  name: string;
  sizeLabel: string;
  type: string;
  previewUrl?: string;
}

export interface HomeworkItem {
  id: string;
  title: string;
  classId?: string;
  sectionId?: string;
  className: string;
  section: string;
  subjectId?: string;
  subject: string;
  teacherId?: string;
  teacherName: string;
  assignedDate?: string;
  dueDate: string;
  maxMarks?: number;
  attachment?: HomeworkAttachment;
  submissionsCount: number;
  totalStudents: number;
  description: string;
  updatedAt?: string;
}

export type HomeworkSubmissionStatus =
  | 'Pending'
  | 'Submitted'
  | 'Late'
  | 'Graded';

export interface HomeworkSubmission {
  id: string;
  homeworkId: string;
  studentId: string;
  studentName: string;
  admissionNo: string;
  status: HomeworkSubmissionStatus;
  submittedAt?: string;
  submissionText?: string;
  attachmentName?: string;
  marksObtained?: number;
  teacherFeedback?: string;
  isSimulated: boolean;
  updatedAt?: string;
}

export interface DiaryEntryItem {
  id: string;
  date: string;
  classId: string;
  sectionId: string;
  className: string;
  section: string;
  subjectId?: string;
  subject: string;
  teacherId?: string;
  teacherName: string;
  topicCovered: string;
  homeworkInstructions: string;
  updatedAt?: string;
}

export interface LeaveRequestItem {
  id: string;
  applicantName: string;
  applicantType: 'Student' | 'Teacher';
  classOrRole: string;
  fromDate: string;
  toDate: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
}

export interface SchoolNotice {
  id: string;
  title: string;
  body: string;
  audience: 'All' | 'Students & Parents' | 'Teachers & Staff';
  status: 'Published' | 'Draft';
  publishedAt: string;
}

export interface ChatMessage {
  id: string;
  sender: 'Principal' | 'Other';
  text: string;
  time: string;
}

export interface ChatThread {
  id: string;
  participantName: string;
  participantRole: string;
  unread: number;
  lastMessageTime: string;
  messages: ChatMessage[];
}

export interface FeeDueRecord {
  id: string;
  receiptNo: string;
  studentName: string;
  admissionNo: string;
  className: string;
  termLabel: string;
  amountUnits: number;
  paidUnits: number;
  dueDate: string;
  status: 'Paid' | 'Pending' | 'Partial';
}

export interface ExamScheduleItem {
  id: string;
  examName: string;
  className: string;
  subject: string;
  examDate: string;
  timeSlot: string;
  room: string;
  status: 'Upcoming' | 'Completed';
}

export interface ExamMarkRecord {
  id: string;
  examName: string;
  studentName: string;
  className: string;
  subject: string;
  obtainedMarks: number;
  totalMarks: number;
  grade: string;
}

export type AcademicEntityStatus = 'Active' | 'Inactive';

export interface SchoolClass {
  id: string;
  name: string;
  code: string;
  description: string;
  classTeacherId: string;
  status: AcademicEntityStatus;
  createdAt: string;
}

export interface SchoolSection {
  id: string;
  classId: string;
  name: string;
  classTeacherId: string;
  room: string;
  studentCount: number;
}

export interface SchoolSubject {
  id: string;
  name: string;
  code: string;
  description: string;
  assignedClassIds: string[];
  teacherId: string;
  status: AcademicEntityStatus;
}

export type LectureDay =
  | 'Monday'
  | 'Tuesday'
  | 'Wednesday'
  | 'Thursday'
  | 'Friday'
  | 'Saturday';

export const LECTURE_DAYS: LectureDay[] = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export interface SchoolLecture {
  id: string;
  classId: string;
  sectionId: string;
  subjectId: string;
  teacherId: string;
  day: LectureDay;
  startTime: string;
  endTime: string;
  room: string;
}

export interface SchoolClassSection {
  id: string;
  className: string;
  section: string;
  classTeacher: string;
  room: string;
  studentCount: number;
}

export interface SchoolSubjectAssignment {
  id: string;
  subjectName: string;
  subjectCode: string;
  className: string;
  teacherName: string;
}

export interface SentMessageItem {
  id: string;
  recipientGroup: string;
  channel: 'App Notification' | 'SMS (Mock)' | 'Notice Alert';
  subject: string;
  sentAt: string;
  status: 'Delivered' | 'Queued';
  recipientsCount: number;
}

export interface SchoolSetupData {
  schoolName: string;
  location: string;
  academicYear: string;
  schoolStartTime: string;
  schoolEndTime: string;
  workingDays: string;
  attendanceCutoffTime: string;
}

export const INITIAL_SCHOOL_SETUP: SchoolSetupData = {
  schoolName: 'Demo Public School',
  location: 'Khanpur',
  academicYear: '2026-2027',
  schoolStartTime: '08:00',
  schoolEndTime: '13:30',
  workingDays: 'Monday - Saturday',
  attendanceCutoffTime: '08:30',
};

export const INITIAL_STUDENTS: SchoolStudent[] = [
  {
    id: 'stu-01',
    admissionNo: 'DPS-2026-001',
    fullName: 'Ayesha Tariq',
    dateOfBirth: '2010-05-14',
    gender: 'Female',
    bloodGroup: 'B+',
    studentPhone: '0300-5550191',
    address: 'House 14, Model Town, Khanpur',
    previousSchool: 'Al-Fajar Primary School',
    fatherName: 'Tariq Mahmood',
    motherName: 'Shabana Tariq',
    guardianName: 'Tariq Mahmood',
    relationship: 'Father',
    primaryPhone: '0300-5550101',
    secondaryPhone: '0321-5550101',
    guardianEmail: 'tariq.mahmood@example.com',
    guardianAddress: 'House 14, Model Town, Khanpur',
    classId: 'cls-10',
    sectionId: 'sec-10a',
    className: 'Class 10',
    section: 'Section A',
    rollNo: '101',
    academicYear: '2026-2027',
    admissionDate: '2024-04-01',
    status: 'Active',
    emergencyContact: '0300-5550101',
    medicalNotes: 'No known allergies.',
    admissionNotes: 'Merit scholarship holder.',
  },
  {
    id: 'stu-02',
    admissionNo: 'DPS-2026-002',
    fullName: 'Hamza Raza',
    dateOfBirth: '2010-08-22',
    gender: 'Male',
    bloodGroup: 'O+',
    address: 'Street 3, Satellite Town, Khanpur',
    fatherName: 'Raza Ahmed',
    guardianName: 'Raza Ahmed',
    relationship: 'Father',
    primaryPhone: '0301-5550102',
    guardianEmail: 'raza.ahmed@example.com',
    guardianAddress: 'Street 3, Satellite Town, Khanpur',
    classId: 'cls-10',
    sectionId: 'sec-10a',
    className: 'Class 10',
    section: 'Section A',
    rollNo: '102',
    academicYear: '2026-2027',
    admissionDate: '2024-04-02',
    status: 'Active',
    emergencyContact: '0301-5550102',
  },
  {
    id: 'stu-03',
    admissionNo: 'DPS-2026-003',
    fullName: 'Zainab Fatima',
    dateOfBirth: '2011-02-11',
    gender: 'Female',
    bloodGroup: 'A+',
    address: 'Chak 45, Khanpur Road',
    fatherName: 'Kamran Ali',
    guardianName: 'Kamran Ali',
    relationship: 'Father',
    primaryPhone: '0302-5550103',
    guardianAddress: 'Chak 45, Khanpur Road',
    classId: 'cls-9',
    sectionId: 'sec-9b',
    className: 'Class 9',
    section: 'Section B',
    rollNo: '204',
    academicYear: '2026-2027',
    admissionDate: '2025-03-20',
    status: 'Active',
    emergencyContact: '0302-5550103',
  },
  {
    id: 'stu-04',
    admissionNo: 'DPS-2026-004',
    fullName: 'Bilal Hassan',
    dateOfBirth: '2012-11-03',
    gender: 'Male',
    address: 'Gulshan-e-Iqbal, Khanpur',
    fatherName: 'Hassan Nawaz',
    guardianName: 'Hassan Nawaz',
    relationship: 'Father',
    primaryPhone: '0303-5550104',
    guardianAddress: 'Gulshan-e-Iqbal, Khanpur',
    classId: 'cls-8',
    sectionId: 'sec-8a',
    className: 'Class 8',
    section: 'Section A',
    rollNo: '305',
    academicYear: '2026-2027',
    admissionDate: '2025-04-10',
    status: 'Active',
    emergencyContact: '0303-5550104',
  },
  {
    id: 'stu-05',
    admissionNo: 'DPS-2026-005',
    fullName: 'Mariam Siddiqui',
    dateOfBirth: '2013-07-19',
    gender: 'Female',
    bloodGroup: 'AB+',
    address: 'Railway Colony, Khanpur',
    fatherName: 'Imran Siddiqui',
    guardianName: 'Imran Siddiqui',
    relationship: 'Father',
    primaryPhone: '0304-5550105',
    guardianAddress: 'Railway Colony, Khanpur',
    classId: 'cls-7',
    sectionId: 'sec-7a',
    className: 'Class 7',
    section: 'Section A',
    rollNo: '401',
    academicYear: '2026-2027',
    admissionDate: '2026-03-15',
    status: 'Inactive',
    emergencyContact: '0304-5550105',
    admissionNotes: 'Temporarily on extended family travel.',
  },
];

export const INITIAL_PARENTS: SchoolParentAccount[] = [
  {
    id: 'par-01',
    fullName: 'Tariq Mahmood',
    phone: '0300-5550101',
    email: 'tariq.mahmood@example.com',
    linkedStudents: ['Ayesha Tariq (Class 10 - Section A)'],
    appStatus: 'Active',
    lastLogin: 'Today, 08:45 AM',
  },
  {
    id: 'par-02',
    fullName: 'Raza Ahmed',
    phone: '0301-5550102',
    email: 'raza.ahmed@example.com',
    linkedStudents: ['Hamza Raza (Class 10 - Section A)'],
    appStatus: 'Active',
    lastLogin: 'Yesterday, 06:10 PM',
  },
  {
    id: 'par-03',
    fullName: 'Kamran Ali',
    phone: '0302-5550103',
    email: 'kamran.ali@example.com',
    linkedStudents: ['Zainab Fatima (Class 9 - Section B)'],
    appStatus: 'Pending Activation',
    lastLogin: 'Never',
  },
];

export const INITIAL_STAFF: SchoolStaffMember[] = [
  {
    id: 'stf-01',
    employeeCode: 'EMP-101',
    fullName: 'Sadia Qureshi',
    dateOfBirth: '1988-03-15',
    gender: 'Female',
    email: 'sadia.qureshi@demopublicschool.edu',
    address: 'Model Town, Khanpur',
    emergencyContact: '0300-5550291',
    role: 'Senior Teacher',
    designation: 'Senior Mathematics Teacher',
    employmentCategory: 'Teaching',
    employmentType: 'Full-time',
    joiningDate: '2020-04-01',
    basicSalaryUnits: 55000,
    qualifications: 'M.Sc. Mathematics, B.Ed.',
    experienceYears: 9,
    assignedSubjectIds: ['subj-math'],
    assignedClassIds: ['cls-10', 'cls-9', 'cls-7'],
    assignedSectionIds: ['sec-10a', 'sec-7a'],
    subjectFocus: 'Mathematics',
    assignedClasses: 'Class 9, Class 10',
    phone: '0311-5550201',
    todayAttendance: 'Present',
    status: 'Active',
  },
  {
    id: 'stf-02',
    employeeCode: 'EMP-102',
    fullName: 'Usman Farooq',
    dateOfBirth: '1991-07-22',
    gender: 'Male',
    email: 'usman.farooq@demopublicschool.edu',
    address: 'Satellite Town, Khanpur',
    emergencyContact: '0301-5550292',
    role: 'Teacher',
    designation: 'Physics & Science Teacher',
    employmentCategory: 'Teaching',
    employmentType: 'Full-time',
    joiningDate: '2022-08-15',
    basicSalaryUnits: 48000,
    qualifications: 'M.Sc. Physics',
    experienceYears: 5,
    assignedSubjectIds: ['subj-phys'],
    assignedClassIds: ['cls-10', 'cls-9'],
    assignedSectionIds: ['sec-10b', 'sec-9b'],
    subjectFocus: 'Physics & General Science',
    assignedClasses: 'Class 8, Class 9, Class 10',
    phone: '0312-5550202',
    todayAttendance: 'Present',
    status: 'Active',
  },
  {
    id: 'stf-03',
    employeeCode: 'EMP-103',
    fullName: 'Hina Javed',
    dateOfBirth: '1993-11-09',
    gender: 'Female',
    email: 'hina.javed@demopublicschool.edu',
    address: 'Gulshan-e-Iqbal, Khanpur',
    emergencyContact: '0302-5550293',
    role: 'Teacher',
    designation: 'English Teacher',
    employmentCategory: 'Teaching',
    employmentType: 'Full-time',
    joiningDate: '2023-03-01',
    basicSalaryUnits: 45000,
    qualifications: 'M.A. English Literature',
    experienceYears: 4,
    assignedSubjectIds: ['subj-eng'],
    assignedClassIds: ['cls-8', 'cls-7'],
    assignedSectionIds: ['sec-8a'],
    subjectFocus: 'English',
    assignedClasses: 'Class 7, Class 8',
    phone: '0313-5550203',
    todayAttendance: 'On Leave',
    status: 'On Leave',
  },
  {
    id: 'stf-04',
    employeeCode: 'EMP-104',
    fullName: 'Asif Mehmood',
    dateOfBirth: '1986-01-19',
    gender: 'Male',
    email: 'asif.mehmood@demopublicschool.edu',
    address: 'Railway Road, Khanpur',
    emergencyContact: '0303-5550294',
    role: 'Accountant',
    designation: 'School Accountant',
    employmentCategory: 'Non-teaching',
    employmentType: 'Full-time',
    joiningDate: '2021-02-10',
    basicSalaryUnits: 50000,
    qualifications: 'M.Com.',
    experienceYears: 8,
    assignedSubjectIds: [],
    assignedClassIds: [],
    assignedSectionIds: [],
    subjectFocus: 'Fees & Accounts',
    assignedClasses: 'Administration',
    phone: '0314-5550204',
    todayAttendance: 'Present',
    status: 'Active',
  },
];

export const INITIAL_STAFF_ATTENDANCE: StaffAttendanceRecord[] = [
  {
    id: 'satt-01',
    staffId: 'stf-01',
    date: '2026-12-25',
    status: 'Present',
    notes: 'Arrived 07:50 AM',
  },
  {
    id: 'satt-02',
    staffId: 'stf-02',
    date: '2026-12-25',
    status: 'Present',
    notes: 'Arrived 07:55 AM',
  },
  {
    id: 'satt-03',
    staffId: 'stf-03',
    date: '2026-12-25',
    status: 'Leave',
    notes: 'Approved family medical leave',
  },
  {
    id: 'satt-04',
    staffId: 'stf-04',
    date: '2026-12-25',
    status: 'Present',
    notes: 'Arrived 08:00 AM',
  },
  {
    id: 'satt-05',
    staffId: 'stf-01',
    date: '2026-12-24',
    status: 'Present',
  },
  {
    id: 'satt-06',
    staffId: 'stf-02',
    date: '2026-12-24',
    status: 'Late',
    notes: 'Arrived 08:20 AM',
  },
];

export const INITIAL_GATE_RECORDS: GateEntryRecord[] = [
  {
    id: 'gate-01',
    personId: 'stu-01',
    personName: 'Ayesha Tariq',
    type: 'Student',
    reference: 'DPS-2026-001',
    purposeOrClass: 'Class 10 - Section A',
    classId: 'cls-10',
    sectionId: 'sec-10a',
    className: 'Class 10',
    section: 'Section A',
    direction: 'Check In',
    time: '07:52 AM',
    time24: '07:52',
    date: '2026-12-25',
    isLateArrival: false,
    updatedAt: '2026-12-25 07:52',
    updatedBy: 'Gate Desk',
    auditHistory: [
      {
        id: 'ga-01',
        action: 'Created',
        timestamp: '2026-12-25 07:52',
        actor: 'Gate Desk',
        summary: 'Student checked in on time.',
      },
    ],
  },
  {
    id: 'gate-02',
    personId: 'stu-02',
    personName: 'Hamza Raza',
    type: 'Student',
    reference: 'DPS-2026-002',
    purposeOrClass: 'Class 10 - Section A',
    classId: 'cls-10',
    sectionId: 'sec-10a',
    className: 'Class 10',
    section: 'Section A',
    direction: 'Check In',
    time: '07:58 AM',
    time24: '07:58',
    date: '2026-12-25',
    isLateArrival: false,
    updatedAt: '2026-12-25 07:58',
    updatedBy: 'Gate Desk',
    auditHistory: [
      {
        id: 'ga-02',
        action: 'Created',
        timestamp: '2026-12-25 07:58',
        actor: 'Gate Desk',
        summary: 'Student checked in on time.',
      },
    ],
  },
  {
    id: 'gate-04',
    personId: 'stu-03',
    personName: 'Zainab Fatima',
    type: 'Student',
    reference: 'DPS-2026-003',
    purposeOrClass: 'Class 9 - Section B',
    classId: 'cls-9',
    sectionId: 'sec-9b',
    className: 'Class 9',
    section: 'Section B',
    direction: 'Check In',
    time: '08:42 AM',
    time24: '08:42',
    date: '2026-12-25',
    isLateArrival: true,
    remarks: 'Arrived 12 mins after 08:30 cutoff',
    updatedAt: '2026-12-25 08:42',
    updatedBy: 'Gate Desk',
    auditHistory: [
      {
        id: 'ga-04',
        action: 'Created',
        timestamp: '2026-12-25 08:42',
        actor: 'Gate Desk',
        summary: 'Late arrival recorded.',
      },
    ],
  },
  {
    id: 'gate-03',
    personName: 'Tariq Mahmood',
    type: 'Visitor',
    reference: 'VIS-2026-001',
    purposeOrClass: 'Parent Meeting with Principal',
    direction: 'Check In',
    time: '09:15 AM',
    time24: '09:15',
    date: '2026-12-25',
    visitorPhone: '0300-5550101',
    personToVisit: 'Principal Office',
    visitorStatus: 'Inside',
    updatedAt: '2026-12-25 09:15',
    updatedBy: 'Gate Desk',
    auditHistory: [
      {
        id: 'ga-03',
        action: 'Created',
        timestamp: '2026-12-25 09:15',
        actor: 'Gate Desk',
        summary: 'Visitor pass VIS-2026-001 issued.',
      },
    ],
  },
];

export const INITIAL_ATTENDANCE: AttendanceRecord[] = [
  {
    id: 'att-01',
    personId: 'stu-01',
    personName: 'Ayesha Tariq',
    personType: 'Student',
    admissionNo: 'DPS-2026-001',
    classId: 'cls-10',
    sectionId: 'sec-10a',
    className: 'Class 10',
    section: 'Section A',
    date: '2026-12-25',
    status: 'Present',
    updatedAt: '2026-12-25 08:15',
    updatedBy: 'Principal Office',
  },
  {
    id: 'att-02',
    personId: 'stu-02',
    personName: 'Hamza Raza',
    personType: 'Student',
    admissionNo: 'DPS-2026-002',
    classId: 'cls-10',
    sectionId: 'sec-10a',
    className: 'Class 10',
    section: 'Section A',
    date: '2026-12-25',
    status: 'Present',
    updatedAt: '2026-12-25 08:15',
    updatedBy: 'Principal Office',
  },
  {
    id: 'att-03',
    personId: 'stu-03',
    personName: 'Zainab Fatima',
    personType: 'Student',
    admissionNo: 'DPS-2026-003',
    classId: 'cls-9',
    sectionId: 'sec-9b',
    className: 'Class 9',
    section: 'Section B',
    date: '2026-12-25',
    status: 'Late',
    remarks: 'Arrived 12 mins after assembly',
    updatedAt: '2026-12-25 08:25',
    updatedBy: 'Principal Office',
  },
  {
    id: 'att-04',
    personId: 'stu-04',
    personName: 'Bilal Hassan',
    personType: 'Student',
    admissionNo: 'DPS-2026-004',
    classId: 'cls-8',
    sectionId: 'sec-8a',
    className: 'Class 8',
    section: 'Section A',
    date: '2026-12-25',
    status: 'Absent',
    remarks: 'Uninformed absence',
    updatedAt: '2026-12-25 08:30',
    updatedBy: 'Principal Office',
  },
  // Historical student attendance (2026-12-19 to 2026-12-24; 2026-12-20 is Sunday)
  {
    id: 'att-08',
    personId: 'stu-01',
    personName: 'Ayesha Tariq',
    personType: 'Student',
    admissionNo: 'DPS-2026-001',
    classId: 'cls-10',
    sectionId: 'sec-10a',
    className: 'Class 10',
    section: 'Section A',
    date: '2026-12-24',
    status: 'Present',
    updatedAt: '2026-12-24 08:12',
    updatedBy: 'Sadia Qureshi',
  },
  {
    id: 'att-09',
    personId: 'stu-02',
    personName: 'Hamza Raza',
    personType: 'Student',
    admissionNo: 'DPS-2026-002',
    classId: 'cls-10',
    sectionId: 'sec-10a',
    className: 'Class 10',
    section: 'Section A',
    date: '2026-12-24',
    status: 'Late',
    remarks: 'Bus delay',
    updatedAt: '2026-12-24 08:22',
    updatedBy: 'Sadia Qureshi',
  },
  {
    id: 'att-10',
    personId: 'stu-03',
    personName: 'Zainab Fatima',
    personType: 'Student',
    admissionNo: 'DPS-2026-003',
    classId: 'cls-9',
    sectionId: 'sec-9b',
    className: 'Class 9',
    section: 'Section B',
    date: '2026-12-24',
    status: 'Present',
    updatedAt: '2026-12-24 08:14',
    updatedBy: 'Usman Farooq',
  },
  {
    id: 'att-11',
    personId: 'stu-04',
    personName: 'Bilal Hassan',
    personType: 'Student',
    admissionNo: 'DPS-2026-004',
    classId: 'cls-8',
    sectionId: 'sec-8a',
    className: 'Class 8',
    section: 'Section A',
    date: '2026-12-24',
    status: 'Leave',
    remarks: 'Approved medical leave',
    updatedAt: '2026-12-24 08:18',
    updatedBy: 'Hina Javed',
  },
  {
    id: 'att-12',
    personId: 'stu-01',
    personName: 'Ayesha Tariq',
    personType: 'Student',
    admissionNo: 'DPS-2026-001',
    classId: 'cls-10',
    sectionId: 'sec-10a',
    className: 'Class 10',
    section: 'Section A',
    date: '2026-12-23',
    status: 'Present',
    updatedAt: '2026-12-23 08:10',
    updatedBy: 'Sadia Qureshi',
  },
  {
    id: 'att-13',
    personId: 'stu-02',
    personName: 'Hamza Raza',
    personType: 'Student',
    admissionNo: 'DPS-2026-002',
    classId: 'cls-10',
    sectionId: 'sec-10a',
    className: 'Class 10',
    section: 'Section A',
    date: '2026-12-23',
    status: 'Absent',
    remarks: 'Family travel',
    updatedAt: '2026-12-23 08:15',
    updatedBy: 'Sadia Qureshi',
  },
  {
    id: 'att-14',
    personId: 'stu-03',
    personName: 'Zainab Fatima',
    personType: 'Student',
    admissionNo: 'DPS-2026-003',
    classId: 'cls-9',
    sectionId: 'sec-9b',
    className: 'Class 9',
    section: 'Section B',
    date: '2026-12-23',
    status: 'Present',
    updatedAt: '2026-12-23 08:11',
    updatedBy: 'Usman Farooq',
  },
  {
    id: 'att-15',
    personId: 'stu-04',
    personName: 'Bilal Hassan',
    personType: 'Student',
    admissionNo: 'DPS-2026-004',
    classId: 'cls-8',
    sectionId: 'sec-8a',
    className: 'Class 8',
    section: 'Section A',
    date: '2026-12-23',
    status: 'Absent',
    updatedAt: '2026-12-23 08:16',
    updatedBy: 'Hina Javed',
  },
  {
    id: 'att-16',
    personId: 'stu-01',
    personName: 'Ayesha Tariq',
    personType: 'Student',
    admissionNo: 'DPS-2026-001',
    classId: 'cls-10',
    sectionId: 'sec-10a',
    className: 'Class 10',
    section: 'Section A',
    date: '2026-12-22',
    status: 'Present',
    updatedAt: '2026-12-22 08:10',
    updatedBy: 'Sadia Qureshi',
  },
  {
    id: 'att-17',
    personId: 'stu-02',
    personName: 'Hamza Raza',
    personType: 'Student',
    admissionNo: 'DPS-2026-002',
    classId: 'cls-10',
    sectionId: 'sec-10a',
    className: 'Class 10',
    section: 'Section A',
    date: '2026-12-22',
    status: 'Present',
    updatedAt: '2026-12-22 08:10',
    updatedBy: 'Sadia Qureshi',
  },
  {
    id: 'att-18',
    personId: 'stu-03',
    personName: 'Zainab Fatima',
    personType: 'Student',
    admissionNo: 'DPS-2026-003',
    classId: 'cls-9',
    sectionId: 'sec-9b',
    className: 'Class 9',
    section: 'Section B',
    date: '2026-12-22',
    status: 'Present',
    updatedAt: '2026-12-22 08:12',
    updatedBy: 'Usman Farooq',
  },
  {
    id: 'att-19',
    personId: 'stu-04',
    personName: 'Bilal Hassan',
    personType: 'Student',
    admissionNo: 'DPS-2026-004',
    classId: 'cls-8',
    sectionId: 'sec-8a',
    className: 'Class 8',
    section: 'Section A',
    date: '2026-12-22',
    status: 'Absent',
    remarks: 'Fever',
    updatedAt: '2026-12-22 08:19',
    updatedBy: 'Hina Javed',
  },
  {
    id: 'att-20',
    personId: 'stu-01',
    personName: 'Ayesha Tariq',
    personType: 'Student',
    admissionNo: 'DPS-2026-001',
    classId: 'cls-10',
    sectionId: 'sec-10a',
    className: 'Class 10',
    section: 'Section A',
    date: '2026-12-21',
    status: 'Present',
    updatedAt: '2026-12-21 08:14',
    updatedBy: 'Sadia Qureshi',
  },
  {
    id: 'att-21',
    personId: 'stu-02',
    personName: 'Hamza Raza',
    personType: 'Student',
    admissionNo: 'DPS-2026-002',
    classId: 'cls-10',
    sectionId: 'sec-10a',
    className: 'Class 10',
    section: 'Section A',
    date: '2026-12-21',
    status: 'Present',
    updatedAt: '2026-12-21 08:14',
    updatedBy: 'Sadia Qureshi',
  },
  {
    id: 'att-22',
    personId: 'stu-03',
    personName: 'Zainab Fatima',
    personType: 'Student',
    admissionNo: 'DPS-2026-003',
    classId: 'cls-9',
    sectionId: 'sec-9b',
    className: 'Class 9',
    section: 'Section B',
    date: '2026-12-21',
    status: 'Absent',
    updatedAt: '2026-12-21 08:16',
    updatedBy: 'Usman Farooq',
  },
  {
    id: 'att-23',
    personId: 'stu-04',
    personName: 'Bilal Hassan',
    personType: 'Student',
    admissionNo: 'DPS-2026-004',
    classId: 'cls-8',
    sectionId: 'sec-8a',
    className: 'Class 8',
    section: 'Section A',
    date: '2026-12-21',
    status: 'Present',
    updatedAt: '2026-12-21 08:17',
    updatedBy: 'Hina Javed',
  },
  {
    id: 'att-05',
    personId: 'stf-01',
    personName: 'Sadia Qureshi',
    personType: 'Teacher',
    className: 'Mathematics',
    section: 'Senior Teacher',
    date: '2026-12-25',
    status: 'Present',
  },
  {
    id: 'att-06',
    personId: 'stf-02',
    personName: 'Usman Farooq',
    personType: 'Teacher',
    className: 'Physics',
    section: 'Teacher',
    date: '2026-12-25',
    status: 'Present',
  },
  {
    id: 'att-07',
    personId: 'stf-03',
    personName: 'Hina Javed',
    personType: 'Teacher',
    className: 'English',
    section: 'Teacher',
    date: '2026-12-25',
    status: 'Absent',
  },
];

export const INITIAL_HOMEWORK: HomeworkItem[] = [
  {
    id: 'hw-01',
    title: 'Quadratic Equations Exercise 4.2',
    classId: 'cls-10',
    sectionId: 'sec-10a',
    className: 'Class 10',
    section: 'Section A',
    subjectId: 'sub-math',
    subject: 'Mathematics',
    teacherId: 'stf-01',
    teacherName: 'Sadia Qureshi',
    assignedDate: '2026-12-23',
    dueDate: '2026-12-27',
    maxMarks: 20,
    attachment: {
      name: 'quadratic-practice-sheet.pdf',
      sizeLabel: '240 KB',
      type: 'application/pdf',
    },
    submissionsCount: 1,
    totalStudents: 2,
    description: 'Solve questions 1 to 10 in your neat notebook showing all factorization steps.',
    updatedAt: '2026-12-23 10:15',
  },
  {
    id: 'hw-02',
    title: 'Laws of Motion Worksheet',
    classId: 'cls-9',
    sectionId: 'sec-9b',
    className: 'Class 9',
    section: 'Section B',
    subjectId: 'sub-phy',
    subject: 'Physics',
    teacherId: 'stf-02',
    teacherName: 'Usman Farooq',
    assignedDate: '2026-12-24',
    dueDate: '2026-12-28',
    maxMarks: 15,
    submissionsCount: 1,
    totalStudents: 1,
    description: 'Complete numerical problems on Newton’s second law and submit labelled diagrams.',
    updatedAt: '2026-12-24 11:30',
  },
  {
    id: 'hw-03',
    title: 'Comprehension & Grammar Practice',
    classId: 'cls-8',
    sectionId: 'sec-8a',
    className: 'Class 8',
    section: 'Section A',
    subjectId: 'sub-eng',
    subject: 'English',
    teacherId: 'stf-03',
    teacherName: 'Hina Javed',
    assignedDate: '2026-12-19',
    dueDate: '2026-12-22',
    maxMarks: 10,
    submissionsCount: 0,
    totalStudents: 1,
    description: 'Write a 150-word summary of Chapter 5 and complete active/passive voice exercises.',
    updatedAt: '2026-12-19 09:40',
  },
];

export const INITIAL_HOMEWORK_SUBMISSIONS: HomeworkSubmission[] = [
  {
    id: 'subm-01',
    homeworkId: 'hw-01',
    studentId: 'stu-01',
    studentName: 'Ayesha Tariq',
    admissionNo: 'DPS-2026-001',
    status: 'Graded',
    submittedAt: '2026-12-24 16:20',
    submissionText: 'Completed all 10 quadratic factorization problems with verification.',
    attachmentName: 'ayesha-ex4-2.jpg',
    marksObtained: 19,
    teacherFeedback: 'Excellent neatness and accurate steps.',
    isSimulated: true,
    updatedAt: '2026-12-25 09:10',
  },
  {
    id: 'subm-02',
    homeworkId: 'hw-01',
    studentId: 'stu-02',
    studentName: 'Hamza Raza',
    admissionNo: 'DPS-2026-002',
    status: 'Pending',
    isSimulated: false,
  },
  {
    id: 'subm-03',
    homeworkId: 'hw-02',
    studentId: 'stu-03',
    studentName: 'Zainab Fatima',
    admissionNo: 'DPS-2026-003',
    status: 'Submitted',
    submittedAt: '2026-12-25 08:05',
    submissionText: 'Solved all 5 numerical problems and attached force diagrams.',
    isSimulated: true,
    updatedAt: '2026-12-25 08:05',
  },
  {
    id: 'subm-04',
    homeworkId: 'hw-03',
    studentId: 'stu-04',
    studentName: 'Bilal Hassan',
    admissionNo: 'DPS-2026-004',
    status: 'Pending',
    isSimulated: false,
  },
];

export const INITIAL_DIARY_ENTRIES: DiaryEntryItem[] = [
  {
    id: 'dry-01',
    date: '2026-12-25',
    classId: 'cls-10',
    sectionId: 'sec-10a',
    className: 'Class 10',
    section: 'Section A',
    subjectId: 'sub-math',
    subject: 'Mathematics',
    teacherId: 'stf-01',
    teacherName: 'Sadia Qureshi',
    topicCovered: 'Chapter 4: Quadratic Equations — Completing the Square',
    homeworkInstructions: 'Revise solved examples 1-4 and complete Exercise 4.2 Q1-Q10.',
    updatedAt: '2026-12-25 12:15',
  },
  {
    id: 'dry-02',
    date: '2026-12-25',
    classId: 'cls-9',
    sectionId: 'sec-9b',
    className: 'Class 9',
    section: 'Section B',
    subjectId: 'sub-phy',
    subject: 'Physics',
    teacherId: 'stf-02',
    teacherName: 'Usman Farooq',
    topicCovered: 'Newton’s Second & Third Laws of Motion',
    homeworkInstructions: 'Learn definitions and solve numericals 1-5 from worksheet.',
    updatedAt: '2026-12-25 11:45',
  },
  {
    id: 'dry-03',
    date: '2026-12-24',
    classId: 'cls-8',
    sectionId: 'sec-8a',
    className: 'Class 8',
    section: 'Section A',
    subjectId: 'sub-eng',
    subject: 'English',
    teacherId: 'stf-03',
    teacherName: 'Hina Javed',
    topicCovered: 'Active and Passive Voice (Past Tense)',
    homeworkInstructions: 'Complete grammar workbook page 34.',
    updatedAt: '2026-12-24 13:00',
  },
];

export const INITIAL_LEAVE_REQUESTS: LeaveRequestItem[] = [
  {
    id: 'lv-01',
    applicantName: 'Hina Javed',
    applicantType: 'Teacher',
    classOrRole: 'English Teacher',
    fromDate: '2026-12-25',
    toDate: '2026-12-26',
    reason: 'Family medical appointment in Rahim Yar Khan.',
    status: 'Pending',
  },
  {
    id: 'lv-02',
    applicantName: 'Bilal Hassan',
    applicantType: 'Student',
    classOrRole: 'Class 8 - Section A',
    fromDate: '2026-12-25',
    toDate: '2026-12-25',
    reason: 'Seasonal fever (guardian application submitted).',
    status: 'Pending',
  },
  {
    id: 'lv-03',
    applicantName: 'Ayesha Tariq',
    applicantType: 'Student',
    classOrRole: 'Class 10 - Section A',
    fromDate: '2026-12-20',
    toDate: '2026-12-21',
    reason: 'Attended regional science exhibition.',
    status: 'Approved',
  },
];

export const INITIAL_NOTICES: SchoolNotice[] = [
  {
    id: 'not-01',
    title: 'Winter Break Schedule 2026',
    body: 'School will observe winter holidays from Dec 28 to Jan 4. Classes resume Jan 5 at 08:30 AM.',
    audience: 'All',
    status: 'Published',
    publishedAt: '2026-12-24',
  },
  {
    id: 'not-02',
    title: 'Parent-Teacher Meeting — Class 9 & 10',
    body: 'Parents are invited on Saturday from 09:00 AM to 12:30 PM to review mid-year progress.',
    audience: 'Students & Parents',
    status: 'Published',
    publishedAt: '2026-12-22',
  },
  {
    id: 'not-03',
    title: 'Staff Exam Paper Submission Deadline',
    body: 'All teachers must submit final exam papers to the Coordinator by Jan 10.',
    audience: 'Teachers & Staff',
    status: 'Draft',
    publishedAt: '2026-12-25',
  },
];

export const INITIAL_CHAT_THREADS: ChatThread[] = [
  {
    id: 'chat-01',
    participantName: 'Sadia Qureshi',
    participantRole: 'Senior Teacher · Mathematics',
    unread: 1,
    lastMessageTime: '09:12 AM',
    messages: [
      {
        id: 'm-1',
        sender: 'Other',
        text: 'Assalam-o-Alaikum Sir, Class 10 Mathematics syllabus is 95% complete.',
        time: '09:10 AM',
      },
      {
        id: 'm-2',
        sender: 'Principal',
        text: 'Walaikum Assalam, great work. Please share the revision test schedule.',
        time: '09:11 AM',
      },
      {
        id: 'm-3',
        sender: 'Other',
        text: 'Sure, I will upload the schedule before 12:00 PM today.',
        time: '09:12 AM',
      },
    ],
  },
  {
    id: 'chat-02',
    participantName: 'Asif Mehmood',
    participantRole: 'Accountant · Fees & Accounts',
    unread: 0,
    lastMessageTime: 'Yesterday',
    messages: [
      {
        id: 'm-4',
        sender: 'Other',
        text: 'Monthly fee reminders have been prepared for pending accounts.',
        time: 'Yesterday',
      },
    ],
  },
  {
    id: 'chat-03',
    participantName: 'Tariq Mahmood',
    participantRole: 'Parent · Ayesha Tariq (Class 10)',
    unread: 0,
    lastMessageTime: 'Dec 22',
    messages: [
      {
        id: 'm-5',
        sender: 'Other',
        text: 'Thank you for organizing the science exhibition trip.',
        time: 'Dec 22',
      },
    ],
  },
];

export const INITIAL_FEES: FeeDueRecord[] = [
  {
    id: 'fee-01',
    receiptNo: 'REC-2026-401',
    studentName: 'Ayesha Tariq',
    admissionNo: 'DPS-2026-001',
    className: 'Class 10',
    termLabel: 'December 2026',
    amountUnits: 4500,
    paidUnits: 4500,
    dueDate: '2026-12-10',
    status: 'Paid',
  },
  {
    id: 'fee-02',
    receiptNo: 'REC-2026-402',
    studentName: 'Hamza Raza',
    admissionNo: 'DPS-2026-002',
    className: 'Class 10',
    termLabel: 'December 2026',
    amountUnits: 4500,
    paidUnits: 2500,
    dueDate: '2026-12-10',
    status: 'Partial',
  },
  {
    id: 'fee-03',
    receiptNo: 'REC-2026-403',
    studentName: 'Zainab Fatima',
    admissionNo: 'DPS-2026-003',
    className: 'Class 9',
    termLabel: 'December 2026',
    amountUnits: 4200,
    paidUnits: 0,
    dueDate: '2026-12-10',
    status: 'Pending',
  },
  {
    id: 'fee-04',
    receiptNo: 'REC-2026-404',
    studentName: 'Bilal Hassan',
    admissionNo: 'DPS-2026-004',
    className: 'Class 8',
    termLabel: 'December 2026',
    amountUnits: 3800,
    paidUnits: 3800,
    dueDate: '2026-12-10',
    status: 'Paid',
  },
];

export const INITIAL_EXAMS: ExamScheduleItem[] = [
  {
    id: 'ex-01',
    examName: 'Winter Assessment 2026',
    className: 'Class 10',
    subject: 'Mathematics',
    examDate: '2027-01-12',
    timeSlot: '09:00 AM - 12:00 PM',
    room: 'Hall A',
    status: 'Upcoming',
  },
  {
    id: 'ex-02',
    examName: 'Winter Assessment 2026',
    className: 'Class 9',
    subject: 'Physics',
    examDate: '2027-01-14',
    timeSlot: '09:00 AM - 12:00 PM',
    room: 'Hall B',
    status: 'Upcoming',
  },
  {
    id: 'ex-03',
    examName: 'Monthly Test — November',
    className: 'Class 10',
    subject: 'English',
    examDate: '2026-11-28',
    timeSlot: '09:00 AM - 11:00 AM',
    room: 'Room 101',
    status: 'Completed',
  },
];

export const INITIAL_EXAM_MARKS: ExamMarkRecord[] = [
  {
    id: 'mk-01',
    examName: 'Monthly Test — November',
    studentName: 'Ayesha Tariq',
    className: 'Class 10',
    subject: 'English',
    obtainedMarks: 92,
    totalMarks: 100,
    grade: 'A+',
  },
  {
    id: 'mk-02',
    examName: 'Monthly Test — November',
    studentName: 'Hamza Raza',
    className: 'Class 10',
    subject: 'English',
    obtainedMarks: 81,
    totalMarks: 100,
    grade: 'A',
  },
];

export const INITIAL_CLASSES: SchoolClass[] = [
  {
    id: 'cls-10',
    name: 'Class 10',
    code: 'CLS-10',
    description: 'Matriculation senior secondary cohort.',
    classTeacherId: 'stf-01',
    status: 'Active',
    createdAt: '2026-04-01',
  },
  {
    id: 'cls-9',
    name: 'Class 9',
    code: 'CLS-09',
    description: 'Matriculation foundation cohort.',
    classTeacherId: 'stf-02',
    status: 'Active',
    createdAt: '2026-04-01',
  },
  {
    id: 'cls-8',
    name: 'Class 8',
    code: 'CLS-08',
    description: 'Middle school senior section.',
    classTeacherId: 'stf-03',
    status: 'Active',
    createdAt: '2026-04-02',
  },
  {
    id: 'cls-7',
    name: 'Class 7',
    code: 'CLS-07',
    description: 'Middle school intermediate section.',
    classTeacherId: 'stf-01',
    status: 'Active',
    createdAt: '2026-04-03',
  },
];

export const INITIAL_SECTIONS: SchoolSection[] = [
  {
    id: 'sec-10a',
    classId: 'cls-10',
    name: 'Section A',
    classTeacherId: 'stf-01',
    room: 'Room 101',
    studentCount: 28,
  },
  {
    id: 'sec-10b',
    classId: 'cls-10',
    name: 'Section B',
    classTeacherId: 'stf-02',
    room: 'Room 102',
    studentCount: 25,
  },
  {
    id: 'sec-9b',
    classId: 'cls-9',
    name: 'Section B',
    classTeacherId: 'stf-02',
    room: 'Room 104',
    studentCount: 26,
  },
  {
    id: 'sec-8a',
    classId: 'cls-8',
    name: 'Section A',
    classTeacherId: 'stf-03',
    room: 'Room 202',
    studentCount: 30,
  },
  {
    id: 'sec-7a',
    classId: 'cls-7',
    name: 'Section A',
    classTeacherId: 'stf-01',
    room: 'Room 205',
    studentCount: 24,
  },
];

export const INITIAL_SUBJECT_ITEMS: SchoolSubject[] = [
  {
    id: 'subj-math',
    name: 'Mathematics',
    code: 'MATH-101',
    description: 'Algebra, geometry, and problem-solving.',
    assignedClassIds: ['cls-10', 'cls-9', 'cls-7'],
    teacherId: 'stf-01',
    status: 'Active',
  },
  {
    id: 'subj-phys',
    name: 'Physics',
    code: 'PHYS-102',
    description: 'Mechanics, optics, and general science.',
    assignedClassIds: ['cls-10', 'cls-9'],
    teacherId: 'stf-02',
    status: 'Active',
  },
  {
    id: 'subj-eng',
    name: 'English',
    code: 'ENG-103',
    description: 'Grammar, composition, and literature.',
    assignedClassIds: ['cls-10', 'cls-8', 'cls-7'],
    teacherId: 'stf-03',
    status: 'Active',
  },
];

export const INITIAL_LECTURES: SchoolLecture[] = [
  {
    id: 'lec-01',
    classId: 'cls-10',
    sectionId: 'sec-10a',
    subjectId: 'subj-math',
    teacherId: 'stf-01',
    day: 'Monday',
    startTime: '08:00',
    endTime: '08:45',
    room: 'Room 101',
  },
  {
    id: 'lec-02',
    classId: 'cls-10',
    sectionId: 'sec-10a',
    subjectId: 'subj-phys',
    teacherId: 'stf-02',
    day: 'Monday',
    startTime: '09:00',
    endTime: '09:45',
    room: 'Room 101',
  },
  {
    id: 'lec-03',
    classId: 'cls-9',
    sectionId: 'sec-9b',
    subjectId: 'subj-phys',
    teacherId: 'stf-02',
    day: 'Tuesday',
    startTime: '08:00',
    endTime: '08:45',
    room: 'Room 104',
  },
  {
    id: 'lec-04',
    classId: 'cls-8',
    sectionId: 'sec-8a',
    subjectId: 'subj-eng',
    teacherId: 'stf-03',
    day: 'Wednesday',
    startTime: '10:00',
    endTime: '10:45',
    room: 'Room 202',
  },
];

export const INITIAL_CLASS_SECTIONS: SchoolClassSection[] = [
  {
    id: 'cs-01',
    className: 'Class 10',
    section: 'Section A',
    classTeacher: 'Sadia Qureshi',
    room: 'Room 101',
    studentCount: 28,
  },
  {
    id: 'cs-02',
    className: 'Class 9',
    section: 'Section B',
    classTeacher: 'Usman Farooq',
    room: 'Room 104',
    studentCount: 26,
  },
  {
    id: 'cs-03',
    className: 'Class 8',
    section: 'Section A',
    classTeacher: 'Hina Javed',
    room: 'Room 202',
    studentCount: 30,
  },
];

export const INITIAL_SUBJECTS: SchoolSubjectAssignment[] = [
  {
    id: 'sub-01',
    subjectName: 'Mathematics',
    subjectCode: 'MATH-10',
    className: 'Class 10',
    teacherName: 'Sadia Qureshi',
  },
  {
    id: 'sub-02',
    subjectName: 'Physics',
    subjectCode: 'PHY-09',
    className: 'Class 9',
    teacherName: 'Usman Farooq',
  },
  {
    id: 'sub-03',
    subjectName: 'English',
    subjectCode: 'ENG-08',
    className: 'Class 8',
    teacherName: 'Hina Javed',
  },
];

export const INITIAL_SENT_MESSAGES: SentMessageItem[] = [
  {
    id: 'msg-01',
    recipientGroup: 'All Parents (Class 9 & 10)',
    channel: 'App Notification',
    subject: 'Parent-Teacher Meeting Reminder',
    sentAt: '2026-12-24 14:20',
    status: 'Delivered',
    recipientsCount: 112,
  },
  {
    id: 'msg-02',
    recipientGroup: 'All Teachers & Staff',
    channel: 'Notice Alert',
    subject: 'Winter Break Schedule 2026',
    sentAt: '2026-12-24 10:05',
    status: 'Delivered',
    recipientsCount: 24,
  },
  {
    id: 'msg-03',
    recipientGroup: 'Pending Fee Guardians',
    channel: 'SMS (Mock)',
    subject: 'December Fee Due Reminder',
    sentAt: '2026-12-23 16:00',
    status: 'Queued',
    recipientsCount: 18,
  },
];
