export type KpiIconName = 'users' | 'graduation-cap' | 'book-open' | 'layers';

export interface DashboardKpi {
  id: string;
  label: string;
  value: string;
  trend: string;
  trendDirection: 'up' | 'down';
  comparisonLabel: string;
  icon: KpiIconName;
}

export interface EnrollmentPoint {
  month: string;
  students: number;
}

export interface ClassStatusSegment {
  status: 'Active' | 'Upcoming' | 'Completed';
  count: number;
  percentage: number;
  barColorClass: string;
  dotColorClass: string;
}

export type ActivityIconName =
  | 'user-plus'
  | 'book-plus'
  | 'check-circle'
  | 'calendar-clock';

export interface RecentActivityItem {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  icon: ActivityIconName;
}

export interface UpcomingClassItem {
  id: string;
  className: string;
  teacher: string;
  dateTime: string;
  status: 'Upcoming' | 'Starting Soon';
}

export const DASHBOARD_KPI_MOCK: DashboardKpi[] = [
  {
    id: 'total-students',
    label: 'Total Students',
    value: '1,284',
    trend: '+12.5%',
    trendDirection: 'up',
    comparisonLabel: 'vs. last month',
    icon: 'users',
  },
  {
    id: 'total-teachers',
    label: 'Total Teachers',
    value: '64',
    trend: '+4.9%',
    trendDirection: 'up',
    comparisonLabel: 'vs. last month',
    icon: 'graduation-cap',
  },
  {
    id: 'active-classes',
    label: 'Active Classes',
    value: '38',
    trend: '+8.2%',
    trendDirection: 'up',
    comparisonLabel: 'vs. last month',
    icon: 'book-open',
  },
  {
    id: 'total-courses',
    label: 'Total Courses',
    value: '24',
    trend: '+2.1%',
    trendDirection: 'up',
    comparisonLabel: 'vs. last month',
    icon: 'layers',
  },
];

export const ENROLLMENT_TREND_MOCK: EnrollmentPoint[] = [
  { month: 'Jul', students: 890 },
  { month: 'Aug', students: 965 },
  { month: 'Sep', students: 1050 },
  { month: 'Oct', students: 1120 },
  { month: 'Nov', students: 1195 },
  { month: 'Dec', students: 1284 },
];

export const CLASS_DISTRIBUTION_MOCK: ClassStatusSegment[] = [
  {
    status: 'Active',
    count: 24,
    percentage: 63,
    barColorClass: 'bg-zinc-900',
    dotColorClass: 'bg-zinc-900',
  },
  {
    status: 'Upcoming',
    count: 8,
    percentage: 21,
    barColorClass: 'bg-zinc-400',
    dotColorClass: 'bg-zinc-400',
  },
  {
    status: 'Completed',
    count: 6,
    percentage: 16,
    barColorClass: 'bg-zinc-200',
    dotColorClass: 'bg-zinc-300',
  },
];

export const RECENT_ACTIVITIES_MOCK: RecentActivityItem[] = [
  {
    id: 'act-1',
    title: 'Student enrolled in class',
    description: 'Maya Lin joined "Mathematics 101 — Section A".',
    timestamp: '12 minutes ago',
    icon: 'user-plus',
  },
  {
    id: 'act-2',
    title: 'New class created',
    description: 'Dr. Elena Vance created "Introduction to Physics".',
    timestamp: '1 hour ago',
    icon: 'book-plus',
  },
  {
    id: 'act-3',
    title: 'Class marked completed',
    description: '"World History — Fall Cohort" was marked completed.',
    timestamp: '3 hours ago',
    icon: 'check-circle',
  },
  {
    id: 'act-4',
    title: 'Upcoming session scheduled',
    description: 'Prof. Marcus Reed scheduled "Computer Science Lab".',
    timestamp: 'Yesterday',
    icon: 'calendar-clock',
  },
  {
    id: 'act-5',
    title: 'Student enrolled in class',
    description: 'Liam Patel joined "English Literature — Grade 10".',
    timestamp: '2 days ago',
    icon: 'user-plus',
  },
];

export const UPCOMING_CLASSES_MOCK: UpcomingClassItem[] = [
  {
    id: 'cls-1',
    className: 'Mathematics 101 — Section A',
    teacher: 'Dr. Sarah Jenkins',
    dateTime: 'Today, 2:00 PM',
    status: 'Starting Soon',
  },
  {
    id: 'cls-2',
    className: 'Introduction to Physics',
    teacher: 'Dr. Elena Vance',
    dateTime: 'Tomorrow, 9:30 AM',
    status: 'Upcoming',
  },
  {
    id: 'cls-3',
    className: 'Computer Science Lab',
    teacher: 'Prof. Marcus Reed',
    dateTime: 'Dec 26, 11:00 AM',
    status: 'Upcoming',
  },
  {
    id: 'cls-4',
    className: 'English Literature — Grade 10',
    teacher: 'Claire Bennett',
    dateTime: 'Dec 27, 1:00 PM',
    status: 'Upcoming',
  },
];
