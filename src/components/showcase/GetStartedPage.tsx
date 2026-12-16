import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { useSchedula } from '../../store/schedulaStore';
import type { ActiveAppModule, Role, ShowcasePageId } from '../../types/schedula';
import SpotlightCard from './SpotlightCard';
import SchedulaLogo from '../brand/SchedulaLogo';

interface GetStartedPageProps {
  onChangePage: (page: ShowcasePageId) => void;
  onNavigateAuth: (initialTab?: 'login' | 'register', roleHint?: Role) => void;
  onOpenWorkspace: (preferredRole?: Role, module?: ActiveAppModule) => void;
}

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

const DEPT_PILLS = ['BSCompSci', 'BSIT', 'BSCrim', 'BSFT', 'BSET'];

export const GetStartedPage: React.FC<GetStartedPageProps> = ({
  onChangePage,
  onNavigateAuth,
  onOpenWorkspace,
}) => {
  const { state, getSubjectById, getSectionLabel, getClassroomById } = useSchedula();
  const shouldReduceMotion = useReducedMotion();
  const [contactInput, setContactInput] = useState('');

  const activeSchedules = state.schedules.filter((s) => s.status === 'active');
  const unresolvedCount = state.conflicts.filter(
    (c) => c.resolvedStatus === 'unresolved'
  ).length;
  const miniRows = activeSchedules.slice(0, 3);

  const handleQuickLaunch = (e: React.FormEvent) => {
    e.preventDefault();
    if (contactInput.trim()) {
      onNavigateAuth('register');
      return;
    }
    onOpenWorkspace('admin', 'dashboard');
  };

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
    <section className="h-full w-full bg-white px-4 sm:px-8 py-3 lg:py-4 flex flex-col justify-between lg:overflow-hidden">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="mx-auto w-full max-w-5xl flex-1 flex flex-col justify-center"
      >
        {/* Large White Split CTA Card with Rich Bottom .solar-underglow */}
        <motion.div
          variants={itemVariants}
          className="relative overflow-hidden rounded-3xl border border-black/[0.08] bg-white p-6 sm:p-8 lg:p-9 solar-underglow grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center"
        >
          {/* Subtle Bottom Solar Edge Illumination */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-20"
            style={{
              background:
                'radial-gradient(65% 100% at 50% 100%, rgba(255, 107, 26, 0.12) 0%, rgba(255, 140, 59, 0.04) 55%, rgba(255, 255, 255, 0) 100%)',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-12 bottom-0 h-[1.5px]"
            style={{
              background:
                'linear-gradient(90deg, rgba(255,107,26,0) 0%, rgba(255,107,26,0.55) 50%, rgba(255,107,26,0) 100%)',
            }}
          />

          {/* Left */}
          <div className="relative z-10 lg:col-span-7 space-y-4">
            <span className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#FF6B1A] tabular-nums">
              07 · CAMPUS DEPLOYMENT
            </span>

            <h2 className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold tracking-[-0.03em] leading-[1.1] text-[#0F1117]">
              Transform Your Campus Scheduling with Schedula
            </h2>

            <p className="text-sm text-[#5B6270] leading-relaxed max-w-lg">
              Launch with live academic departments, real-time room conflict checks,
              and synchronized student and faculty portals ready out of the box.
            </p>

            {/* Clean Name/Email Input + Open App Button */}
            <form
              onSubmit={handleQuickLaunch}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-1"
            >
              <input
                type="text"
                value={contactInput}
                onChange={(e) => setContactInput(e.target.value)}
                placeholder="Name or campus email (optional)..."
                aria-label="Name or campus email"
                className="flex-1 rounded-xl border border-black/[0.1] bg-[#F7F8FA] px-3.5 py-2.5 text-sm text-[#0F1117] placeholder:text-[#8E95A3] focus:bg-white focus:border-[#FF6B1A] focus:outline-none focus:ring-2 focus:ring-[#FF6B1A]/15 transition-all"
              />
              <button
                type="submit"
                className="solar-cta inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold shrink-0"
              >
                Open App
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Secondary Auth Link */}
            <div className="pt-0.5 flex items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigateAuth('login')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5B6270] hover:text-[#FF6B1A] transition-colors"
              >
                <span>Sign In to Existing Account</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Right: Live Miniature Preview of White Timetable & KPI Cards */}
          <div className="relative z-10 lg:col-span-5">
            <SpotlightCard className="rounded-2xl p-4 bg-[#F7F8FA]/80 border border-black/[0.07]">
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-xl border border-black/[0.06] bg-white p-3">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#8E95A3]">
                    Schedules
                  </span>
                  <div className="mt-1 text-xl font-extrabold text-[#0F1117] tabular-nums">
                    {activeSchedules.length}
                  </div>
                </div>
                <div className="rounded-xl border border-black/[0.06] bg-white p-3">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#8E95A3]">
                    Shield Status
                  </span>
                  <div className="mt-1 flex items-center gap-1.5 text-sm font-bold text-[#0F1117] tabular-nums">
                    <ShieldCheck className="w-4 h-4 text-[#FF6B1A]" />
                    {unresolvedCount === 0 ? 'Clear' : `${unresolvedCount} Flag`}
                  </div>
                </div>
              </div>

              <div className="mt-2.5 rounded-xl border border-black/[0.06] bg-white p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-[#0F1117]">
                    Live Timetable Snapshot
                  </span>
                  <span className="text-[10px] font-semibold text-[#FF6B1A]">
                    Synced
                  </span>
                </div>

                {miniRows.map((row, idx) => {
                  const subj = getSubjectById(row.subjectId);
                  const room = getClassroomById(row.classroomId);
                  return (
                    <div
                      key={row.id}
                      className={`flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-xs ${
                        idx === 0
                          ? 'bg-[#FFF3EB] border border-[#FFD4B8]/80'
                          : 'bg-[#F7F8FA]'
                      }`}
                    >
                      <div className="min-w-0">
                        <span className="font-bold text-[#0F1117]">
                          {subj?.subjectCode ?? 'COURSE'}
                        </span>
                        <span className="ml-1.5 text-[11px] text-[#5B6270] truncate">
                          {getSectionLabel(row.sectionId)}
                        </span>
                      </div>
                      <span className="text-[11px] font-semibold text-[#5B6270] tabular-nums shrink-0">
                        {room?.roomCode ?? 'Room'} · {row.startTime}
                      </span>
                    </div>
                  );
                })}
              </div>
            </SpotlightCard>
          </div>
        </motion.div>
      </motion.div>

      {/* Clean Compact Footer */}
      <footer className="mx-auto w-full max-w-5xl pt-2.5 pb-1 border-t border-black/[0.06] flex flex-wrap items-center justify-between gap-3 text-xs text-[#5B6270]">
        <div className="flex items-center gap-2.5">
          <SchedulaLogo variant="horizontal" size="sm" />
          <span className="text-[#8E95A3]">· Academic Scheduling Engine</span>
        </div>

        <div className="hidden md:flex items-center gap-1.5">
          {DEPT_PILLS.map((code) => (
            <span
              key={code}
              className="rounded-full border border-black/[0.06] bg-[#F7F8FA] px-2 py-0.5 text-[10px] font-semibold text-[#5B6270]"
            >
              {code}
            </span>
          ))}
        </div>

        <div className="flex items-center gap-3 font-medium">
          <button
            type="button"
            onClick={() => onChangePage(0)}
            className="hover:text-[#0F1117] transition-colors"
          >
            Overview
          </button>
          <button
            type="button"
            onClick={() => onChangePage(1)}
            className="hover:text-[#0F1117] transition-colors"
          >
            Live Preview
          </button>
          <button
            type="button"
            onClick={() => onChangePage(3)}
            className="hover:text-[#0F1117] transition-colors"
          >
            Conflict Shield
          </button>
          <button
            type="button"
            onClick={() => onNavigateAuth('login')}
            className="text-[#0F1117] font-semibold hover:text-[#FF6B1A] transition-colors"
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => onNavigateAuth('register')}
            className="text-[#FF6B1A] font-semibold hover:underline"
          >
            Register
          </button>
        </div>
      </footer>
    </section>
  );
};

export default GetStartedPage;
