import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  CalendarCheck2,
  ChevronRight,
  Clock,
  ShieldCheck,
} from 'lucide-react';
import { useSchedula } from '../../store/schedulaStore';
import type { ActiveAppModule, Role, ShowcasePageId } from '../../types/schedula';
import SolarHorizon from './SolarHorizon';

interface HeroPageProps {
  onChangePage: (page: ShowcasePageId) => void;
  onOpenWorkspace: (preferredRole?: Role, module?: ActiveAppModule) => void;
}

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

const DEPARTMENTS = ['BSCompSci', 'BSIT', 'BSCrim', 'BSFT', 'BSET'];

export const HeroPage: React.FC<HeroPageProps> = ({
  onChangePage,
  onOpenWorkspace,
}) => {
  const { state, getSubjectById, getSectionLabel, getClassroomById } = useSchedula();
  const shouldReduceMotion = useReducedMotion();

  const activeSchedules = state.schedules.filter((s) => s.status === 'active');
  const unresolvedConflicts = state.conflicts.filter(
    (c) => c.resolvedStatus === 'unresolved'
  ).length;
  const previewItems = activeSchedules.slice(0, 3);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: shouldReduceMotion ? 0 : 0.045,
      },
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
      transition: { duration: 0.28, ease: EASE_OUT },
    },
  };

  return (
    <section className="relative h-full w-full bg-white flex flex-col justify-between px-4 sm:px-8 pt-3 sm:pt-5 pb-2 lg:overflow-hidden">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="mx-auto w-full max-w-5xl flex-1 flex flex-col items-center justify-center text-center"
      >
        {/* Quiet Architectural Chapter Eyebrow */}
        <motion.button
          variants={itemVariants}
          type="button"
          onClick={() => onChangePage(1)}
          className="group inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8E95A3] hover:text-[#0F1117] transition-colors"
        >
          <span className="text-[#FF6B1A] tabular-nums">01</span>
          <span>Schedula v2.0 Academic Engine</span>
          <ChevronRight className="w-3.5 h-3.5 text-[#8E95A3] group-hover:translate-x-0.5 group-hover:text-[#FF6B1A] transition-transform" />
        </motion.button>

        {/* Centered 2-Line Display Headline in Unified Obsidian */}
        <motion.h1
          variants={itemVariants}
          className="mt-3 sm:mt-3.5 text-[36px] sm:text-5xl lg:text-[58px] font-extrabold tracking-[-0.04em] leading-[1.03] text-[#0F1117] max-w-3xl"
        >
          Intelligent Scheduling
          <br />
          Powered by Clarity.
        </motion.h1>

        {/* Concise 2-Line Subhead */}
        <motion.p
          variants={itemVariants}
          className="mt-3 max-w-xl text-sm sm:text-base leading-relaxed text-[#5B6270]"
        >
          Eliminate room overlaps, balance faculty loads, and publish conflict-free
          class timetables across every department.
        </motion.p>

        {/* Dual CTAs */}
        <motion.div
          variants={itemVariants}
          className="mt-4 sm:mt-5 flex flex-wrap items-center justify-center gap-3"
        >
          <button
            type="button"
            onClick={() => onChangePage(1)}
            className="inline-flex items-center gap-2 rounded-xl border border-black/[0.1] bg-white px-5 py-2.5 text-sm font-semibold text-[#0F1117] shadow-[0_2px_8px_-2px_rgba(15,17,23,0.06)] hover:border-[#FF6B1A]/40 hover:bg-[#FFF3EB]/40 transition-colors"
          >
            Explore Features
            <ArrowRight className="w-4 h-4 text-[#5B6270]" />
          </button>

          <button
            type="button"
            onClick={() => onOpenWorkspace('admin', 'dashboard')}
            className="solar-cta inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold"
          >
            Launch Schedula
            <ArrowRight className="w-4 h-4" />
          </button>
        </motion.div>

        {/* Wider Luminous REDSUN SolarHorizon + Architectural Live Engine Preview */}
        <motion.div
          variants={itemVariants}
          className="relative mt-4 sm:mt-5 w-full max-w-4xl"
        >
          <div className="-mx-4 sm:-mx-10">
            <SolarHorizon className="-mb-7 sm:-mb-9 z-0" />
          </div>

          <div className="relative z-10 rounded-t-2xl rounded-b-xl border border-black/[0.08] bg-white/95 backdrop-blur-sm p-3.5 sm:p-4 shadow-[0_20px_54px_-18px_rgba(15,17,23,0.12),0_4px_22px_-6px_rgba(255,107,26,0.14)]">
            {/* Top Architectural Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-black/[0.06]">
              <div className="flex items-center gap-2.5">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="w-2 h-2 rounded-full bg-[#FF6B1A]" />
                  <span className="w-2 h-2 rounded-full bg-[#E5E7EB]" />
                  <span className="w-2 h-2 rounded-full bg-[#E5E7EB]" />
                </div>
                <span className="text-xs font-bold text-[#0F1117] tracking-tight">
                  SCHEDULA Live Engine
                </span>
                <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-medium text-[#5B6270]">
                  <CalendarCheck2 className="w-3.5 h-3.5 text-[#FF6B1A]" />
                  <span className="tabular-nums font-semibold text-[#0F1117]">
                    {activeSchedules.length}
                  </span>{' '}
                  Active Classes
                </span>
              </div>

              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF3EB] border border-[#FFD4B8] px-2.5 py-0.5 text-[11px] font-semibold text-[#FF6B1A] tabular-nums">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {unresolvedConflicts === 0
                    ? '0 Conflicts Verified'
                    : `${unresolvedConflicts} Conflict Alert`}
                </span>
                <span className="hidden sm:inline-flex rounded-full bg-[#F7F8FA] border border-black/[0.06] px-2.5 py-0.5 text-[11px] font-medium text-[#5B6270] tabular-nums">
                  {state.classrooms.length} Rooms Synced
                </span>
              </div>
            </div>

            {/* 3 Live Schedule Teaser Cards */}
            <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-left">
              {previewItems.map((item, idx) => {
                const subject = getSubjectById(item.subjectId);
                const room = getClassroomById(item.classroomId);
                const sectionLabel = getSectionLabel(item.sectionId);
                const isLead = idx === 0;

                return (
                  <div
                    key={item.id}
                    className={`rounded-xl border px-3 py-2.5 transition-colors ${
                      isLead
                        ? 'border-[#FFD4B8] bg-[#FFF3EB]/65'
                        : 'border-black/[0.06] bg-[#F7F8FA]/85'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[11px] font-bold tracking-wide ${
                          isLead ? 'text-[#FF6B1A]' : 'text-[#0F1117]'
                        }`}
                      >
                        {subject?.subjectCode ?? `SUB-${item.subjectId}`}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#5B6270] tabular-nums">
                        <Clock className="w-3 h-3 text-[#8E95A3]" />
                        {item.startTime}–{item.endTime}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-xs font-semibold text-[#0F1117]">
                      {subject?.subjectName ?? 'Scheduled Course'}
                    </p>
                    <div className="mt-1 flex items-center justify-between text-[11px] text-[#5B6270]">
                      <span className="truncate">{sectionLabel}</span>
                      <span className="font-semibold text-[#0F1117] shrink-0">
                        {room?.roomCode ?? 'TBA'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* Crisp 5-Program Strip */}
      <motion.div
        initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: 0.28,
          delay: shouldReduceMotion ? 0 : 0.18,
          ease: EASE_OUT,
        }}
        className="mx-auto w-full max-w-4xl py-1.5 flex flex-wrap items-center justify-center gap-2 sm:gap-3"
      >
        <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8E95A3]">
          Academic Programs
        </span>
        <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
          {DEPARTMENTS.map((dept) => {
            const exists = state.departments.some((d) => d.departmentCode === dept);
            return (
              <button
                key={dept}
                type="button"
                onClick={() => onOpenWorkspace('admin', 'departments')}
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition-colors ${
                  exists
                    ? 'border-black/[0.08] bg-[#F7F8FA] text-[#0F1117] hover:border-[#FF6B1A]/40 hover:bg-[#FFF3EB] hover:text-[#FF6B1A]'
                    : 'border-black/[0.06] bg-white text-[#5B6270]'
                }`}
              >
                {dept}
              </button>
            );
          })}
        </div>
      </motion.div>
    </section>
  );
};

export default HeroPage;
