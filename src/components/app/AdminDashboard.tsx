import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  BarChart3,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Edit3,
  FileCheck2,
  LayoutGrid,
  List,
  Plus,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Trash2,
  Users,
  Wand2,
  X,
  XCircle,
} from 'lucide-react';
import { useSchedula } from '../../store/schedulaStore';
import type {
  AdminModule,
  DayOfWeek,
  ScheduleItem,
} from '../../types/schedula';
import { DAYS_OF_WEEK, TimetableGrid, formatTime12h } from './TimetableGrid';

export interface AdminDashboardProps {
  activeModule: Extract<
    AdminModule,
    'dashboard' | 'schedules' | 'conflicts' | 'requests'
  >;
  onNavigateModule: (module: AdminModule) => void;
}

const COLOR_TAGS: Array<NonNullable<ScheduleItem['colorTag']>> = [
  'solar',
  'amber',
  'emerald',
  'sky',
  'slate',
];

function timeMinutes(hhmm: string): number {
  const [h = '0', m = '0'] = hhmm.split(':');
  return (Number.parseInt(h, 10) || 0) * 60 + (Number.parseInt(m, 10) || 0);
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  activeModule,
  onNavigateModule,
}) => {
  const {
    state,
    getDepartmentName,
    getSubjectById,
    getFacultyById,
    getClassroomById,
    getSectionById,
    checkScheduleConflicts,
    createSchedule,
    updateSchedule,
    deleteSchedule,
    rescanConflicts,
    resolveConflict,
    reviewRequest,
  } = useSchedula();

  // Dashboard chart interactive day selection & hover preview
  const [selectedChartDay, setSelectedChartDay] = useState<DayOfWeek | null>(
    null
  );
  const [hoveredChartDay, setHoveredChartDay] = useState<DayOfWeek | null>(null);

  // Schedules view state
  const [scheduleViewMode, setScheduleViewMode] = useState<
    'timetable' | 'table'
  >('timetable');
  const [filterDept, setFilterDept] = useState<string>('ALL');
  const [filterSectionId, setFilterSectionId] = useState<string>('ALL');
  const [filterDay, setFilterDay] = useState<string>('ALL');

  // Schedule Create/Edit Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingScheduleId, setEditingScheduleId] = useState<number | null>(
    null
  );
  const [formSectionId, setFormSectionId] = useState<number>(
    state.sections[0]?.id ?? 1
  );
  const [formSubjectId, setFormSubjectId] = useState<number>(
    state.subjects[0]?.id ?? 1
  );
  const [formFacultyId, setFormFacultyId] = useState<number>(
    state.faculty[0]?.id ?? 1
  );
  const [formClassroomId, setFormClassroomId] = useState<number>(
    state.classrooms[0]?.id ?? 1
  );
  const [formDay, setFormDay] = useState<DayOfWeek>('Monday');
  const [formStartTime, setFormStartTime] = useState('08:00');
  const [formEndTime, setFormEndTime] = useState('09:30');
  const [formSemester, setFormSemester] =
    useState<ScheduleItem['semester']>('1st');
  const [formSchoolYear, setFormSchoolYear] = useState('2026-2027');
  const [formColorTag, setFormColorTag] =
    useState<NonNullable<ScheduleItem['colorTag']>>('solar');
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  // Conflicts filter
  const [conflictTab, setConflictTab] = useState<
    'unresolved' | 'resolved' | 'all'
  >('unresolved');

  const activeSchedules = useMemo(
    () => state.schedules.filter((s) => s.status === 'active'),
    [state.schedules]
  );

  const unresolvedConflicts = useMemo(
    () => state.conflicts.filter((c) => c.resolvedStatus === 'unresolved'),
    [state.conflicts]
  );

  const resolvedConflicts = useMemo(
    () => state.conflicts.filter((c) => c.resolvedStatus === 'resolved'),
    [state.conflicts]
  );

  const conflictScheduleIds = useMemo(() => {
    const ids = new Set<number>();
    for (const c of unresolvedConflicts) {
      ids.add(c.scheduleAId);
      ids.add(c.scheduleBId);
    }
    return ids;
  }, [unresolvedConflicts]);

  const pendingRequests = useMemo(
    () => state.requests.filter((r) => r.status === 'pending'),
    [state.requests]
  );

  // Room utilization per day (Mon-Sat)
  const utilizationByDay = useMemo(() => {
    const totalRooms = Math.max(1, state.classrooms.length);
    // Assume 10 available hours/day per room as 100% baseline
    const maxMinutesPerDay = totalRooms * 10 * 60;

    return DAYS_OF_WEEK.map((day) => {
      const dayItems = activeSchedules.filter((s) => s.dayOfWeek === day);
      const bookedMinutes = dayItems.reduce((sum, item) => {
        const diff = Math.max(
          0,
          timeMinutes(item.endTime) - timeMinutes(item.startTime)
        );
        return sum + diff;
      }, 0);
      const pct = Math.min(
        100,
        Math.round((bookedMinutes / maxMinutesPerDay) * 100)
      );
      const uniqueRooms = new Set(dayItems.map((d) => d.classroomId)).size;
      return {
        day,
        shortDay: day.slice(0, 3),
        sessions: dayItems.length,
        hours: (bookedMinutes / 60).toFixed(1),
        uniqueRooms,
        pct,
      };
    });
  }, [activeSchedules, state.classrooms.length]);

  const maxChartSessions = useMemo(
    () => Math.max(1, ...utilizationByDay.map((d) => d.sessions)),
    [utilizationByDay]
  );

  const totalWeeklyHours = useMemo(
    () =>
      utilizationByDay
        .reduce((sum, d) => sum + Number.parseFloat(d.hours), 0)
        .toFixed(1),
    [utilizationByDay]
  );

  // Filtered schedules for Schedules module
  const filteredSchedules = useMemo(() => {
    return activeSchedules.filter((s) => {
      if (filterDept !== 'ALL') {
        const sec = getSectionById(s.sectionId);
        if (sec?.departmentCode !== filterDept) return false;
      }
      if (filterSectionId !== 'ALL') {
        if (s.sectionId !== Number(filterSectionId)) return false;
      }
      if (filterDay !== 'ALL') {
        if (s.dayOfWeek !== filterDay) return false;
      }
      return true;
    });
  }, [
    activeSchedules,
    filterDept,
    filterSectionId,
    filterDay,
    getSectionById,
  ]);

  const filteredSectionOptions = useMemo(() => {
    if (filterDept === 'ALL') return state.sections;
    return state.sections.filter((s) => s.departmentCode === filterDept);
  }, [state.sections, filterDept]);

  // Live conflict check inside modal
  const liveModalConflicts = useMemo(() => {
    if (!modalOpen) return [];
    if (timeMinutes(formStartTime) >= timeMinutes(formEndTime)) return [];
    const candidate: Omit<ScheduleItem, 'id'> = {
      sectionId: formSectionId,
      subjectId: formSubjectId,
      facultyId: formFacultyId,
      classroomId: formClassroomId,
      dayOfWeek: formDay,
      startTime: formStartTime,
      endTime: formEndTime,
      semester: formSemester,
      schoolYear: formSchoolYear,
      status: 'active',
      colorTag: formColorTag,
    };
    return checkScheduleConflicts(candidate, editingScheduleId ?? undefined);
  }, [
    modalOpen,
    formSectionId,
    formSubjectId,
    formFacultyId,
    formClassroomId,
    formDay,
    formStartTime,
    formEndTime,
    formSemester,
    formSchoolYear,
    formColorTag,
    editingScheduleId,
    checkScheduleConflicts,
  ]);

  const openCreateModal = () => {
    setEditingScheduleId(null);
    setFormSectionId(state.sections[0]?.id ?? 1);
    setFormSubjectId(state.subjects[0]?.id ?? 1);
    setFormFacultyId(state.faculty[0]?.id ?? 1);
    setFormClassroomId(state.classrooms[0]?.id ?? 1);
    setFormDay('Monday');
    setFormStartTime('08:00');
    setFormEndTime('09:30');
    setFormSemester('1st');
    setFormSchoolYear('2026-2027');
    setFormColorTag('solar');
    setFormError(null);
    setConfirmDeleteId(null);
    setModalOpen(true);
  };

  const openEditModal = (item: ScheduleItem) => {
    setEditingScheduleId(item.id);
    setFormSectionId(item.sectionId);
    setFormSubjectId(item.subjectId);
    setFormFacultyId(item.facultyId);
    setFormClassroomId(item.classroomId);
    setFormDay(item.dayOfWeek);
    setFormStartTime(item.startTime);
    setFormEndTime(item.endTime);
    setFormSemester(item.semester);
    setFormSchoolYear(item.schoolYear);
    setFormColorTag(item.colorTag ?? 'solar');
    setFormError(null);
    setConfirmDeleteId(null);
    setModalOpen(true);
  };

  const handleSaveSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (timeMinutes(formStartTime) >= timeMinutes(formEndTime)) {
      setFormError('End time must be strictly after start time.');
      return;
    }
    const payload: Omit<ScheduleItem, 'id'> = {
      sectionId: formSectionId,
      subjectId: formSubjectId,
      facultyId: formFacultyId,
      classroomId: formClassroomId,
      dayOfWeek: formDay,
      startTime: formStartTime,
      endTime: formEndTime,
      semester: formSemester,
      schoolYear: formSchoolYear,
      status: 'active',
      colorTag: formColorTag,
    };

    if (editingScheduleId !== null) {
      updateSchedule(editingScheduleId, payload);
    } else {
      createSchedule(payload);
    }
    setModalOpen(false);
  };

  // ==========================================
  // 1. DASHBOARD OVERVIEW
  // ==========================================
  if (activeModule === 'dashboard') {
    const inspectedDay = hoveredChartDay ?? selectedChartDay;
    const activeDayInfo = inspectedDay
      ? utilizationByDay.find((d) => d.day === inspectedDay)
      : null;

    return (
      <div className="space-y-6">
        {/* 4 KPI Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <button
            type="button"
            onClick={() => onNavigateModule('schedules')}
            className="group rounded-2xl border border-[#0F1117]/8 bg-white p-5 text-left transition-all hover:border-[#FF6B1A]/35 hover:shadow-[0_10px_28px_-14px_rgba(15,17,23,0.12)]"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#5B6270]">
                Total Schedules
              </span>
              <Calendar className="h-4 w-4 text-[#8E95A3] transition-colors group-hover:text-[#FF6B1A]" />
            </div>
            <p className="tabular-nums mt-3 text-3xl font-extrabold tracking-tight text-[#0F1117]">
              {activeSchedules.length}
            </p>
            <p className="mt-1.5 text-xs text-[#8E95A3]">
              Across {state.sections.length} active sections
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigateModule('classrooms')}
            className="group rounded-2xl border border-[#0F1117]/8 bg-white p-5 text-left transition-all hover:border-[#FF6B1A]/35 hover:shadow-[0_10px_28px_-14px_rgba(15,17,23,0.12)]"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#5B6270]">
                Classrooms
              </span>
              <Building2 className="h-4 w-4 text-[#8E95A3] transition-colors group-hover:text-[#FF6B1A]" />
            </div>
            <p className="tabular-nums mt-3 text-3xl font-extrabold tracking-tight text-[#0F1117]">
              {state.classrooms.length}
            </p>
            <p className="mt-1.5 text-xs text-[#8E95A3]">
              {state.classrooms.filter((c) => c.isAvailable).length} rooms
              available
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigateModule('faculty')}
            className="group rounded-2xl border border-[#0F1117]/8 bg-white p-5 text-left transition-all hover:border-[#FF6B1A]/35 hover:shadow-[0_10px_28px_-14px_rgba(15,17,23,0.12)]"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#5B6270]">
                Faculty
              </span>
              <Users className="h-4 w-4 text-[#8E95A3] transition-colors group-hover:text-[#FF6B1A]" />
            </div>
            <p className="tabular-nums mt-3 text-3xl font-extrabold tracking-tight text-[#0F1117]">
              {state.faculty.filter((f) => f.isActive).length}
            </p>
            <p className="mt-1.5 text-xs text-[#8E95A3]">
              {state.departments.length} academic programs
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigateModule('conflicts')}
            className={`group rounded-2xl border p-5 text-left transition-all hover:shadow-[0_10px_28px_-14px_rgba(15,17,23,0.12)] ${
              unresolvedConflicts.length > 0
                ? 'border-rose-200 bg-rose-50/35 hover:border-rose-300'
                : 'border-[#0F1117]/8 bg-white hover:border-emerald-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#5B6270]">
                Unresolved Conflicts
              </span>
              {unresolvedConflicts.length > 0 ? (
                <AlertTriangle className="h-4 w-4 text-rose-600" />
              ) : (
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              )}
            </div>
            <p
              className={`tabular-nums mt-3 text-3xl font-extrabold tracking-tight ${
                unresolvedConflicts.length > 0
                  ? 'text-rose-600'
                  : 'text-emerald-600'
              }`}
            >
              {unresolvedConflicts.length}
            </p>
            <p className="mt-1.5 text-xs text-[#8E95A3]">
              {unresolvedConflicts.length > 0
                ? 'Open Conflict Center'
                : 'All schedules conflict-free'}
            </p>
          </button>
        </div>

        {/* Interactive Chart + Quick Actions & Recent Activity */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Mon-Sat Room Utilization Bar Chart */}
          <div className="rounded-2xl border border-[#0F1117]/8 bg-white p-6 shadow-[0_1px_3px_rgba(15,17,23,0.03)] lg:col-span-7">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-[#FF6B1A]" />
                  <h3 className="text-sm font-bold text-[#0F1117]">
                    Mon–Sat Room Utilization
                  </h3>
                </div>
                <p className="mt-0.5 text-xs text-[#5B6270]">
                  Hover or click a day column to inspect scheduled hours and
                  room occupancy.
                </p>
              </div>
              {activeDayInfo ? (
                <div className="rounded-xl border border-[#FFD4B8] bg-[#FFF7F2] px-3.5 py-2 text-right">
                  <p className="text-[11px] font-bold text-[#FF6B1A]">
                    {activeDayInfo.day} · {activeDayInfo.pct}% capacity
                  </p>
                  <p className="tabular-nums text-xs font-semibold text-[#0F1117]">
                    {activeDayInfo.sessions} classes · {activeDayInfo.hours} hrs ·{' '}
                    {activeDayInfo.uniqueRooms} rooms
                  </p>
                </div>
              ) : (
                <div className="rounded-xl border border-[#0F1117]/8 bg-[#F8F9FB] px-3.5 py-2 text-right">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#8E95A3]">
                    Weekly Total
                  </p>
                  <p className="tabular-nums text-xs font-bold text-[#0F1117]">
                    {activeSchedules.length} classes · {totalWeeklyHours} hrs
                  </p>
                </div>
              )}
            </div>

            <div
              className="relative mt-6 grid grid-cols-6 items-end gap-2.5 pt-3 sm:gap-3.5"
              onMouseLeave={() => setHoveredChartDay(null)}
            >
              {utilizationByDay.map((bar) => {
                const heightPct =
                  bar.sessions === 0
                    ? 6
                    : Math.max(
                        16,
                        Math.round((bar.sessions / maxChartSessions) * 100)
                      );
                const isSelected = selectedChartDay === bar.day;
                const isInspected = inspectedDay === bar.day;
                const hasFocus = inspectedDay !== null;

                return (
                  <button
                    key={bar.day}
                    type="button"
                    onMouseEnter={() => setHoveredChartDay(bar.day)}
                    onFocus={() => setHoveredChartDay(bar.day)}
                    onBlur={() => setHoveredChartDay(null)}
                    onClick={() =>
                      setSelectedChartDay((prev) =>
                        prev === bar.day ? null : bar.day
                      )
                    }
                    className="group flex flex-col items-center focus:outline-none"
                  >
                    <span
                      className={`tabular-nums mb-1.5 text-xs font-bold transition-colors ${
                        isInspected ? 'text-[#FF6B1A]' : 'text-[#0F1117]'
                      }`}
                    >
                      {bar.sessions}
                    </span>
                    <div
                      className={`relative flex h-44 w-full items-end justify-center overflow-hidden rounded-xl border p-2 transition-colors ${
                        isInspected
                          ? 'border-[#FFD4B8] bg-[#FFF7F2]/75'
                          : 'border-[#0F1117]/6 bg-[#F8F9FB]'
                      }`}
                    >
                      {/* Subtle mid-line reference */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-2 top-1/2 border-t border-dashed border-[#0F1117]/8"
                      />
                      <div
                        style={{ height: `${heightPct}%` }}
                        className={`relative z-10 w-full max-w-[40px] rounded-lg transition-all duration-300 ease-out ${
                          isInspected
                            ? 'bg-[#FF6B1A] shadow-[0_8px_18px_-4px_rgba(255,107,26,0.45)]'
                            : hasFocus
                              ? 'bg-[#FF6B1A]/30'
                              : 'bg-[#FF6B1A]/80 group-hover:bg-[#FF6B1A]'
                        } ${
                          isSelected
                            ? 'ring-2 ring-[#FF6B1A] ring-offset-2 ring-offset-[#FFF7F2]'
                            : ''
                        }`}
                      />
                    </div>
                    <span
                      className={`mt-2 text-xs font-bold transition-colors ${
                        isInspected ? 'text-[#FF6B1A]' : 'text-[#0F1117]'
                      }`}
                    >
                      {bar.shortDay}
                    </span>
                    <span className="tabular-nums text-[10px] font-medium text-[#8E95A3]">
                      {bar.hours}h
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Actions & Recent Activity */}
          <div className="space-y-5 lg:col-span-5">
            {/* Quick Actions */}
            <div className="rounded-2xl border border-[#0F1117]/8 bg-white p-5 shadow-[0_1px_3px_rgba(15,17,23,0.03)]">
              <h3 className="text-sm font-bold text-[#0F1117]">
                Quick Actions
              </h3>
              <div className="mt-3 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onNavigateModule('schedules');
                    openCreateModal();
                  }}
                  className="solar-cta flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold"
                >
                  <Plus className="h-3.5 w-3.5" />
                  New Schedule
                </button>
                <button
                  type="button"
                  onClick={() => {
                    rescanConflicts();
                    onNavigateModule('conflicts');
                  }}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-[#0F1117]/12 bg-white px-3 py-2.5 text-xs font-bold text-[#0F1117] transition-colors hover:border-[#FF6B1A]/40 hover:bg-[#FFF7F2]"
                >
                  <RefreshCw className="h-3.5 w-3.5 text-[#FF6B1A]" />
                  Scan Conflicts
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateModule('requests')}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-[#0F1117]/12 bg-white px-3 py-2.5 text-xs font-bold text-[#0F1117] transition-colors hover:border-[#FF6B1A]/40 hover:bg-[#FFF7F2]"
                >
                  <FileCheck2 className="h-3.5 w-3.5 text-[#FF6B1A]" />
                  Requests ({pendingRequests.length})
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateModule('departments')}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-[#0F1117]/12 bg-white px-3 py-2.5 text-xs font-bold text-[#0F1117] transition-colors hover:border-[#FF6B1A]/40 hover:bg-[#FFF7F2]"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#FF6B1A]" />
                  Programs ({state.departments.length})
                </button>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="rounded-2xl border border-[#0F1117]/8 bg-white p-5 shadow-[0_1px_3px_rgba(15,17,23,0.03)]">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#0F1117]">
                  Recent Activity
                </h3>
                <span className="text-[11px] font-semibold text-[#8E95A3]">
                  Live Feed
                </span>
              </div>

              <div className="mt-3 space-y-2.5">
                {unresolvedConflicts.slice(0, 2).map((c) => (
                  <button
                    key={`act-conf-${c.id}`}
                    type="button"
                    onClick={() => onNavigateModule('conflicts')}
                    className="flex w-full items-start gap-3 rounded-xl border border-rose-200/80 bg-rose-50/40 p-3 text-left transition-colors hover:bg-rose-50"
                  >
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#0F1117]">
                        {c.conflictType} Detected
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-[11px] text-[#5B6270]">
                        {c.description}
                      </p>
                    </div>
                  </button>
                ))}

                {state.requests.slice(0, 3).map((req) => {
                  const fac = getFacultyById(req.facultyId);
                  return (
                    <button
                      key={`act-req-${req.id}`}
                      type="button"
                      onClick={() => onNavigateModule('requests')}
                      className="flex w-full items-start gap-3 rounded-xl border border-[#0F1117]/8 bg-[#F8F9FB] p-3 text-left transition-colors hover:border-[#FFD4B8] hover:bg-[#FFF7F2]"
                    >
                      <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#FF6B1A]" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-xs font-bold text-[#0F1117]">
                            {req.requestType} ·{' '}
                            {fac
                              ? `${fac.firstName} ${fac.lastName}`
                              : 'Faculty'}
                          </p>
                          <span className="text-[10px] font-bold capitalize text-[#FF6B1A]">
                            {req.status}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate text-[11px] text-[#5B6270]">
                          {req.preferredDay}{' '}
                          {formatTime12h(req.preferredStartTime)} — {req.reason}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // 2. SCHEDULES MODULE
  // ==========================================
  if (activeModule === 'schedules') {
    return (
      <div className="space-y-5">
        {/* Controls Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#0F1117]/8 bg-white p-3.5 shadow-[0_1px_3px_rgba(15,17,23,0.03)]">
          <div className="flex flex-wrap items-center gap-2.5">
            {/* View Toggle */}
            <div className="flex rounded-xl border border-[#0F1117]/8 bg-[#F8F9FB] p-0.5">
              <button
                type="button"
                onClick={() => setScheduleViewMode('timetable')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                  scheduleViewMode === 'timetable'
                    ? 'bg-[#FF6B1A] text-white'
                    : 'text-[#5B6270] hover:text-[#0F1117]'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                Timetable View
              </button>
              <button
                type="button"
                onClick={() => setScheduleViewMode('table')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                  scheduleViewMode === 'table'
                    ? 'bg-[#FF6B1A] text-white'
                    : 'text-[#5B6270] hover:text-[#0F1117]'
                }`}
              >
                <List className="h-3.5 w-3.5" />
                Table View
              </button>
            </div>

            {/* Department Filter */}
            <select
              aria-label="Filter by department"
              value={filterDept}
              onChange={(e) => {
                setFilterDept(e.target.value);
                setFilterSectionId('ALL');
              }}
              className="rounded-xl border border-[#0F1117]/10 bg-white px-3 py-2 text-xs font-semibold text-[#0F1117] focus:border-[#FF6B1A] focus:outline-none"
            >
              <option value="ALL">All Departments</option>
              {state.departments.map((d) => (
                <option key={d.id} value={d.departmentCode}>
                  {d.departmentCode}
                </option>
              ))}
            </select>

            {/* Section Filter */}
            <select
              aria-label="Filter by section"
              value={filterSectionId}
              onChange={(e) => setFilterSectionId(e.target.value)}
              className="rounded-xl border border-[#0F1117]/10 bg-white px-3 py-2 text-xs font-semibold text-[#0F1117] focus:border-[#FF6B1A] focus:outline-none"
            >
              <option value="ALL">All Sections</option>
              {filteredSectionOptions.map((s) => (
                <option key={s.id} value={String(s.id)}>
                  {s.sectionName}
                </option>
              ))}
            </select>

            {/* Day Filter */}
            <select
              aria-label="Filter by day"
              value={filterDay}
              onChange={(e) => setFilterDay(e.target.value)}
              className="rounded-xl border border-[#0F1117]/10 bg-white px-3 py-2 text-xs font-semibold text-[#0F1117] focus:border-[#FF6B1A] focus:outline-none"
            >
              <option value="ALL">All Days</option>
              {DAYS_OF_WEEK.map((day) => (
                <option key={day} value={day}>
                  {day}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="solar-cta inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold"
          >
            <Plus className="h-4 w-4" />
            Create Schedule
          </button>
        </div>

        {/* Timetable or Table */}
        {scheduleViewMode === 'timetable' ? (
          <TimetableGrid
            schedules={filteredSchedules}
            onSelectSchedule={openEditModal}
            highlightConflictIds={conflictScheduleIds}
            showSection
            showFaculty
            emptyTitle="No schedules match these filters"
            emptyDescription="Adjust the department, section, or day filter, or create a new class schedule."
          />
        ) : (
          <div className="overflow-hidden rounded-2xl border border-[#0F1117]/8 bg-white shadow-[0_1px_3px_rgba(15,17,23,0.03)]">
            <div className="thin-scroll overflow-x-auto">
              <table className="w-full min-w-[820px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#0F1117]/8 bg-[#F7F8FA] text-[11px] font-semibold uppercase tracking-wider text-[#8E95A3]">
                    <th className="px-5 py-3.5">Subject</th>
                    <th className="px-5 py-3.5">Section</th>
                    <th className="px-5 py-3.5">Faculty</th>
                    <th className="px-5 py-3.5">Day &amp; Time</th>
                    <th className="px-5 py-3.5">Room</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#0F1117]/6 text-sm">
                  {filteredSchedules.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-5 py-12 text-center text-xs text-[#5B6270]"
                      >
                        No schedules match the selected filters.
                      </td>
                    </tr>
                  ) : (
                    filteredSchedules.map((item) => {
                      const subj = getSubjectById(item.subjectId);
                      const sec = getSectionById(item.sectionId);
                      const fac = getFacultyById(item.facultyId);
                      const room = getClassroomById(item.classroomId);
                      const hasConflict = conflictScheduleIds.has(item.id);

                      return (
                        <tr
                          key={item.id}
                          className={`transition-colors hover:bg-[#F7F8FA]/70 ${
                            hasConflict ? 'bg-rose-50/30' : ''
                          }`}
                        >
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-2">
                              <span className="rounded-lg bg-[#FFF3EB] px-2 py-0.5 text-xs font-bold text-[#FF6B1A]">
                                {subj?.subjectCode ?? 'SUBJ'}
                              </span>
                              <span className="font-semibold text-[#0F1117]">
                                {subj?.subjectName ?? 'Unknown'}
                              </span>
                              {hasConflict && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                                  <AlertTriangle className="h-3 w-3" />
                                  Conflict
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="px-5 py-3.5 text-xs font-bold text-[#0F1117]">
                            {sec?.sectionName ?? '-'}
                          </td>
                          <td className="px-5 py-3.5 text-xs text-[#5B6270]">
                            {fac ? `${fac.firstName} ${fac.lastName}` : '-'}
                          </td>
                          <td className="tabular-nums px-5 py-3.5 text-xs font-medium text-[#0F1117]">
                            {item.dayOfWeek} · {formatTime12h(item.startTime)} –{' '}
                            {formatTime12h(item.endTime)}
                          </td>
                          <td className="px-5 py-3.5 text-xs font-semibold text-[#5B6270]">
                            {room?.roomCode ?? 'TBA'}
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => openEditModal(item)}
                                className="inline-flex items-center gap-1 rounded-lg border border-[#0F1117]/10 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0F1117] hover:border-[#FF6B1A]/40 hover:bg-[#FFF7F2]"
                              >
                                <Edit3 className="h-3 w-3 text-[#FF6B1A]" />
                                Edit
                              </button>
                              {confirmDeleteId === item.id ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    deleteSchedule(item.id);
                                    setConfirmDeleteId(null);
                                  }}
                                  className="rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-rose-700"
                                >
                                  Confirm
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(item.id)}
                                  aria-label="Delete schedule"
                                  className="rounded-lg border border-[#0F1117]/10 bg-white p-1.5 text-[#8E95A3] hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Create / Edit Schedule Modal */}
        <AnimatePresence>
          {modalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setModalOpen(false)}
                className="fixed inset-0 bg-[#0F1117]/30 backdrop-blur-[2px]"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 12 }}
                transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                className="relative z-10 max-h-[90dvh] w-full max-w-xl overflow-hidden rounded-3xl border border-[#0F1117]/10 bg-white shadow-[0_24px_60px_-16px_rgba(15,17,23,0.22)]"
              >
                <div className="flex items-center justify-between border-b border-[#0F1117]/8 px-6 py-4">
                  <div>
                    <h3 className="text-base font-extrabold text-[#0F1117]">
                      {editingScheduleId !== null
                        ? 'Edit Schedule Block'
                        : 'Create Class Schedule'}
                    </h3>
                    <p className="text-xs text-[#5B6270]">
                      Live conflict detection runs automatically as you configure
                      room, faculty, and time.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="rounded-xl p-1.5 text-[#8E95A3] hover:bg-[#F7F8FA] hover:text-[#0F1117]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <form
                  onSubmit={handleSaveSchedule}
                  className="thin-scroll max-h-[calc(90dvh-72px)] space-y-4 overflow-y-auto p-6"
                >
                  {/* Live Conflict Detection Warning Banner */}
                  {liveModalConflicts.length > 0 ? (
                    <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4">
                      <div className="flex items-center gap-2 text-xs font-extrabold text-rose-700">
                        <ShieldAlert className="h-4 w-4 shrink-0" />
                        {liveModalConflicts.length} Live Schedule Conflict
                        {liveModalConflicts.length === 1 ? '' : 's'} Detected
                      </div>
                      <ul className="mt-2 space-y-1 text-xs text-rose-700/90">
                        {liveModalConflicts.map((c, i) => (
                          <li key={i} className="leading-relaxed">
                            <span className="font-bold">{c.conflictType}:</span>{' '}
                            {c.description}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50/70 px-4 py-2.5 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      Slot verified conflict-free across rooms, faculty, and
                      sections.
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#0F1117]">
                        Section
                      </label>
                      <select
                        value={formSectionId}
                        onChange={(e) =>
                          setFormSectionId(Number(e.target.value))
                        }
                        className="w-full rounded-xl border border-[#0F1117]/12 bg-[#F7F8FA]/60 px-3 py-2.5 text-sm focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
                      >
                        {state.sections.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.sectionName} ({s.departmentCode})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#0F1117]">
                        Subject
                      </label>
                      <select
                        value={formSubjectId}
                        onChange={(e) =>
                          setFormSubjectId(Number(e.target.value))
                        }
                        className="w-full rounded-xl border border-[#0F1117]/12 bg-[#F7F8FA]/60 px-3 py-2.5 text-sm focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
                      >
                        {state.subjects.map((sub) => (
                          <option key={sub.id} value={sub.id}>
                            {sub.subjectCode} — {sub.subjectName}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#0F1117]">
                        Faculty Instructor
                      </label>
                      <select
                        value={formFacultyId}
                        onChange={(e) =>
                          setFormFacultyId(Number(e.target.value))
                        }
                        className="w-full rounded-xl border border-[#0F1117]/12 bg-[#F7F8FA]/60 px-3 py-2.5 text-sm focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
                      >
                        {state.faculty.map((f) => (
                          <option key={f.id} value={f.id}>
                            {f.firstName} {f.lastName} ({f.departmentCode})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#0F1117]">
                        Classroom
                      </label>
                      <select
                        value={formClassroomId}
                        onChange={(e) =>
                          setFormClassroomId(Number(e.target.value))
                        }
                        className="w-full rounded-xl border border-[#0F1117]/12 bg-[#F7F8FA]/60 px-3 py-2.5 text-sm focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
                      >
                        {state.classrooms.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.roomCode} — {c.roomType} (Cap {c.capacity})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#0F1117]">
                        Day of Week
                      </label>
                      <select
                        value={formDay}
                        onChange={(e) =>
                          setFormDay(e.target.value as DayOfWeek)
                        }
                        className="w-full rounded-xl border border-[#0F1117]/12 bg-[#F7F8FA]/60 px-3 py-2.5 text-sm focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
                      >
                        {DAYS_OF_WEEK.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#0F1117]">
                        Start Time
                      </label>
                      <input
                        type="time"
                        value={formStartTime}
                        onChange={(e) => setFormStartTime(e.target.value)}
                        className="w-full rounded-xl border border-[#0F1117]/12 bg-[#F7F8FA]/60 px-3 py-2 text-sm focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#0F1117]">
                        End Time
                      </label>
                      <input
                        type="time"
                        value={formEndTime}
                        onChange={(e) => setFormEndTime(e.target.value)}
                        className="w-full rounded-xl border border-[#0F1117]/12 bg-[#F7F8FA]/60 px-3 py-2 text-sm focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#0F1117]">
                        Semester &amp; School Year
                      </label>
                      <div className="flex gap-2">
                        <select
                          value={formSemester}
                          onChange={(e) =>
                            setFormSemester(
                              e.target.value as ScheduleItem['semester']
                            )
                          }
                          className="w-28 rounded-xl border border-[#0F1117]/12 bg-[#F7F8FA]/60 px-2.5 py-2 text-xs font-semibold focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
                        >
                          <option value="1st">1st Sem</option>
                          <option value="2nd">2nd Sem</option>
                          <option value="Summer">Summer</option>
                        </select>
                        <input
                          type="text"
                          value={formSchoolYear}
                          onChange={(e) => setFormSchoolYear(e.target.value)}
                          className="flex-1 rounded-xl border border-[#0F1117]/12 bg-[#F7F8FA]/60 px-3 py-2 text-xs font-semibold focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#0F1117]">
                        Color Tag
                      </label>
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        {COLOR_TAGS.map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => setFormColorTag(tag)}
                            className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-bold capitalize transition-all ${
                              formColorTag === tag
                                ? 'border-[#FF6B1A] bg-[#FFF3EB] text-[#FF6B1A]'
                                : 'border-[#0F1117]/10 bg-white text-[#5B6270]'
                            }`}
                          >
                            {tag}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {formError && (
                    <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-700">
                      {formError}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#0F1117]/8 pt-4">
                    {editingScheduleId !== null ? (
                      confirmDeleteId === editingScheduleId ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              deleteSchedule(editingScheduleId);
                              setModalOpen(false);
                            }}
                            className="rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-rose-700"
                          >
                            Confirm Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-xl border border-[#0F1117]/12 px-3 py-2 text-xs font-semibold text-[#5B6270]"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(editingScheduleId)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-600 hover:bg-rose-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete Class
                        </button>
                      )
                    ) : (
                      <div />
                    )}

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setModalOpen(false)}
                        className="rounded-xl border border-[#0F1117]/12 bg-white px-4 py-2 text-xs font-bold text-[#5B6270] hover:text-[#0F1117]"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="solar-cta rounded-xl px-5 py-2 text-xs font-bold"
                      >
                        {editingScheduleId !== null
                          ? 'Save Changes'
                          : 'Create Schedule'}
                      </button>
                    </div>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // ==========================================
  // 3. CONFLICTS MODULE
  // ==========================================
  if (activeModule === 'conflicts') {
    const displayedConflicts =
      conflictTab === 'unresolved'
        ? unresolvedConflicts
        : conflictTab === 'resolved'
          ? resolvedConflicts
          : state.conflicts;

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#0F1117]/8 bg-white p-3.5 shadow-[0_1px_3px_rgba(15,17,23,0.03)]">
          <div className="flex flex-wrap items-center gap-1 rounded-xl border border-[#0F1117]/8 bg-[#F8F9FB] p-1">
            {(
              [
                {
                  id: 'unresolved',
                  label: `Unresolved (${unresolvedConflicts.length})`,
                },
                {
                  id: 'resolved',
                  label: `Resolved (${resolvedConflicts.length})`,
                },
                { id: 'all', label: `All (${state.conflicts.length})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setConflictTab(tab.id)}
                className={`rounded-xl px-3.5 py-2 text-xs font-bold transition-colors ${
                  conflictTab === tab.id
                    ? 'bg-white text-[#0F1117] shadow-sm ring-1 ring-[#0F1117]/8'
                    : 'text-[#5B6270] hover:text-[#0F1117]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => rescanConflicts()}
            className="solar-cta inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Re-Scan All
          </button>
        </div>

        {displayedConflicts.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#0F1117]/12 bg-[#F7F8FA]/60 px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-sm font-bold text-[#0F1117]">
              {conflictTab === 'unresolved'
                ? 'No unresolved conflicts'
                : 'No conflict records here'}
            </h3>
            <p className="mt-1 max-w-sm text-xs text-[#5B6270]">
              All rooms, faculty members, and sections are currently clean. Run
              Re-Scan All anytime to verify.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {displayedConflicts.map((conflict) => {
              const schedA = state.schedules.find(
                (s) => s.id === conflict.scheduleAId
              );
              const schedB = state.schedules.find(
                (s) => s.id === conflict.scheduleBId
              );
              const isUnresolved = conflict.resolvedStatus === 'unresolved';

              return (
                <div
                  key={conflict.id}
                  className={`rounded-2xl border bg-white p-5 shadow-[0_1px_3px_rgba(15,17,23,0.03)] ${
                    isUnresolved
                      ? 'border-rose-200'
                      : 'border-[#0F1117]/8 opacity-85'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            isUnresolved
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-emerald-50 text-emerald-700'
                          }`}
                        >
                          {isUnresolved ? (
                            <AlertTriangle className="h-3 w-3" />
                          ) : (
                            <CheckCircle2 className="h-3 w-3" />
                          )}
                          {conflict.conflictType}
                        </span>
                        <span className="rounded-full bg-[#F7F8FA] px-2.5 py-0.5 text-[11px] font-semibold capitalize text-[#5B6270]">
                          {conflict.resolvedStatus}
                        </span>
                      </div>

                      <p className="mt-2 text-sm font-semibold text-[#0F1117]">
                        {conflict.description}
                      </p>

                      {(schedA || schedB) && (
                        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                          {[schedA, schedB].map((sched, idx) => {
                            if (!sched) return null;
                            const subj = getSubjectById(sched.subjectId);
                            const sec = getSectionById(sched.sectionId);
                            const fac = getFacultyById(sched.facultyId);
                            const room = getClassroomById(sched.classroomId);
                            return (
                              <div
                                key={`${conflict.id}-${idx}`}
                                className="rounded-xl border border-[#0F1117]/8 bg-[#F7F8FA] px-3.5 py-2.5 text-xs"
                              >
                                <p className="font-bold text-[#0F1117]">
                                  {subj?.subjectCode} · {sec?.sectionName}
                                </p>
                                <p className="mt-0.5 text-[11px] text-[#5B6270]">
                                  {sched.dayOfWeek}{' '}
                                  {formatTime12h(sched.startTime)}–
                                  {formatTime12h(sched.endTime)} ·{' '}
                                  {room?.roomCode} ·{' '}
                                  {fac
                                    ? `${fac.firstName} ${fac.lastName}`
                                    : ''}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {isUnresolved && (
                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            resolveConflict(conflict.id, 'auto-shift')
                          }
                          className="solar-cta inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold"
                        >
                          <Wand2 className="h-3.5 w-3.5" />
                          Auto-Resolve
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            resolveConflict(conflict.id, 'mark-resolved')
                          }
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[#0F1117]/12 bg-white px-3.5 py-2 text-xs font-bold text-[#0F1117] hover:bg-[#F7F8FA]"
                        >
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                          Mark Resolved
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // ==========================================
  // 4. FACULTY REQUESTS MODULE
  // ==========================================
  const sortedRequests = [...state.requests].sort((a, b) => {
    if (a.status === 'pending' && b.status !== 'pending') return -1;
    if (a.status !== 'pending' && b.status === 'pending') return 1;
    return b.requestedAt.localeCompare(a.requestedAt);
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-[#0F1117]">
            Faculty Schedule Requests
          </h2>
          <p className="text-xs text-[#5B6270]">
            Approving a request automatically updates the master timetable and
            syncs all faculty and student views.
          </p>
        </div>
        <span className="rounded-full bg-[#FFF3EB] px-3 py-1 text-xs font-bold text-[#FF6B1A]">
          {pendingRequests.length} Pending Review
        </span>
      </div>

      {sortedRequests.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#0F1117]/12 bg-[#F7F8FA]/60 px-6 py-14 text-center">
          <p className="text-xs font-semibold text-[#0F1117]">
            No faculty requests submitted
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {sortedRequests.map((req) => {
            const fac = getFacultyById(req.facultyId);
            const linked = req.scheduleId
              ? state.schedules.find((s) => s.id === req.scheduleId)
              : undefined;
            const subj = linked ? getSubjectById(linked.subjectId) : undefined;
            const sec = linked ? getSectionById(linked.sectionId) : undefined;
            const prefRoom = req.preferredClassroomId
              ? getClassroomById(req.preferredClassroomId)
              : undefined;
            const currentRoom = linked
              ? getClassroomById(linked.classroomId)
              : undefined;

            return (
              <div
                key={req.id}
                className="rounded-2xl border border-[#0F1117]/8 bg-white p-5 shadow-[0_1px_3px_rgba(15,17,23,0.03)]"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg bg-[#FFF3EB] px-2.5 py-0.5 text-[11px] font-bold text-[#FF6B1A]">
                        {req.requestType}
                      </span>
                      <span className="text-sm font-bold text-[#0F1117]">
                        {fac ? `${fac.firstName} ${fac.lastName}` : 'Faculty'}
                      </span>
                      <span className="text-xs text-[#5B6270]">
                        {fac ? getDepartmentName(fac.departmentCode) : ''}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold capitalize ${
                          req.status === 'pending'
                            ? 'bg-[#FFF3EB] text-[#D95204]'
                            : req.status === 'approved'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {req.status}
                      </span>
                    </div>

                    <p className="text-xs leading-relaxed text-[#5B6270]">
                      {req.reason}
                    </p>

                    <div className="flex flex-wrap items-center gap-4 pt-1 text-xs">
                      {linked && (
                        <span className="rounded-lg bg-[#F7F8FA] px-2.5 py-1 text-[#5B6270]">
                          <strong className="text-[#0F1117]">Current:</strong>{' '}
                          {subj?.subjectCode} ({sec?.sectionName}) ·{' '}
                          {linked.dayOfWeek} {formatTime12h(linked.startTime)} ·{' '}
                          {currentRoom?.roomCode}
                        </span>
                      )}
                      <span className="rounded-lg bg-[#FFF7F2] px-2.5 py-1 font-medium text-[#0F1117] ring-1 ring-[#FFD4B8]">
                        <strong className="text-[#FF6B1A]">Requested:</strong>{' '}
                        {req.preferredDay}{' '}
                        {formatTime12h(req.preferredStartTime)}–
                        {formatTime12h(req.preferredEndTime)} ·{' '}
                        {prefRoom?.roomCode ?? 'Any room'}
                      </span>
                    </div>
                  </div>

                  {req.status === 'pending' && (
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => reviewRequest(req.id, 'approved')}
                        className="solar-cta inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => reviewRequest(req.id, 'rejected')}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-600 hover:bg-rose-100"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
