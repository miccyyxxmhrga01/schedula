export type Role = 'admin' | 'faculty' | 'student';

export type DayOfWeek =
  | 'Monday'
  | 'Tuesday'
  | 'Wednesday'
  | 'Thursday'
  | 'Friday'
  | 'Saturday';

export type AppRoute = 'showcase' | 'auth' | 'app';

export type ShowcasePageId = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type AdminModule =
  | 'dashboard'
  | 'schedules'
  | 'conflicts'
  | 'requests'
  | 'faculty'
  | 'classrooms'
  | 'subjects'
  | 'sections'
  | 'departments'
  | 'users';

export type FacultyModule = 'overview' | 'timetable' | 'requests' | 'profile';
export type StudentModule = 'overview' | 'schedule' | 'subjects' | 'profile';

export type ActiveAppModule = AdminModule | FacultyModule | StudentModule;

export interface Department {
  id: number;
  departmentCode: string;
  departmentName: string;
  isActive: boolean;
}

export interface Course {
  id: number;
  courseCode: string;
  courseName: string;
  departmentCode: string;
  isActive: boolean;
}

export interface Section {
  id: number;
  sectionName: string;
  departmentCode: string;
  yearLevel: number;
  semester: '1st' | '2nd' | 'Summer';
  schoolYear: string;
  maxStudents: number;
  isActive: boolean;
}

export interface Subject {
  id: number;
  subjectCode: string;
  subjectName: string;
  departmentCode: string;
  units: number;
  yearLevel: number;
  semester: '1st' | '2nd' | 'Summer';
  isActive: boolean;
}

export interface Faculty {
  id: number;
  employeeNo: string;
  firstName: string;
  lastName: string;
  email: string;
  contactNumber: string;
  departmentCode: string;
  specialization: string;
  maxUnits: number;
  isActive: boolean;
}

export interface Classroom {
  id: number;
  roomCode: string;
  roomName: string;
  building: string;
  floor: number;
  capacity: number;
  roomType: 'Lecture Hall' | 'Computer Lab' | 'Specialty Lab' | 'Studio';
  isAvailable: boolean;
}

export interface ScheduleItem {
  id: number;
  sectionId: number;
  subjectId: number;
  facultyId: number;
  classroomId: number;
  dayOfWeek: DayOfWeek;
  startTime: string; // HH:mm 24h
  endTime: string;   // HH:mm 24h
  semester: '1st' | '2nd' | 'Summer';
  schoolYear: string;
  status: 'active' | 'cancelled';
  colorTag?: 'solar' | 'amber' | 'slate' | 'emerald' | 'sky';
}

export interface ScheduleConflict {
  id: number;
  scheduleAId: number;
  scheduleBId: number;
  conflictType: 'Room Overlap' | 'Faculty Overlap' | 'Section Overlap';
  description: string;
  detectedAt: string;
  resolvedStatus: 'unresolved' | 'resolved';
}

export interface ScheduleRequest {
  id: number;
  facultyId: number;
  scheduleId: number | null;
  requestType: 'Room Change' | 'Time Reschedule' | 'Extra Session';
  preferredDay: DayOfWeek;
  preferredStartTime: string;
  preferredEndTime: string;
  preferredClassroomId: number | null;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  requestedAt: string;
}

export interface UserAccount {
  id: number;
  username: string;
  email: string;
  password: string;
  role: Role;
  firstName: string;
  lastName: string;
  contactNumber: string;
  department: string;
  sectionId: number | null;
  facultyId: number | null;
  isActive: boolean;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  description?: string;
}

export interface SchedulaState {
  departments: Department[];
  sections: Section[];
  subjects: Subject[];
  faculty: Faculty[];
  classrooms: Classroom[];
  schedules: ScheduleItem[];
  conflicts: ScheduleConflict[];
  requests: ScheduleRequest[];
  users: UserAccount[];
  currentUserId: number | null;
}
