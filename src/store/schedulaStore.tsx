import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type {
  Classroom,
  DayOfWeek,
  Department,
  Faculty,
  Role,
  SchedulaState,
  ScheduleConflict,
  ScheduleItem,
  ScheduleRequest,
  Section,
  Subject,
  ToastMessage,
  UserAccount,
} from '../types/schedula';
import { SEED_STATE } from './seedData';

const STORAGE_KEY = 'schedula_v1_state';

const DAYS_ORDER: DayOfWeek[] = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

const STANDARD_SLOTS: ReadonlyArray<readonly [string, string]> = [
  ['08:00', '09:30'],
  ['09:30', '11:00'],
  ['11:00', '12:30'],
  ['13:00', '14:30'],
  ['14:30', '16:00'],
  ['16:00', '17:30'],
];

export interface DetectedConflict {
  withSchedule: ScheduleItem;
  conflictType: ScheduleConflict['conflictType'];
  description: string;
}

export interface AuthResult {
  ok: boolean;
  error?: string;
  user?: UserAccount;
}

export interface RegisterPayload {
  username: string;
  email: string;
  password: string;
  role: Role;
  firstName: string;
  lastName: string;
  contactNumber: string;
  department: string;
  sectionId?: number | null;
  facultyId?: number | null;
}

export type ProfileUpdates = Partial<
  Pick<
    UserAccount,
    'firstName' | 'lastName' | 'email' | 'contactNumber' | 'department' | 'sectionId'
  >
>;

export interface CreateScheduleResult {
  ok: true;
  conflictsFound: number;
  schedule: ScheduleItem;
}

export interface UpdateScheduleResult {
  ok: boolean;
  conflictsFound: number;
}

export interface ResolveConflictResult {
  ok: boolean;
  message?: string;
}

export interface ReviewRequestResult {
  ok: boolean;
  conflictsFound: number;
}

type UpsertInput<T extends { id: number }> = Omit<T, 'id'> & { id?: number };

export interface SchedulaContextValue {
  state: SchedulaState;
  currentUser: UserAccount | null;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  notify: (toast: Omit<ToastMessage, 'id'>) => void;

  // Lookups
  getDepartmentName: (code: string) => string;
  getSectionLabel: (sectionId: number | null | undefined) => string;
  getSubjectById: (id: number) => Subject | undefined;
  getFacultyById: (id: number) => Faculty | undefined;
  getClassroomById: (id: number) => Classroom | undefined;
  getSectionById: (id: number) => Section | undefined;

  // Auth
  login: (username: string, password: string, role?: Role) => AuthResult;
  loginAsDemo: (role: Role) => AuthResult;
  register: (payload: RegisterPayload) => AuthResult;
  logout: () => void;
  updateProfile: (userId: number, updates: ProfileUpdates) => { ok: boolean; error?: string };
  changePassword: (
    userId: number,
    currentPassword: string,
    newPassword: string,
  ) => { ok: boolean; error?: string };

  // Schedule & Conflict Logic
  checkScheduleConflicts: (
    candidate: Omit<ScheduleItem, 'id'> | ScheduleItem,
    excludeScheduleId?: number,
  ) => DetectedConflict[];
  createSchedule: (item: Omit<ScheduleItem, 'id'>) => CreateScheduleResult;
  updateSchedule: (id: number, updates: Partial<ScheduleItem>) => UpdateScheduleResult;
  deleteSchedule: (id: number) => void;
  rescanConflicts: () => number;
  resolveConflict: (
    conflictId: number,
    strategy?: 'auto-shift' | 'mark-resolved',
  ) => ResolveConflictResult;

  // Requests
  submitRequest: (
    req: Omit<ScheduleRequest, 'id' | 'status' | 'requestedAt'>,
  ) => ScheduleRequest;
  reviewRequest: (
    requestId: number,
    decision: 'approved' | 'rejected',
  ) => ReviewRequestResult;

  // CRUD
  saveFaculty: (item: UpsertInput<Faculty>) => Faculty;
  deleteFaculty: (id: number) => void;
  saveClassroom: (item: UpsertInput<Classroom>) => Classroom;
  deleteClassroom: (id: number) => void;
  saveSubject: (item: UpsertInput<Subject>) => Subject;
  deleteSubject: (id: number) => void;
  saveSection: (item: UpsertInput<Section>) => Section;
  deleteSection: (id: number) => void;
  saveDepartment: (item: UpsertInput<Department>) => Department;
  deleteDepartment: (id: number) => void;
  toggleUserActive: (userId: number) => void;
  resetDemoData: () => void;
}

const SchedulaContext = createContext<SchedulaContextValue | null>(null);

function toMinutes(hhmm: string): number {
  const [hoursStr = '0', minsStr = '0'] = hhmm.split(':');
  const hours = Number.parseInt(hoursStr, 10);
  const mins = Number.parseInt(minsStr, 10);
  if (Number.isNaN(hours) || Number.isNaN(mins)) return 0;
  return hours * 60 + mins;
}

function intervalsOverlap(
  aStart: string,
  aEnd: string,
  bStart: string,
  bEnd: string,
): boolean {
  const s1 = toMinutes(aStart);
  const e1 = toMinutes(aEnd);
  const s2 = toMinutes(bStart);
  const e2 = toMinutes(bEnd);
  return s1 < e2 && s2 < e1;
}

