import React, { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useSchedula } from '../../store/schedulaStore';
import type { ActiveAppModule, DayOfWeek, Role } from '../../types/schedula';
import SpotlightCard from './SpotlightCard';

interface LivePreviewPageProps {
  onOpenWorkspace: (preferredRole?: Role, module?: ActiveAppModule) => void;
}

type PreviewTab = 'Overview' | 'Timetable' | 'Departments' | 'Conflicts';

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

const DAYS_SHORT: { day: DayOfWeek; label: string }[] = [
  { day: 'Monday', label: 'Mon' },
  { day: 'Tuesday', label: 'Tue' },
  { day: 'Wednesday', label: 'Wed' },
  { day: 'Thursday', label: 'Thu' },
  { day: 'Friday', label: 'Fri' },
  { day: 'Saturday', label: 'Sat' },
];

const MINI_SPARKLINES: Record<string, string> = {
  schedules: 'M2 18 L14 14 L26 16 L38 9 L50 11 L62 4',
  rooms: 'M2 16 L14 15 L26 11 L38 12 L50 7 L62 6',
  faculty: 'M2 14 L14 12 L26 13 L38 8 L50 9 L62 5',
  conflicts: 'M2 6 L14 9 L26 8 L38 14 L50 16 L62 17',
};

function parseMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return 0;
  return h * 60 + m;
}

function formatHours(hours: number): string {
  return Number.isInteger(hours) ? `${hours}h` : `${hours.toFixed(1)}h`;
}

