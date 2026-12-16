import React, { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Building2,
  CalendarDays,
  ChevronDown,
  LayoutGrid,
  ShieldAlert,
  Users,
  Wand2,
} from 'lucide-react';
import { useSchedula } from '../../store/schedulaStore';
import type { ActiveAppModule, Role } from '../../types/schedula';
import SpotlightCard from './SpotlightCard';

interface BentoFeaturesPageProps {
  onOpenWorkspace: (preferredRole?: Role, module?: ActiveAppModule) => void;
}

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

type SmartViewOption = {
  id: ActiveAppModule;
  label: string;
  summary: string;
  icon: React.ComponentType<{ className?: string }>;
};

const SMART_VIEWS: SmartViewOption[] = [
  {
    id: 'dashboard',
    label: 'Admin',
    summary: 'Campus-wide KPIs, room utilization & pending requests.',
    icon: LayoutGrid,
  },
  {
    id: 'schedules',
    label: 'Schedules',
    summary: 'Weekly visual timetable builder with instant slot checks.',
    icon: CalendarDays,
  },
  {
    id: 'faculty',
    label: 'Faculty',
    summary: 'Instructor profiles, specialization tags & unit caps.',
    icon: Users,
  },
  {
    id: 'classrooms',
    label: 'Classrooms',
    summary: 'Building rooms, lab capacities & real-time availability.',
    icon: Building2,
  },
  {
    id: 'conflicts',
    label: 'Conflicts',
    summary: '3-way overlap detector for room, faculty & section.',
    icon: ShieldAlert,
  },
];