function nextId<T extends { id: number }>(items: readonly T[]): number {
  if (items.length === 0) return 1;
  return Math.max(...items.map((item) => item.id)) + 1;
}

function upsertById<T extends { id: number }>(
  items: readonly T[],
  input: UpsertInput<T>,
): { nextList: T[]; saved: T; isNew: boolean } {
  const existingIndex =
    input.id !== undefined ? items.findIndex((entry) => entry.id === input.id) : -1;

  if (existingIndex >= 0) {
    const updated = { ...items[existingIndex], ...input, id: items[existingIndex].id } as T;
    const nextList = items.map((entry, idx) => (idx === existingIndex ? updated : entry));
    return { nextList, saved: updated, isNew: false };
  }

  const assignedId = input.id && input.id > 0 ? input.id : nextId(items);
  const created = { ...input, id: assignedId } as T;
  return { nextList: [...items, created], saved: created, isNew: true };
}

function cloneSeedState(): SchedulaState {
  return JSON.parse(JSON.stringify(SEED_STATE)) as SchedulaState;
}

function loadInitialState(): SchedulaState {
  if (typeof window === 'undefined') {
    return cloneSeedState();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return cloneSeedState();
    const parsed = JSON.parse(raw) as Partial<SchedulaState> | null;
    if (!parsed || typeof parsed !== 'object') return cloneSeedState();
    const fallback = cloneSeedState();
    return {
      departments: Array.isArray(parsed.departments) ? parsed.departments : fallback.departments,
      sections: Array.isArray(parsed.sections) ? parsed.sections : fallback.sections,
      subjects: Array.isArray(parsed.subjects) ? parsed.subjects : fallback.subjects,
      faculty: Array.isArray(parsed.faculty) ? parsed.faculty : fallback.faculty,
      classrooms: Array.isArray(parsed.classrooms) ? parsed.classrooms : fallback.classrooms,
      schedules: Array.isArray(parsed.schedules) ? parsed.schedules : fallback.schedules,
      conflicts: Array.isArray(parsed.conflicts) ? parsed.conflicts : fallback.conflicts,
      requests: Array.isArray(parsed.requests) ? parsed.requests : fallback.requests,
      users: Array.isArray(parsed.users) ? parsed.users : fallback.users,
      currentUserId:
        typeof parsed.currentUserId === 'number' || parsed.currentUserId === null
          ? parsed.currentUserId
          : null,
    };
  } catch {
    return cloneSeedState();
  }
}

function detectConflictsAgainst(
  candidate: Omit<ScheduleItem, 'id'> | ScheduleItem,
  allSchedules: readonly ScheduleItem[],
  snapshot: Pick<SchedulaState, 'classrooms' | 'faculty' | 'sections' | 'subjects'>,
  excludeScheduleId?: number,
): DetectedConflict[] {
  if (candidate.status !== 'active') return [];

  const results: DetectedConflict[] = [];

  const getRoomLabel = (roomId: number) =>
    snapshot.classrooms.find((r) => r.id === roomId)?.roomCode ?? `Room #${roomId}`;
  const getFacultyLabel = (facId: number) => {
    const fac = snapshot.faculty.find((f) => f.id === facId);
    return fac ? `${fac.firstName} ${fac.lastName}` : `Faculty #${facId}`;
  };
  const getSectionName = (secId: number) =>
    snapshot.sections.find((s) => s.id === secId)?.sectionName ?? `Section #${secId}`;
  const getSubjectCode = (subId: number) =>
    snapshot.subjects.find((s) => s.id === subId)?.subjectCode ?? `Subject #${subId}`;

  const candSection = getSectionName(candidate.sectionId);
  const candSubject = getSubjectCode(candidate.subjectId);

  for (const other of allSchedules) {
    if (other.status !== 'active') continue;
    if (excludeScheduleId !== undefined && other.id === excludeScheduleId) continue;
    if (other.dayOfWeek !== candidate.dayOfWeek) continue;
    if (!intervalsOverlap(candidate.startTime, candidate.endTime, other.startTime, other.endTime)) {
      continue;
    }

    const otherSection = getSectionName(other.sectionId);
    const otherSubject = getSubjectCode(other.subjectId);
    const timeRange = `${candidate.dayOfWeek} (${candidate.startTime}–${candidate.endTime})`;

    if (other.classroomId === candidate.classroomId) {
      results.push({
        withSchedule: other,
        conflictType: 'Room Overlap',
        description: `${getRoomLabel(candidate.classroomId)} is double-booked on ${timeRange} for ${otherSection} (${otherSubject}) and ${candSection} (${candSubject}).`,
      });
    }

    if (other.facultyId === candidate.facultyId) {
      results.push({
        withSchedule: other,
        conflictType: 'Faculty Overlap',
        description: `${getFacultyLabel(candidate.facultyId)} has overlapping classes on ${timeRange} for ${otherSection} (${otherSubject}) and ${candSection} (${candSubject}).`,
      });
    }

    if (other.sectionId === candidate.sectionId) {
      results.push({
        withSchedule: other,
        conflictType: 'Section Overlap',
        description: `${candSection} has overlapping classes on ${timeRange} (${otherSubject} and ${candSubject}).`,
      });
    }
  }

  return results;
}