export const LivePreviewPage: React.FC<LivePreviewPageProps> = ({
  onOpenWorkspace,
}) => {
  const {
    state,
    getSectionLabel,
    getSubjectById,
    getFacultyById,
    getClassroomById,
  } = useSchedula();
  const shouldReduceMotion = useReducedMotion();

  const [activeTab, setActiveTab] = useState<PreviewTab>('Overview');
  const [hoveredDay, setHoveredDay] = useState<DayOfWeek>('Wednesday');

  const activeSchedules = useMemo(
    () => state.schedules.filter((s) => s.status === 'active'),
    [state.schedules]
  );

  const unresolvedConflicts = useMemo(
    () => state.conflicts.filter((c) => c.resolvedStatus === 'unresolved'),
    [state.conflicts]
  );

  const dayUtilization = useMemo(() => {
    const stats = DAYS_SHORT.map(({ day, label }) => {
      const slots = activeSchedules.filter((s) => s.dayOfWeek === day);
      const totalHours = slots.reduce((sum, s) => {
        const diff = Math.max(0, parseMinutes(s.endTime) - parseMinutes(s.startTime));
        return sum + diff / 60;
      }, 0);
      return {
        day,
        label,
        count: slots.length,
        hours: Math.round(totalHours * 10) / 10,
      };
    });
    const maxCount = Math.max(1, ...stats.map((c) => c.count));
    return stats.map((c) => ({
      ...c,
      pct: Math.max(18, Math.round((c.count / maxCount) * 100)),
    }));
  }, [activeSchedules]);

  const activeDayStats =
    dayUtilization.find((d) => d.day === hoveredDay) ?? dayUtilization[0];

  const featuredDepts = useMemo(() => {
    const preferred = ['BSCompSci', 'BSIT', 'BSCrim'];
    return preferred.map((code) => {
      const dept = state.departments.find((d) => d.departmentCode === code);
      const sectionCount = state.sections.filter(
        (s) => s.departmentCode === code
      ).length;
      const facultyCount = state.faculty.filter(
        (f) => f.departmentCode === code
      ).length;
      return {
        code,
        name: dept?.departmentName ?? code,
        sectionCount,
        facultyCount,
      };
    });
  }, [state.departments, state.sections, state.faculty]);

  const kpis = [
    {
      label: 'ACTIVE SCHEDULES',
      value: activeSchedules.length,
      delta: 'Live term',
      spark: MINI_SPARKLINES.schedules,
      accent: '#FF6B1A',
      icon: Calendar,
    },
    {
      label: 'CLASSROOMS',
      value: state.classrooms.length,
      delta: `${state.classrooms.filter((r) => r.isAvailable).length} ready`,
      spark: MINI_SPARKLINES.rooms,
      accent: '#FF8C3B',
      icon: Building2,
    },
    {
      label: 'FACULTY MEMBERS',
      value: state.faculty.length,
      delta: `${state.faculty.filter((f) => f.isActive).length} active`,
      spark: MINI_SPARKLINES.faculty,
      accent: '#0F1117',
      icon: Users,
    },
    {
      label: 'CONFLICTS',
      value: unresolvedConflicts.length,
      delta: unresolvedConflicts.length === 0 ? 'All clear' : 'Needs review',
      spark: MINI_SPARKLINES.conflicts,
      accent: unresolvedConflicts.length === 0 ? '#10B981' : '#FF6B1A',
      icon: ShieldCheck,
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: shouldReduceMotion ? 0 : 0.04 },
    },
  };

  const itemVariants = {
    hidden: shouldReduceMotion
      ? { opacity: 0 }
      : { opacity: 0, y: 8, scale: 0.99 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { duration: 0.26, ease: EASE_OUT },
    },
  };

  return (
    <section className="h-full w-full bg-white px-4 sm:px-8 py-3 lg:py-4 flex flex-col justify-center lg:overflow-hidden">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="mx-auto w-full max-w-5xl flex flex-col gap-3"
      >
        {/* Compact Header with Quiet Typographic Chapter Tag */}
        <motion.div
          variants={itemVariants}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-2"
        >
          <div>
            <span className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#FF6B1A] tabular-nums">
              02 · LIVE WORKSPACE
            </span>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-[-0.03em] text-[#0F1117]">
              Command Center for Every Timetable
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#5B6270] max-w-sm">
            Real-time counts pulled directly from Schedula&apos;s live academic store.
          </p>
        </motion.div>

        {/* Framed Pure-White Dashboard Preview */}
        <motion.div
          variants={itemVariants}
          className="rounded-2xl border border-black/[0.08] bg-white shadow-[0_20px_50px_-20px_rgba(15,17,23,0.09),0_4px_20px_-8px_rgba(255,107,26,0.1)] overflow-hidden"
        >
          {/* Window Bar + Switchable Inner Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.06] bg-[#F7F8FA]/80 px-4 py-2.5">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="w-2.5 h-2.5 rounded-full bg-[#FF6B1A]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#E5E7EB]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#E5E7EB]" />
              </div>
              <span className="text-xs font-semibold text-[#0F1117]">
                SCHEDULA° Workspace
              </span>
            </div>

            <div
              role="tablist"
              aria-label="Workspace preview tabs"
              className="flex items-center gap-1 rounded-xl bg-white p-1 border border-black/[0.06]"
            >
              {(['Overview', 'Timetable', 'Departments', 'Conflicts'] as PreviewTab[]).map(
                (tab) => {
                  const isActive = activeTab === tab;
                  return (
                    <button
                      key={tab}
                      role="tab"
                      aria-selected={isActive}
                      type="button"
                      onClick={() => setActiveTab(tab)}
                      className={`relative rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                        isActive
                          ? 'text-[#FF6B1A]'
                          : 'text-[#5B6270] hover:text-[#0F1117]'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="preview-tab-bg"
                          transition={{
                            duration: shouldReduceMotion ? 0.1 : 0.22,
                            ease: EASE_OUT,
                          }}
                          className="absolute inset-0 rounded-lg bg-[#FFF3EB] border border-[#FFD4B8]/70"
                        />
                      )}
                      <span className="relative z-10">{tab}</span>
                    </button>
                  );
                }
              )}
            </div>

            <button
              type="button"
              onClick={() => onOpenWorkspace('admin', 'dashboard')}
              className="hidden md:inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF6B1A] hover:underline"
            >
              Open Live Workspace
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Body */}
          <div className="p-4 sm:p-4.5 bg-white">
            {/* 4 KPI Cards Row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {kpis.map((kpi) => {
                const Icon = kpi.icon;
                return (
                  <SpotlightCard
                    key={kpi.label}
                    className="group rounded-xl p-3 flex flex-col justify-between"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold tracking-wider text-[#8E95A3]">
                        {kpi.label}
                      </span>
                      <Icon className="w-3.5 h-3.5 text-[#8E95A3] group-hover:text-[#FF6B1A] transition-colors" />
                    </div>
                    <div className="mt-2 flex items-end justify-between gap-2">
                      <div>
                        <div className="text-2xl font-extrabold tracking-tight text-[#0F1117] tabular-nums leading-none">
                          {kpi.value}
                        </div>
                        <div className="mt-1 text-[11px] font-medium text-[#5B6270]">
                          {kpi.delta}
                        </div>
                      </div>
                      <svg
                        viewBox="0 0 64 22"
                        className="w-14 h-6 shrink-0"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d={kpi.spark}
                          stroke={kpi.accent}
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                  </SpotlightCard>
                );
              })}
            </div>

            {/* Tab Content Area */}
            {activeTab === 'Overview' && (
              <div className="mt-3.5 grid grid-cols-1 lg:grid-cols-12 gap-3.5">
                {/* Left: Department Sync List */}
                <SpotlightCard className="lg:col-span-5 rounded-xl p-3.5 flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-[#0F1117]">
                      Department Sync
                    </span>
                    <span className="text-[11px] font-medium text-[#8E95A3] tabular-nums">
                      {state.departments.length} total
                    </span>
                  </div>

                  <div className="space-y-2">
                    {featuredDepts.map((dept) => (
                      <div
                        key={dept.code}
                        className="flex items-center justify-between rounded-lg border border-black/[0.05] bg-[#F7F8FA]/85 px-3 py-2"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B1A]" />
                            <span className="text-xs font-bold text-[#0F1117]">
                              {dept.code}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#5B6270] truncate tabular-nums">
                            {dept.sectionCount} sections · {dept.facultyCount} faculty
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => onOpenWorkspace('admin', 'departments')}
                          className="inline-flex items-center gap-1 rounded-lg bg-white border border-black/[0.08] px-2.5 py-1 text-[11px] font-semibold text-[#0F1117] hover:border-[#FF6B1A]/40 hover:text-[#FF6B1A] transition-colors shrink-0"
                        >
                          Inspect
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </SpotlightCard>

                {/* Right: Interactive Mon-Sat Room Utilization Bar Chart */}
                <SpotlightCard className="lg:col-span-7 rounded-xl p-3.5 flex flex-col justify-between">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <div>
                      <span className="text-xs font-bold text-[#0F1117]">
                        Mon–Sat Room Utilization
                      </span>
                      <p className="text-[11px] text-[#5B6270]">
                        Hover or focus a day to inspect active slots &amp; hours
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenWorkspace('admin', 'dashboard')}
                      className="solar-cta inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold"
                    >
                      Open Live Workspace
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Readout Badge above Solar Utilization Bars */}
                  <div className="flex items-center justify-between rounded-lg border border-[#FFD4B8]/80 bg-[#FFF3EB]/60 px-3 py-1.5 text-[11px]">
                    <span className="font-semibold text-[#0F1117] flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B1A]" />
                      {activeDayStats.day}
                    </span>
                    <span className="font-semibold text-[#FF6B1A] tabular-nums">
                      {activeDayStats.count} session{activeDayStats.count === 1 ? '' : 's'} ·{' '}
                      {formatHours(activeDayStats.hours)} scheduled
                    </span>
                  </div>

                  <div className="grid grid-cols-6 gap-2.5 items-end h-28 pt-2 px-1">
                    {dayUtilization.map((bar, idx) => {
                      const isHovered = hoveredDay === bar.day;
                      const warmShade =
                        idx % 2 === 0
                          ? 'from-[#FF6B1A] to-[#FF8C3B]'
                          : 'from-[#FF8C3B] to-[#FFB380]';
                      return (
                        <button
                          key={bar.day}
                          type="button"
                          onMouseEnter={() => setHoveredDay(bar.day)}
                          onFocus={() => setHoveredDay(bar.day)}
                          className="group flex flex-col items-center justify-end h-full focus:outline-none"
                        >
                          <span
                            className={`mb-1 text-[10px] font-semibold tabular-nums transition-opacity ${
                              isHovered ? 'text-[#FF6B1A] opacity-100' : 'text-[#8E95A3] opacity-75'
                            }`}
                          >
                            {bar.count}
                          </span>
                          <div className="w-full flex-1 flex items-end rounded-lg bg-[#F7F8FA] p-1">
                            <div
                              style={{ height: `${bar.pct}%` }}
                              className={`w-full rounded-md bg-gradient-to-t ${warmShade} transition-all duration-200 ${
                                isHovered
                                  ? 'ring-2 ring-[#FF6B1A]/30 shadow-[0_6px_16px_-4px_rgba(255,107,26,0.45)]'
                                  : 'opacity-85'
                              }`}
                            />
                          </div>
                          <span
                            className={`mt-1 text-[11px] font-semibold ${
                              isHovered ? 'text-[#0F1117]' : 'text-[#5B6270]'
                            }`}
                          >
                            {bar.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </SpotlightCard>
              </div>
            )}

            {activeTab === 'Timetable' && (
              <div className="mt-3.5 rounded-xl border border-black/[0.06] bg-[#F7F8FA]/50 p-3.5">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-xs font-bold text-[#0F1117]">
                    Active Class Slots Sample
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenWorkspace('admin', 'schedules')}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#FF6B1A] hover:underline"
                  >
                    Open Full Timetable
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {activeSchedules.slice(0, 6).map((item) => {
                    const subj = getSubjectById(item.subjectId);
                    const fac = getFacultyById(item.facultyId);
                    const room = getClassroomById(item.classroomId);
                    return (
                      <div
                        key={item.id}
                        className="rounded-lg border border-black/[0.06] bg-white px-3 py-2 flex flex-col justify-between"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-[#FF6B1A]">
                            {subj?.subjectCode ?? 'SUB'}
                          </span>
                          <span className="text-[11px] font-medium text-[#5B6270] tabular-nums">
                            {item.dayOfWeek.slice(0, 3)} · {item.startTime}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs font-semibold text-[#0F1117] truncate">
                          {subj?.subjectName ?? 'Course Session'}
                        </p>
                        <p className="mt-1 text-[11px] text-[#5B6270] truncate">
                          {getSectionLabel(item.sectionId)} · {room?.roomCode ?? 'Room'} ·{' '}
                          {fac ? `${fac.firstName[0]}. ${fac.lastName}` : 'TBA'}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {activeTab === 'Departments' && (
              <div className="mt-3.5 rounded-xl border border-black/[0.06] bg-[#F7F8FA]/50 p-3.5">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-xs font-bold text-[#0F1117]">
                    All Registered Departments ({state.departments.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenWorkspace('admin', 'departments')}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#FF6B1A] hover:underline"
                  >
                    Manage Departments
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {state.departments.slice(0, 6).map((dept) => {
                    const secCount = state.sections.filter(
                      (s) => s.departmentCode === dept.departmentCode
                    ).length;
                    const subjCount = state.subjects.filter(
                      (s) => s.departmentCode === dept.departmentCode
                    ).length;
                    return (
                      <div
                        key={dept.id}
                        className="rounded-lg border border-black/[0.06] bg-white px-3 py-2.5 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <span className="text-xs font-bold text-[#0F1117]">
                            {dept.departmentCode}
                          </span>
                          <p className="text-[11px] text-[#5B6270] truncate">
                            {dept.departmentName}
                          </p>
                        </div>
                        <span className="rounded-full bg-[#FFF3EB] px-2 py-0.5 text-[10px] font-semibold text-[#FF6B1A] shrink-0 tabular-nums">
                          {secCount} sec · {subjCount} subj
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {activeTab === 'Conflicts' && (
              <div className="mt-3.5 rounded-xl border border-black/[0.06] bg-[#F7F8FA]/50 p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      unresolvedConflicts.length === 0
                        ? 'bg-emerald-50 text-emerald-600'
                        : 'bg-[#FFF3EB] text-[#FF6B1A]'
                    }`}
                  >
                    {unresolvedConflicts.length === 0 ? (
                      <CheckCircle2 className="w-5 h-5" />
                    ) : (
                      <AlertTriangle className="w-5 h-5" />
                    )}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-[#0F1117]">
                      {unresolvedConflicts.length === 0
                        ? 'Zero Unresolved Timetable Conflicts'
                        : `${unresolvedConflicts.length} Active Overlap(s) Flagged`}
                    </h4>
                    <p className="mt-0.5 text-xs text-[#5B6270]">
                      {unresolvedConflicts.length === 0
                        ? `All ${activeSchedules.length} scheduled sessions passed room, faculty, and section overlap validation.`
                        : unresolvedConflicts[0].description}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenWorkspace('admin', 'conflicts')}
                  className="solar-cta inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold shrink-0"
                >
                  Open Conflict Detector
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
};

export default LivePreviewPage;
