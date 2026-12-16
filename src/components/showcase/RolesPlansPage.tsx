import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  Check,
  GraduationCap,
  Shield,
} from 'lucide-react';
import { useSchedula } from '../../store/schedulaStore';
import type { ActiveAppModule, Role } from '../../types/schedula';
import SpotlightCard from './SpotlightCard';

interface RolesPlansPageProps {
  onOpenWorkspace: (preferredRole?: Role, module?: ActiveAppModule) => void;
}

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

export const RolesPlansPage: React.FC<RolesPlansPageProps> = ({
  onOpenWorkspace,
}) => {
  const { state } = useSchedula();
  const shouldReduceMotion = useReducedMotion();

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
        className="mx-auto w-full max-w-5xl flex flex-col gap-4"
      >
        {/* Header with Quiet Typographic Chapter Tag */}
        <motion.div variants={itemVariants} className="text-center max-w-2xl mx-auto">
          <span className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#FF6B1A] tabular-nums">
            05 · ROLE PORTALS
          </span>
          <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-[-0.03em] text-[#0F1117]">
            One Campus Engine, Three Tailored Portals
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-[#5B6270]">
            Dedicated workspaces tailored for students, administrators, and faculty.
          </p>
        </motion.div>

        {/* 3-Column Portal Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch pt-1">
          {/* Left: Student Portal */}
          <motion.div variants={itemVariants}>
            <SpotlightCard className="h-full rounded-2xl p-5 sm:p-6 flex flex-col justify-between border-black/[0.08]">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="w-9 h-9 rounded-xl bg-[#F7F8FA] border border-black/[0.06] flex items-center justify-center text-[#0F1117]">
                    <GraduationCap className="w-4 h-4" />
                  </div>
                  <span className="rounded-full bg-[#F7F8FA] border border-black/[0.06] px-2.5 py-0.5 text-[11px] font-semibold text-[#5B6270]">
                    Read-Only
                  </span>
                </div>

                <h3 className="mt-4 text-lg font-bold text-[#0F1117]">
                  Student Portal
                </h3>
                <p className="mt-1 text-xs text-[#5B6270] leading-relaxed">
                  Section-filtered timetable &amp; enrolled subjects across{' '}
                  <span className="font-semibold text-[#0F1117] tabular-nums">
                    {state.sections.length}
                  </span>{' '}
                  sections.
                </p>

                <ul className="mt-4 space-y-2">
                  {[
                    'Section-filtered weekly timetable',
                    'Enrolled subject & unit summary',
                    'Assigned room & instructor details',
                    'Instant updates when slots move',
                  ].map((feat) => (
                    <li
                      key={feat}
                      className="flex items-start gap-2 text-xs text-[#0F1117]"
                    >
                      <Check
                        className="w-3.5 h-3.5 text-[#8E95A3] mt-0.5 shrink-0"
                        strokeWidth={2.5}
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => onOpenWorkspace('student', 'overview')}
                className="mt-5 w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-black/[0.1] bg-white px-4 py-2.5 text-xs font-semibold text-[#0F1117] hover:border-[#FF6B1A]/40 hover:bg-[#FFF3EB]/40 transition-colors"
              >
                Sign In as Student
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </SpotlightCard>
          </motion.div>

          {/* Center (Elevated/Featured): Admin Portal */}
          <motion.div variants={itemVariants}>
            <SpotlightCard className="h-full rounded-2xl p-5 sm:p-6 flex flex-col justify-between border-[#FF6B1A]/45 ring-1 ring-[#FF6B1A]/20 shadow-[0_22px_50px_-18px_rgba(255,107,26,0.22)] lg:-my-1.5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="w-9 h-9 rounded-xl bg-[#FFF3EB] border border-[#FFD4B8] flex items-center justify-center text-[#FF6B1A]">
                    <Shield className="w-4 h-4" />
                  </div>
                  <span className="rounded-full bg-[#FF6B1A] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                    Full Control
                  </span>
                </div>

                <h3 className="mt-4 text-lg font-extrabold text-[#0F1117]">
                  Admin Portal
                </h3>
                <p className="mt-1 text-xs text-[#5B6270] leading-relaxed">
                  Complete timetable governance for{' '}
                  <span className="font-semibold text-[#0F1117] tabular-nums">
                    {state.departments.length}
                  </span>{' '}
                  departments &amp;{' '}
                  <span className="font-semibold text-[#0F1117] tabular-nums">
                    {state.classrooms.length}
                  </span>{' '}
                  rooms.
                </p>

                <ul className="mt-4 space-y-2">
                  {[
                    'Master timetable builder & CRUD',
                    'Automated 3-way conflict shield',
                    'Faculty load & room utilization analytics',
                    'Approve or reject schedule requests',
                    'Departments, sections & subjects registry',
                    'Role-based campus account management',
                  ].map((feat) => (
                    <li
                      key={feat}
                      className="flex items-start gap-2 text-xs text-[#0F1117]"
                    >
                      <span className="w-4 h-4 rounded-full bg-[#FFF3EB] border border-[#FFD4B8] flex items-center justify-center mt-0.5 shrink-0">
                        <Check
                          className="w-2.5 h-2.5 text-[#FF6B1A]"
                          strokeWidth={2.75}
                        />
                      </span>
                      <span className="font-medium">{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => onOpenWorkspace('admin', 'dashboard')}
                className="solar-cta mt-5 w-full inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold"
              >
                Sign In as Admin
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </SpotlightCard>
          </motion.div>

          {/* Right: Faculty Portal */}
          <motion.div variants={itemVariants}>
            <SpotlightCard className="h-full rounded-2xl p-5 sm:p-6 flex flex-col justify-between border-black/[0.08]">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="w-9 h-9 rounded-xl bg-[#F7F8FA] border border-black/[0.06] flex items-center justify-center text-[#0F1117]">
                    <BookOpen className="w-4 h-4" />
                  </div>
                  <span className="rounded-full bg-[#F7F8FA] border border-black/[0.06] px-2.5 py-0.5 text-[11px] font-semibold text-[#5B6270]">
                    Teaching Hub
                  </span>
                </div>

                <h3 className="mt-4 text-lg font-bold text-[#0F1117]">
                  Faculty Portal
                </h3>
                <p className="mt-1 text-xs text-[#5B6270] leading-relaxed">
                  Personal timetable, unit load &amp; change requests for{' '}
                  <span className="font-semibold text-[#0F1117] tabular-nums">
                    {state.faculty.length}
                  </span>{' '}
                  faculty.
                </p>

                <ul className="mt-4 space-y-2">
                  {[
                    'Personal weekly teaching schedule',
                    'Live unit load vs. max cap meter',
                    'Submit room or time change requests',
                    'Track approval status in real time',
                  ].map((feat) => (
                    <li
                      key={feat}
                      className="flex items-start gap-2 text-xs text-[#0F1117]"
                    >
                      <Check
                        className="w-3.5 h-3.5 text-[#8E95A3] mt-0.5 shrink-0"
                        strokeWidth={2.5}
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => onOpenWorkspace('faculty', 'overview')}
                className="mt-5 w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-black/[0.1] bg-white px-4 py-2.5 text-xs font-semibold text-[#0F1117] hover:border-[#FF6B1A]/40 hover:bg-[#FFF3EB]/40 transition-colors"
              >
                Sign In as Faculty
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </SpotlightCard>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
};

export default RolesPlansPage;