function sameConflictPair(
  conflict: ScheduleConflict,
  idA: number,
  idB: number,
  conflictType: ScheduleConflict['conflictType'],
): boolean {
  if (conflict.conflictType !== conflictType) return false;
  return (
    (conflict.scheduleAId === idA && conflict.scheduleBId === idB) ||
    (conflict.scheduleAId === idB && conflict.scheduleBId === idA)
  );
}

export const SchedulaProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<SchedulaState>(loadInitialState);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const stateRef = useRef<SchedulaState>(state);
  const toastTimersRef = useRef<Map<string, number>>(new Map());

  stateRef.current = state;

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted environments
    }
  }, [state]);

  useEffect(() => {
    const timers = toastTimersRef.current;
    return () => {
      timers.forEach((timerId) => window.clearTimeout(timerId));
      timers.clear();
    };
  }, []);

  const commitState = useCallback((nextState: SchedulaState) => {
    stateRef.current = nextState;
    setState(nextState);
  }, []);

  const dismissToast = useCallback((id: string) => {
    const timer = toastTimersRef.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      toastTimersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const notify = useCallback(
    (toast: Omit<ToastMessage, 'id'>) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const entry: ToastMessage = { ...toast, id };
      setToasts((prev) => [...prev, entry]);
      if (typeof window !== 'undefined') {
        const timer = window.setTimeout(() => {
          toastTimersRef.current.delete(id);
          setToasts((prev) => prev.filter((item) => item.id !== id));
        }, 4500);
        toastTimersRef.current.set(id, timer);
      }
    },
    [],
  );

  const currentUser = useMemo(() => {
    if (state.currentUserId === null) return null;
    return state.users.find((u) => u.id === state.currentUserId) ?? null;
  }, [state.currentUserId, state.users]);

  // Lookups
  const getDepartmentName = useCallback(
    (code: string): string => {
      return (
        stateRef.current.departments.find((d) => d.departmentCode === code)?.departmentName ??
        code
      );
    },
    [],
  );

  const getSectionLabel = useCallback(
    (sectionId: number | null | undefined): string => {
      if (sectionId === null || sectionId === undefined) return 'Unassigned';
      return (
        stateRef.current.sections.find((s) => s.id === sectionId)?.sectionName ??
        `Section #${sectionId}`
      );
    },
    [],
  );

  const getSubjectById = useCallback((id: number): Subject | undefined => {
    return stateRef.current.subjects.find((s) => s.id === id);
  }, []);

  const getFacultyById = useCallback((id: number): Faculty | undefined => {
    return stateRef.current.faculty.find((f) => f.id === id);
  }, []);

  const getClassroomById = useCallback((id: number): Classroom | undefined => {
    return stateRef.current.classrooms.find((c) => c.id === id);
  }, []);

  const getSectionById = useCallback((id: number): Section | undefined => {
    return stateRef.current.sections.find((s) => s.id === id);
  }, []);

  // Auth
  const login = useCallback(
    (username: string, password: string, role?: Role): AuthResult => {
      const curr = stateRef.current;
      const normalized = username.trim().toLowerCase();
      const user = curr.users.find(
        (u) =>
          u.username.toLowerCase() === normalized || u.email.toLowerCase() === normalized,
      );

      if (!user || user.password !== password) {
        notify({
          type: 'error',
          title: 'Sign in failed',
          description: 'Invalid username/email or password.',
        });
        return { ok: false, error: 'Invalid username/email or password.' };
      }

      if (role && user.role !== role) {
        const msg = `This account is registered under the ${user.role} role.`;
        notify({
          type: 'error',
          title: 'Role mismatch',
          description: msg,
        });
        return { ok: false, error: msg };
      }

      if (!user.isActive) {
        const msg = 'This account has been deactivated. Please contact an administrator.';
        notify({
          type: 'error',
          title: 'Account inactive',
          description: msg,
        });
        return { ok: false, error: msg };
      }

      commitState({ ...curr, currentUserId: user.id });
      notify({
        type: 'success',
        title: `Welcome back, ${user.firstName}`,
        description: `Signed in as ${user.role}.`,
      });
      return { ok: true, user };
    },
    [commitState, notify],
  );

  const loginAsDemo = useCallback(
    (role: Role): AuthResult => {
      const curr = stateRef.current;
      const user = curr.users.find((u) => u.role === role && u.isActive);
      if (!user) {
        const msg = `No active demo account available for role "${role}".`;
        notify({
          type: 'error',
          title: 'Demo login unavailable',
          description: msg,
        });
        return { ok: false, error: msg };
      }

      commitState({ ...curr, currentUserId: user.id });
      notify({
        type: 'success',
        title: `Demo session started`,
        description: `Signed in as ${user.firstName} ${user.lastName} (${role}).`,
      });
      return { ok: true, user };
    },
    [commitState, notify],
  );

  const register = useCallback(
    (payload: RegisterPayload): AuthResult => {
      const curr = stateRef.current;
      const cleanUsername = payload.username.trim();
      const cleanEmail = payload.email.trim();

      if (!cleanUsername || !cleanEmail || !payload.password) {
        const msg = 'Username, email, and password are required.';
        notify({ type: 'error', title: 'Registration failed', description: msg });
        return { ok: false, error: msg };
      }

      const duplicate = curr.users.find(
        (u) =>
          u.username.toLowerCase() === cleanUsername.toLowerCase() ||
          u.email.toLowerCase() === cleanEmail.toLowerCase(),
      );
      if (duplicate) {
        const msg = 'An account with that username or email already exists.';
        notify({ type: 'error', title: 'Registration failed', description: msg });
        return { ok: false, error: msg };
      }

      const newUser: UserAccount = {
        id: nextId(curr.users),
        username: cleanUsername,
        email: cleanEmail,
        password: payload.password,
        role: payload.role,
        firstName: payload.firstName.trim(),
        lastName: payload.lastName.trim(),
        contactNumber: payload.contactNumber.trim(),
        department: payload.department,
        sectionId: payload.sectionId ?? null,
        facultyId: payload.facultyId ?? null,
        isActive: true,
      };

      commitState({
        ...curr,
        users: [...curr.users, newUser],
        currentUserId: newUser.id,
      });
      notify({
        type: 'success',
        title: 'Account created',
        description: `Welcome to SCHEDULA, ${newUser.firstName}!`,
      });
      return { ok: true, user: newUser };
    },
    [commitState, notify],
  );

  const logout = useCallback(() => {
    const curr = stateRef.current;
    commitState({ ...curr, currentUserId: null });
    notify({
      type: 'info',
      title: 'Signed out',
      description: 'Your session has ended safely.',
    });
  }, [commitState, notify]);

  const updateProfile = useCallback(
    (userId: number, updates: ProfileUpdates): { ok: boolean; error?: string } => {
      const curr = stateRef.current;
      const target = curr.users.find((u) => u.id === userId);
      if (!target) {
        return { ok: false, error: 'User account not found.' };
      }

      if (updates.email) {
        const emailLower = updates.email.trim().toLowerCase();
        const clash = curr.users.find(
          (u) => u.id !== userId && u.email.toLowerCase() === emailLower,
        );
        if (clash) {
          notify({
            type: 'error',
            title: 'Update failed',
            description: 'That email address is already used by another account.',
          });
          return { ok: false, error: 'Email already in use.' };
        }
      }

      const updatedUser: UserAccount = {
        ...target,
        ...updates,
        email: updates.email ? updates.email.trim() : target.email,
      };

      commitState({
        ...curr,
        users: curr.users.map((u) => (u.id === userId ? updatedUser : u)),
      });
      notify({
        type: 'success',
        title: 'Profile updated',
        description: 'Your account details have been saved.',
      });
      return { ok: true };
    },
    [commitState, notify],
  );

  const changePassword = useCallback(
    (
      userId: number,
      currentPassword: string,
      newPassword: string,
    ): { ok: boolean; error?: string } => {
      const curr = stateRef.current;
      const target = curr.users.find((u) => u.id === userId);
      if (!target) {
        return { ok: false, error: 'User account not found.' };
      }
      if (target.password !== currentPassword) {
        notify({
          type: 'error',
          title: 'Password unchanged',
          description: 'Current password is incorrect.',
        });
        return { ok: false, error: 'Current password is incorrect.' };
      }
      if (newPassword.length < 6) {
        const msg = 'New password must be at least 6 characters.';
        notify({ type: 'error', title: 'Weak password', description: msg });
        return { ok: false, error: msg };
      }

      commitState({
        ...curr,
        users: curr.users.map((u) =>
          u.id === userId ? { ...u, password: newPassword } : u,
        ),
      });
      notify({
        type: 'success',
        title: 'Password updated',
        description: 'Use your new password on your next sign-in.',
      });
      return { ok: true };
    },
    [commitState, notify],
  );

  // Schedule & Conflict Logic
  const checkScheduleConflicts = useCallback(
    (
      candidate: Omit<ScheduleItem, 'id'> | ScheduleItem,
      excludeScheduleId?: number,
    ): DetectedConflict[] => {
      const curr = stateRef.current;
      return detectConflictsAgainst(candidate, curr.schedules, curr, excludeScheduleId);
    },
    [],
  );

  const createSchedule = useCallback(
    (item: Omit<ScheduleItem, 'id'>): CreateScheduleResult => {
      const curr = stateRef.current;
      const newSchedule: ScheduleItem = {
        ...item,
        id: nextId(curr.schedules),
      };

      const detected = detectConflictsAgainst(newSchedule, curr.schedules, curr);
      const timestamp = new Date().toISOString();
      let conflictNextId = nextId(curr.conflicts);
      const createdConflicts: ScheduleConflict[] = detected.map((match) => ({
        id: conflictNextId++,
        scheduleAId: match.withSchedule.id,
        scheduleBId: newSchedule.id,
        conflictType: match.conflictType,
        description: match.description,
        detectedAt: timestamp,
        resolvedStatus: 'unresolved',
      }));

      commitState({
        ...curr,
        schedules: [...curr.schedules, newSchedule],
        conflicts: [...curr.conflicts, ...createdConflicts],
      });

      if (createdConflicts.length > 0) {
        notify({
          type: 'warning',
          title: 'Schedule saved with conflicts',
          description: `${createdConflicts.length} overlap(s) detected and logged for resolution.`,
        });
      } else {
        notify({
          type: 'success',
          title: 'Schedule created',
          description: `${newSchedule.dayOfWeek} ${newSchedule.startTime}–${newSchedule.endTime} added without conflicts.`,
        });
      }

      return {
        ok: true,
        conflictsFound: createdConflicts.length,
        schedule: newSchedule,
      };
    },
    [commitState, notify],
  );

  const updateSchedule = useCallback(
    (id: number, updates: Partial<ScheduleItem>): UpdateScheduleResult => {
      const curr = stateRef.current;
      const existing = curr.schedules.find((s) => s.id === id);
      if (!existing) {
        return { ok: false, conflictsFound: 0 };
      }

      const updatedSchedule: ScheduleItem = { ...existing, ...updates, id };
      const nextSchedules = curr.schedules.map((s) => (s.id === id ? updatedSchedule : s));

      // Remove stale conflicts referencing this schedule, then re-evaluate
      const retainedConflicts = curr.conflicts.filter(
        (c) => c.scheduleAId !== id && c.scheduleBId !== id,
      );

      const detected = detectConflictsAgainst(updatedSchedule, nextSchedules, curr, id);
      const timestamp = new Date().toISOString();
      let conflictNextId = nextId(retainedConflicts);
      const freshConflicts: ScheduleConflict[] = detected.map((match) => ({
        id: conflictNextId++,
        scheduleAId: match.withSchedule.id,
        scheduleBId: id,
        conflictType: match.conflictType,
        description: match.description,
        detectedAt: timestamp,
        resolvedStatus: 'unresolved',
      }));

      commitState({
        ...curr,
        schedules: nextSchedules,
        conflicts: [...retainedConflicts, ...freshConflicts],
      });

      if (freshConflicts.length > 0) {
        notify({
          type: 'warning',
          title: 'Schedule updated with conflicts',
          description: `${freshConflicts.length} conflict(s) detected after edit.`,
        });
      } else {
        notify({
          type: 'success',
          title: 'Schedule updated',
          description: 'Timetable entry updated and verified conflict-free.',
        });
      }

      return { ok: true, conflictsFound: freshConflicts.length };
    },
    [commitState, notify],
  );

  const deleteSchedule = useCallback(
    (id: number) => {
      const curr = stateRef.current;
      commitState({
        ...curr,
        schedules: curr.schedules.filter((s) => s.id !== id),
        conflicts: curr.conflicts.filter((c) => c.scheduleAId !== id && c.scheduleBId !== id),
      });
      notify({
        type: 'info',
        title: 'Schedule deleted',
        description: 'Class entry and any linked conflict records were removed.',
      });
    },
    [commitState, notify],
  );

  const rescanConflicts = useCallback((): number => {
    const curr = stateRef.current;
    const activeSchedules = curr.schedules.filter((s) => s.status === 'active');
    const nextConflicts = [...curr.conflicts];
    let conflictNextId = nextId(nextConflicts);
    let newlyAdded = 0;
    const timestamp = new Date().toISOString();

    for (let i = 0; i < activeSchedules.length; i++) {
      const schedA = activeSchedules[i];
      const remaining = activeSchedules.slice(i + 1);
      const matches = detectConflictsAgainst(schedA, remaining, curr, schedA.id);

      for (const match of matches) {
        const alreadyRecorded = nextConflicts.some((existing) =>
          sameConflictPair(existing, schedA.id, match.withSchedule.id, match.conflictType),
        );
        if (!alreadyRecorded) {
          nextConflicts.push({
            id: conflictNextId++,
            scheduleAId: schedA.id,
            scheduleBId: match.withSchedule.id,
            conflictType: match.conflictType,
            description: match.description,
            detectedAt: timestamp,
            resolvedStatus: 'unresolved',
          });
          newlyAdded++;
        }
      }
    }

    const totalUnresolved = nextConflicts.filter((c) => c.resolvedStatus === 'unresolved').length;
    commitState({ ...curr, conflicts: nextConflicts });

    notify({
      type: totalUnresolved > 0 ? 'warning' : 'success',
      title: 'Conflict scan complete',
      description:
        newlyAdded > 0
          ? `Found ${newlyAdded} new conflict(s). ${totalUnresolved} unresolved total.`
          : `${totalUnresolved} unresolved conflict(s) currently active.`,
    });

    return totalUnresolved;
  }, [commitState, notify]);

  const resolveConflict = useCallback(
    (
      conflictId: number,
      strategy: 'auto-shift' | 'mark-resolved' = 'auto-shift',
    ): ResolveConflictResult => {
      const curr = stateRef.current;
      const targetConflict = curr.conflicts.find((c) => c.id === conflictId);
      if (!targetConflict) {
        return { ok: false, message: 'Conflict record not found.' };
      }

      if (strategy === 'mark-resolved') {
        commitState({
          ...curr,
          conflicts: curr.conflicts.map((c) =>
            c.id === conflictId ? { ...c, resolvedStatus: 'resolved' } : c,
          ),
        });
        notify({
          type: 'success',
          title: 'Conflict marked resolved',
          description: 'Conflict status updated to resolved.',
        });
        return { ok: true, message: 'Marked as resolved.' };
      }

      const scheduleB = curr.schedules.find((s) => s.id === targetConflict.scheduleBId);
      if (!scheduleB) {
        commitState({
          ...curr,
          conflicts: curr.conflicts.map((c) =>
            c.id === conflictId ? { ...c, resolvedStatus: 'resolved' } : c,
          ),
        });
        return { ok: true, message: 'Referenced schedule no longer exists; marked resolved.' };
      }

      const availableRooms = curr.classrooms.filter((r) => r.isAvailable);
      const currentRoom = curr.classrooms.find((r) => r.id === scheduleB.classroomId);
      const prioritizedRooms = [
        ...(currentRoom ? [currentRoom] : []),
        ...availableRooms.filter(
          (r) =>
            r.id !== scheduleB.classroomId &&
            (currentRoom ? r.roomType === currentRoom.roomType : true),
        ),
        ...availableRooms.filter(
          (r) =>
            r.id !== scheduleB.classroomId &&
            (currentRoom ? r.roomType !== currentRoom.roomType : false),
        ),
      ];

      let placement: {
        dayOfWeek: DayOfWeek;
        startTime: string;
        endTime: string;
        classroomId: number;
      } | null = null;

      // 1. If Room Overlap, first check alternative available rooms at the exact same day & time
      if (targetConflict.conflictType === 'Room Overlap') {
        for (const room of prioritizedRooms) {
          if (room.id === scheduleB.classroomId) continue;
          const candidate: ScheduleItem = { ...scheduleB, classroomId: room.id };
          if (detectConflictsAgainst(candidate, curr.schedules, curr, scheduleB.id).length === 0) {
            placement = {
              dayOfWeek: scheduleB.dayOfWeek,
              startTime: scheduleB.startTime,
              endTime: scheduleB.endTime,
              classroomId: room.id,
            };
            break;
          }
        }
      }

      // 2. Otherwise search 90-min slots starting from scheduleB's day/time across the same week
      if (!placement) {
        const startDayIdx = Math.max(0, DAYS_ORDER.indexOf(scheduleB.dayOfWeek));
        const orderedDays = [
          ...DAYS_ORDER.slice(startDayIdx),
          ...DAYS_ORDER.slice(0, startDayIdx),
        ];

        for (const day of orderedDays) {
          for (const [slotStart, slotEnd] of STANDARD_SLOTS) {
            if (
              day === scheduleB.dayOfWeek &&
              toMinutes(slotStart) <= toMinutes(scheduleB.startTime)
            ) {
              continue;
            }
            for (const room of prioritizedRooms) {
              const candidate: ScheduleItem = {
                ...scheduleB,
                dayOfWeek: day,
                startTime: slotStart,
                endTime: slotEnd,
                classroomId: room.id,
              };
              if (
                detectConflictsAgainst(candidate, curr.schedules, curr, scheduleB.id).length === 0
              ) {
                placement = {
                  dayOfWeek: day,
                  startTime: slotStart,
                  endTime: slotEnd,
                  classroomId: room.id,
                };
                break;
              }
            }
            if (placement) break;
          }
          if (placement) break;
        }
      }

      if (!placement) {
        commitState({
          ...curr,
          conflicts: curr.conflicts.map((c) =>
            c.id === conflictId ? { ...c, resolvedStatus: 'resolved' } : c,
          ),
        });
        const msg = 'No open slot found; conflict marked resolved for manual review.';
        notify({ type: 'warning', title: 'Conflict closed', description: msg });
        return { ok: true, message: msg };
      }

      const updatedScheduleB: ScheduleItem = {
        ...scheduleB,
        ...placement,
      };
      const nextSchedules = curr.schedules.map((s) =>
        s.id === scheduleB.id ? updatedScheduleB : s,
      );

      // Mark target conflict and any other resolved overlaps involving scheduleB as resolved
      const nextConflicts = curr.conflicts.map((c) => {
        if (c.id === conflictId) {
          return { ...c, resolvedStatus: 'resolved' as const };
        }
        if (
          c.resolvedStatus === 'unresolved' &&
          (c.scheduleAId === scheduleB.id || c.scheduleBId === scheduleB.id)
        ) {
          const peerId = c.scheduleAId === scheduleB.id ? c.scheduleBId : c.scheduleAId;
          const peer = nextSchedules.find((s) => s.id === peerId);
          if (!peer) return { ...c, resolvedStatus: 'resolved' as const };
          const stillConflicts = detectConflictsAgainst(
            updatedScheduleB,
            [peer],
            curr,
            updatedScheduleB.id,
          ).some((d) => d.conflictType === c.conflictType);
          if (!stillConflicts) {
            return { ...c, resolvedStatus: 'resolved' as const };
          }
        }
        return c;
      });

      const roomCode =
        curr.classrooms.find((r) => r.id === placement.classroomId)?.roomCode ??
        `Room #${placement.classroomId}`;
      const message = `Shifted to ${placement.dayOfWeek} ${placement.startTime}–${placement.endTime} in ${roomCode}.`;

      commitState({
        ...curr,
        schedules: nextSchedules,
        conflicts: nextConflicts,
      });

      notify({
        type: 'success',
        title: 'Conflict auto-resolved',
        description: message,
      });

      return { ok: true, message };
    },
    [commitState, notify],
  );

  // Requests
  const submitRequest = useCallback(
    (req: Omit<ScheduleRequest, 'id' | 'status' | 'requestedAt'>): ScheduleRequest => {
      const curr = stateRef.current;
      const created: ScheduleRequest = {
        ...req,
        id: nextId(curr.requests),
        status: 'pending',
        requestedAt: new Date().toISOString(),
      };

      commitState({
        ...curr,
        requests: [created, ...curr.requests],
      });

      notify({
        type: 'success',
        title: 'Request submitted',
        description: `${created.requestType} request sent for admin review.`,
      });

      return created;
    },
    [commitState, notify],
  );

  const reviewRequest = useCallback(
    (requestId: number, decision: 'approved' | 'rejected'): ReviewRequestResult => {
      const curr = stateRef.current;
      const targetReq = curr.requests.find((r) => r.id === requestId);
      if (!targetReq) {
        return { ok: false, conflictsFound: 0 };
      }

      const nextRequests = curr.requests.map((r) =>
        r.id === requestId ? { ...r, status: decision } : r,
      );

      if (decision === 'rejected' || targetReq.scheduleId === null) {
        commitState({ ...curr, requests: nextRequests });
        notify({
          type: decision === 'approved' ? 'success' : 'info',
          title: decision === 'approved' ? 'Request approved' : 'Request rejected',
          description:
            decision === 'approved'
              ? 'Schedule request marked approved.'
              : 'Faculty request has been declined.',
        });
        return { ok: true, conflictsFound: 0 };
      }

      const targetSchedule = curr.schedules.find((s) => s.id === targetReq.scheduleId);
      if (!targetSchedule) {
        commitState({ ...curr, requests: nextRequests });
        notify({
          type: 'success',
          title: 'Request approved',
          description: 'Request approved (referenced schedule no longer exists).',
        });
        return { ok: true, conflictsFound: 0 };
      }

      const updatedSchedule: ScheduleItem = {
        ...targetSchedule,
        dayOfWeek: targetReq.preferredDay,
        startTime: targetReq.preferredStartTime,
        endTime: targetReq.preferredEndTime,
        classroomId: targetReq.preferredClassroomId ?? targetSchedule.classroomId,
      };

      const nextSchedules = curr.schedules.map((s) =>
        s.id === targetSchedule.id ? updatedSchedule : s,
      );

      const retainedConflicts = curr.conflicts.filter(
        (c) => c.scheduleAId !== targetSchedule.id && c.scheduleBId !== targetSchedule.id,
      );
      const detected = detectConflictsAgainst(
        updatedSchedule,
        nextSchedules,
        curr,
        targetSchedule.id,
      );
      const timestamp = new Date().toISOString();
      let conflictNextId = nextId(retainedConflicts);
      const freshConflicts: ScheduleConflict[] = detected.map((match) => ({
        id: conflictNextId++,
        scheduleAId: match.withSchedule.id,
        scheduleBId: targetSchedule.id,
        conflictType: match.conflictType,
        description: match.description,
        detectedAt: timestamp,
        resolvedStatus: 'unresolved',
      }));

      commitState({
        ...curr,
        requests: nextRequests,
        schedules: nextSchedules,
        conflicts: [...retainedConflicts, ...freshConflicts],
      });

      if (freshConflicts.length > 0) {
        notify({
          type: 'warning',
          title: 'Request approved with conflicts',
          description: `Timetable updated, but ${freshConflicts.length} new overlap(s) were detected.`,
        });
      } else {
        notify({
          type: 'success',
          title: 'Request approved & applied',
          description: `Moved class to ${updatedSchedule.dayOfWeek} ${updatedSchedule.startTime}–${updatedSchedule.endTime} conflict-free.`,
        });
      }

      return { ok: true, conflictsFound: freshConflicts.length };
    },
    [commitState, notify],
  );

  // CRUD Operations
  const saveFaculty = useCallback(
    (item: UpsertInput<Faculty>): Faculty => {
      const curr = stateRef.current;
      const { nextList, saved, isNew } = upsertById(curr.faculty, item);
      commitState({ ...curr, faculty: nextList });
      notify({
        type: 'success',
        title: isNew ? 'Faculty added' : 'Faculty updated',
        description: `${saved.firstName} ${saved.lastName} saved.`,
      });
      return saved;
    },
    [commitState, notify],
  );

  const deleteFaculty = useCallback(
    (id: number) => {
      const curr = stateRef.current;
      commitState({ ...curr, faculty: curr.faculty.filter((f) => f.id !== id) });
      notify({ type: 'info', title: 'Faculty removed' });
    },
    [commitState, notify],
  );

  const saveClassroom = useCallback(
    (item: UpsertInput<Classroom>): Classroom => {
      const curr = stateRef.current;
      const { nextList, saved, isNew } = upsertById(curr.classrooms, item);
      commitState({ ...curr, classrooms: nextList });
      notify({
        type: 'success',
        title: isNew ? 'Classroom added' : 'Classroom updated',
        description: `${saved.roomCode} saved.`,
      });
      return saved;
    },
    [commitState, notify],
  );

  const deleteClassroom = useCallback(
    (id: number) => {
      const curr = stateRef.current;
      commitState({ ...curr, classrooms: curr.classrooms.filter((c) => c.id !== id) });
      notify({ type: 'info', title: 'Classroom removed' });
    },
    [commitState, notify],
  );

  const saveSubject = useCallback(
    (item: UpsertInput<Subject>): Subject => {
      const curr = stateRef.current;
      const { nextList, saved, isNew } = upsertById(curr.subjects, item);
      commitState({ ...curr, subjects: nextList });
      notify({
        type: 'success',
        title: isNew ? 'Subject added' : 'Subject updated',
        description: `${saved.subjectCode} — ${saved.subjectName} saved.`,
      });
      return saved;
    },
    [commitState, notify],
  );

  const deleteSubject = useCallback(
    (id: number) => {
      const curr = stateRef.current;
      commitState({ ...curr, subjects: curr.subjects.filter((s) => s.id !== id) });
      notify({ type: 'info', title: 'Subject removed' });
    },
    [commitState, notify],
  );

  const saveSection = useCallback(
    (item: UpsertInput<Section>): Section => {
      const curr = stateRef.current;
      const { nextList, saved, isNew } = upsertById(curr.sections, item);
      commitState({ ...curr, sections: nextList });
      notify({
        type: 'success',
        title: isNew ? 'Section added' : 'Section updated',
        description: `${saved.sectionName} saved.`,
      });
      return saved;
    },
    [commitState, notify],
  );

  const deleteSection = useCallback(
    (id: number) => {
      const curr = stateRef.current;
      commitState({ ...curr, sections: curr.sections.filter((s) => s.id !== id) });
      notify({ type: 'info', title: 'Section removed' });
    },
    [commitState, notify],
  );

  const saveDepartment = useCallback(
    (item: UpsertInput<Department>): Department => {
      const curr = stateRef.current;
      const { nextList, saved, isNew } = upsertById(curr.departments, item);
      commitState({ ...curr, departments: nextList });
      notify({
        type: 'success',
        title: isNew ? 'Department added' : 'Department updated',
        description: `${saved.departmentCode} saved.`,
      });
      return saved;
    },
    [commitState, notify],
  );

  const deleteDepartment = useCallback(
    (id: number) => {
      const curr = stateRef.current;
      commitState({ ...curr, departments: curr.departments.filter((d) => d.id !== id) });
      notify({ type: 'info', title: 'Department removed' });
    },
    [commitState, notify],
  );

  const toggleUserActive = useCallback(
    (userId: number) => {
      const curr = stateRef.current;
      const target = curr.users.find((u) => u.id === userId);
      if (!target) return;

      const nextActive = !target.isActive;
      const nextCurrentUserId =
        !nextActive && curr.currentUserId === userId ? null : curr.currentUserId;

      commitState({
        ...curr,
        users: curr.users.map((u) => (u.id === userId ? { ...u, isActive: nextActive } : u)),
        currentUserId: nextCurrentUserId,
      });
      notify({
        type: 'info',
        title: nextActive ? 'Account activated' : 'Account deactivated',
        description: `${target.username} is now ${nextActive ? 'active' : 'inactive'}.`,
      });
    },
    [commitState, notify],
  );

  const resetDemoData = useCallback(() => {
    const fresh = cloneSeedState();
    commitState(fresh);
    notify({
      type: 'info',
      title: 'Demo data restored',
      description: 'All schedules, conflicts, requests, and accounts reset to initial defaults.',
    });
  }, [commitState, notify]);

  const value = useMemo<SchedulaContextValue>(
    () => ({
      state,
      currentUser,
      toasts,
      dismissToast,
      notify,
      getDepartmentName,
      getSectionLabel,
      getSubjectById,
      getFacultyById,
      getClassroomById,
      getSectionById,
      login,
      loginAsDemo,
      register,
      logout,
      updateProfile,
      changePassword,
      checkScheduleConflicts,
      createSchedule,
      updateSchedule,
      deleteSchedule,
      rescanConflicts,
      resolveConflict,
      submitRequest,
      reviewRequest,
      saveFaculty,
      deleteFaculty,
      saveClassroom,
      deleteClassroom,
      saveSubject,
      deleteSubject,
      saveSection,
      deleteSection,
      saveDepartment,
      deleteDepartment,
      toggleUserActive,
      resetDemoData,
    }),
    [
      state,
      currentUser,
      toasts,
      dismissToast,
      notify,
      getDepartmentName,
      getSectionLabel,
      getSubjectById,
      getFacultyById,
      getClassroomById,
      getSectionById,
      login,
      loginAsDemo,
      register,
      logout,
      updateProfile,
      changePassword,
      checkScheduleConflicts,
      createSchedule,
      updateSchedule,
      deleteSchedule,
      rescanConflicts,
      resolveConflict,
      submitRequest,
      reviewRequest,
      saveFaculty,
      deleteFaculty,
      saveClassroom,
      deleteClassroom,
      saveSubject,
      deleteSubject,
      saveSection,
      deleteSection,
      saveDepartment,
      deleteDepartment,
      toggleUserActive,
      resetDemoData,
    ],
  );

  return <SchedulaContext.Provider value={value}>{children}</SchedulaContext.Provider>;
};

export function useSchedula(): SchedulaContextValue {
  const ctx = useContext(SchedulaContext);
  if (!ctx) {
    throw new Error('useSchedula must be used within a SchedulaProvider.');
  }
  return ctx;
}