export const BentoFeaturesPage: React.FC<BentoFeaturesPageProps> = ({
  onOpenWorkspace,
}) => {
  const { state, getSubjectById } = useSchedula();
  const shouldReduceMotion = useReducedMotion();
  const [selectedView, setSelectedView] = useState<SmartViewOption>(SMART_VIEWS[1]);

  // Compute real assigned units per active faculty member from live schedules
  const topFacultyLoads = useMemo(() => {
    const activeSchedules = state.schedules.filter((s) => s.status === 'active');

    return state.faculty
      .filter((f) => f.isActive)
      .map((fac) => {
        const seenCourseSections = new Set<string>();
        let assignedUnits = 0;

        for (const s of activeSchedules) {
          if (s.facultyId !== fac.id) continue;
          const key = `${s.subjectId}-${s.sectionId}`;
          if (!seenCourseSections.has(key)) {
            seenCourseSections.add(key);
            assignedUnits += getSubjectById(s.subjectId)?.units ?? 3;
          }
        }

        const pct = Math.min(
          100,
          Math.round((assignedUnits / Math.max(1, fac.maxUnits)) * 100)
        );

        return {
          id: fac.id,
          displayName: `${fac.firstName} ${fac.lastName}`,
          departmentCode: fac.departmentCode,
          assignedUnits,
          maxUnits: fac.maxUnits,
          pct,
        };
      })
      .sort((a, b) => b.assignedUnits - a.assignedUnits)
      .slice(0, 2);
  }, [state.faculty, state.schedules, getSubjectById]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: shouldReduceMotion ? 0 : 0.045 },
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
        className="mx-auto w-full max-w-5xl flex flex-col gap-3.5"
      >
        {/* Header with Quiet Typographic Chapter Tag */}
        <motion.div
          variants={itemVariants}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-2"
        >
          <div>
            <span className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#FF6B1A] tabular-nums">
              03 · BENTO ENGINE
            </span>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-[-0.03em] text-[#0F1117]">
              Precision Tools in Every Tile
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#5B6270] max-w-sm">
            From faculty unit balancing to smart view switching, every workflow stays
            one click away.
          </p>
        </motion.div>

        {/* Asymmetric 3-Column REDSUN Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 lg:grid-rows-2 gap-3.5">
          {/* Top-Left: Dynamic Load Balance */}
          <motion.div variants={itemVariants}>
            <SpotlightCard className="h-full rounded-2xl p-4 sm:p-5 flex flex-col justify-between bg-white">
              <div className="space-y-2 rounded-xl bg-[#F7F8FA] p-2.5 border border-black/[0.05]">
                {topFacultyLoads.map((fac, idx) => {
                  const isLead = idx === 0;
                  return (
                    <div
                      key={fac.id}
                      className={`rounded-xl px-3 py-2 transition-colors ${
                        isLead
                          ? 'bg-[#FF6B1A] text-white shadow-[0_10px_24px_-6px_rgba(255,107,26,0.4)]'
                          : 'border border-black/[0.07] bg-white text-[#0F1117]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                              isLead ? 'bg-white' : 'bg-[#FF6B1A]'
                            }`}
                          />
                          <span className="text-xs font-bold truncate">
                            {fac.displayName}
                          </span>
                          <span
                            className={`text-[10px] font-medium shrink-0 ${
                              isLead ? 'text-white/80' : 'text-[#8E95A3]'
                            }`}
                          >
                            {fac.departmentCode}
                          </span>
                        </div>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold tabular-nums shrink-0 ${
                            isLead
                              ? 'bg-white/20 text-white'
                              : 'bg-[#F7F8FA] border border-black/[0.06] text-[#5B6270]'
                          }`}
                        >
                          {fac.assignedUnits} / {fac.maxUnits}u
                        </span>
                      </div>
                      <div
                        className={`mt-1.5 h-1 w-full rounded-full overflow-hidden ${
                          isLead ? 'bg-white/25' : 'bg-[#F1F3F6]'
                        }`}
                      >
                        <div
                          style={{ width: `${Math.max(10, fac.pct)}%` }}
                          className={`h-full rounded-full ${
                            isLead ? 'bg-white' : 'bg-[#FF6B1A]'
                          }`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-3.5">
                <h3 className="text-base font-bold text-[#0F1117]">Load Balance</h3>
                <p className="mt-1 text-xs text-[#5B6270]">
                  Keep every instructor within departmental unit limits automatically.
                </p>
              </div>
            </SpotlightCard>
          </motion.div>

          {/* Top-Center: Active Sections */}
          <motion.div variants={itemVariants}>
            <SpotlightCard className="h-full rounded-2xl p-4 sm:p-5 flex flex-col justify-between bg-white">
              <div className="rounded-xl border border-black/[0.06] bg-[#F7F8FA] p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#8E95A3]">
                    Term Sync
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200/70 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                    100% synced
                  </span>
                </div>

                <div className="mt-2.5 flex items-end justify-between gap-3">
                  <div>
                    <div className="text-2xl font-extrabold text-[#0F1117] tabular-nums leading-none">
                      {state.sections.length} Sections
                    </div>
                    <p className="mt-1 text-[11px] text-[#5B6270] tabular-nums">
                      Across {state.departments.length} departments
                    </p>
                  </div>
                  <svg
                    viewBox="0 0 72 26"
                    className="w-16 h-7 shrink-0"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M2 22 L15 17 L28 19 L42 11 L56 12 L70 4"
                      stroke="#FF6B1A"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>

              <div className="mt-3.5">
                <h3 className="text-base font-bold text-[#0F1117]">
                  Active Sections
                </h3>
                <p className="mt-1 text-xs text-[#5B6270]">
                  Instant section-to-student timetable propagation with zero stale views.
                </p>
              </div>
            </SpotlightCard>
          </motion.div>

          {/* Right Tall Card (spans 2 rows): Auto-Schedule with downward .solar-beam-cone */}
          <motion.div variants={itemVariants} className="lg:row-span-2">
            <SpotlightCard className="h-full rounded-2xl p-5 flex flex-col justify-between relative overflow-hidden bg-white">
              {/* Signature Downward Volumetric Amber Light Beam */}
              <div
                aria-hidden="true"
                className="solar-beam-cone pointer-events-none absolute inset-x-0 top-0 h-60"
              />

              <div className="relative z-10 flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#FF6B1A]">
                  Auto-Schedule
                </span>
                <span className="text-[11px] font-semibold text-[#8E95A3] tabular-nums">
                  {state.schedules.length} slots
                </span>
              </div>

              {/* Illuminated White Icon Tile */}
              <div className="relative z-10 my-4 flex flex-col items-center justify-center">
                <div className="w-20 h-20 rounded-2xl border border-[#FFD4B8] bg-white shadow-[0_14px_34px_-10px_rgba(255,107,26,0.28),0_4px_12px_-4px_rgba(15,17,23,0.06)] flex items-center justify-center">
                  <LayoutGrid className="w-9 h-9 text-[#FF6B1A]" strokeWidth={1.75} />
                </div>

                <div className="mt-4 w-full rounded-xl border border-black/[0.06] bg-[#F7F8FA] px-3 py-2.5 text-center">
                  <div className="text-[11px] font-semibold text-[#0F1117] tabular-nums">
                    08:00 – 09:30 · Lab CL-102
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#5B6270]">
                    Zero overlap verified before save
                  </div>
                </div>
              </div>

              <div className="relative z-10">
                <h3 className="text-base font-bold text-[#0F1117]">
                  Conflict-Free Assignment
                </h3>
                <p className="mt-1 text-xs text-[#5B6270]">
                  Validate room capacity, faculty availability, and section blocks in one pass.
                </p>
                <button
                  type="button"
                  onClick={() => onOpenWorkspace('admin', 'schedules')}
                  className="mt-3 w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#FFD4B8] bg-[#FFF3EB]/70 px-3.5 py-2 text-xs font-semibold text-[#FF6B1A] hover:bg-[#FF6B1A] hover:text-white transition-colors"
                >
                  Open Schedule Builder
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </SpotlightCard>
          </motion.div>

          {/* Bottom-Wide Card (spans 2 cols): Smart Views */}
          <motion.div variants={itemVariants} className="lg:col-span-2">
            <SpotlightCard className="h-full rounded-2xl p-4 sm:p-5 flex flex-col justify-between bg-white">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="inline-flex items-center gap-2 rounded-xl border border-black/[0.08] bg-[#F7F8FA] px-3 py-1.5 text-xs font-semibold text-[#0F1117]">
                    <span>Smart Views</span>
                    <ChevronDown className="w-3.5 h-3.5 text-[#8E95A3]" />
                  </div>

                  {/* Interactive clickable view switcher */}
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {SMART_VIEWS.map((view) => {
                      const Icon = view.icon;
                      const active = selectedView.id === view.id;
                      return (
                        <button
                          key={view.id}
                          type="button"
                          onClick={() => setSelectedView(view)}
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                            active
                              ? 'border-[#FF6B1A]/40 bg-[#FFF3EB] text-[#FF6B1A]'
                              : 'border-black/[0.07] bg-white text-[#5B6270] hover:text-[#0F1117] hover:border-black/[0.15]'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          {view.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Minimalist Solar Halo Tile */}
                <div className="hidden sm:flex items-center justify-center w-20 h-20 rounded-2xl border border-[#FFD4B8]/80 bg-[radial-gradient(circle_at_center,#FFF3EB_0%,#FFFFFF_75%)] shrink-0">
                  <Wand2 className="w-8 h-8 text-[#FF6B1A]" strokeWidth={1.75} />
                </div>
              </div>

              <div className="mt-3 pt-3 border-t border-black/[0.06] flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-[#5B6270]">
                  <span className="font-semibold text-[#0F1117]">{selectedView.label}:</span>{' '}
                  {selectedView.summary}
                </p>
                <button
                  type="button"
                  onClick={() => onOpenWorkspace('admin', selectedView.id)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#FF6B1A] hover:underline shrink-0"
                >
                  Jump to {selectedView.label}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </SpotlightCard>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
};

export default BentoFeaturesPage;
