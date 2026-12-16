import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Building2,
  CalendarCheck,
  Check,
  Layers,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useSchedula } from '../../store/schedulaStore';
import type { ActiveAppModule, Role } from '../../types/schedula';
import SpotlightCard from './SpotlightCard';

interface ConflictShieldPageProps {
  onOpenWorkspace: (preferredRole?: Role, module?: ActiveAppModule) => void;
}

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

const HIGHLIGHTS = [
  'Real-time room, faculty & section overlap checks',
  'Instant Admin-to-Student timetable sync',
  'Dedicated portals for Admin, Faculty & Students',
];

export const ConflictShieldPage: React.FC<ConflictShieldPageProps> = ({
  onOpenWorkspace,
}) => {
  const { state } = useSchedula();
  const shouldReduceMotion = useReducedMotion();

  const activeCount = state.schedules.filter((s) => s.status === 'active').length;
  const unresolvedCount = state.conflicts.filter(
    (c) => c.resolvedStatus === 'unresolved'
  ).length;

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
    <section className="h-full w-full bg-white px-4 sm:px-8 py-4 lg:py-5 flex items-center lg:overflow-hidden">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="mx-auto w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center"
      >
        {/* Left Column */}
        <div className="lg:col-span-6 space-y-4">
          <motion.div variants={itemVariants}>
            <span className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#FF6B1A] tabular-nums">
              04 · CONFLICT SHIELD
            </span>
          </motion.div>

          <motion.h2
            variants={itemVariants}
            className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-[-0.03em] leading-[1.08] text-[#0F1117]"
          >
            Zero Double-Bookings, Automatically.
          </motion.h2>

          <motion.p
            variants={itemVariants}
            className="text-sm sm:text-base leading-relaxed text-[#5B6270] max-w-lg"
          >
            Every class slot is cross-checked across room availability, faculty
            timetables, and student sections the moment you schedule, stopping
            overlaps before they ever reach campus.
          </motion.p>

          <motion.ul variants={itemVariants} className="space-y-2.5 pt-1">
            {HIGHLIGHTS.map((text) => (
              <li key={text} className="flex items-center gap-2.5 text-sm text-[#0F1117]">
                <span className="w-5 h-5 rounded-full bg-[#FFF3EB] border border-[#FFD4B8] flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3 text-[#FF6B1A]" strokeWidth={2.5} />
                </span>
                <span className="font-medium">{text}</span>
              </li>
            ))}
          </motion.ul>

          <motion.div variants={itemVariants} className="pt-2">
            <button
              type="button"
              onClick={() => onOpenWorkspace('admin', 'conflicts')}
              className="solar-cta inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold"
            >
              Test Conflict Detector
              <ArrowRight className="w-4 h-4" />
            </button>
          </motion.div>
        </div>

        {/* Right Column: SpotlightCard with Concentric Solar Rings + 3 Orbital Chips */}
        <motion.div variants={itemVariants} className="lg:col-span-6">
          <SpotlightCard className="rounded-3xl p-6 sm:p-7 min-h-[320px] sm:min-h-[370px] flex flex-col items-center justify-center relative overflow-hidden bg-white">
            {/* Soft radial solar backdrop */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 50% 48%, rgba(255, 107, 26, 0.11) 0%, rgba(255, 140, 59, 0.04) 42%, rgba(255, 255, 255, 0) 72%)',
              }}
            />

            {/* Concentric Animated Solar-Amber Circular Rings */}
            <div className="relative flex items-center justify-center w-64 h-64 sm:w-72 sm:h-72">
              <div
                aria-hidden="true"
                className="animate-solar-ring-slow absolute inset-0 rounded-full border border-[#FF6B1A]/15"
              />
              <div
                aria-hidden="true"
                className="animate-solar-ring absolute inset-5 rounded-full border border-[#FF6B1A]/25 bg-[#FFF3EB]/25"
              />
              <div
                aria-hidden="true"
                className="animate-solar-ring-slow absolute inset-11 rounded-full border border-[#FF8C3B]/40 bg-[#FFF3EB]/50"
              />

              {/* 3 Orbital Verification Chips: Room · Faculty · Section */}
              <div className="absolute -top-1 left-1/2 -translate-x-1/2 z-20 inline-flex items-center gap-1.5 rounded-full border border-[#FFD4B8] bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-[#0F1117] shadow-[0_6px_16px_-6px_rgba(255,107,26,0.25)]">
                <Building2 className="w-3 h-3 text-[#FF6B1A]" />
                <span>Room</span>
              </div>

              <div className="absolute bottom-6 -left-1 sm:left-0 z-20 inline-flex items-center gap-1.5 rounded-full border border-[#FFD4B8] bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-[#0F1117] shadow-[0_6px_16px_-6px_rgba(255,107,26,0.25)]">
                <Users className="w-3 h-3 text-[#FF6B1A]" />
                <span>Faculty</span>
              </div>

              <div className="absolute bottom-6 -right-1 sm:right-0 z-20 inline-flex items-center gap-1.5 rounded-full border border-[#FFD4B8] bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-[#0F1117] shadow-[0_6px_16px_-6px_rgba(255,107,26,0.25)]">
                <Layers className="w-3 h-3 text-[#FF6B1A]" />
                <span>Section</span>
              </div>

              {/* Center Shield + CalendarCheck Emblem */}
              <div className="relative z-10 w-24 h-24 rounded-3xl border border-[#FFD4B8] bg-white shadow-[0_18px_40px_-10px_rgba(255,107,26,0.32),0_4px_12px_-4px_rgba(15,17,23,0.06)] flex items-center justify-center">
                <div className="relative flex items-center justify-center">
                  <ShieldCheck
                    className="w-11 h-11 text-[#FF6B1A]"
                    strokeWidth={1.6}
                  />
                  <span className="absolute -bottom-1.5 -right-2 w-7 h-7 rounded-xl bg-[#FFF3EB] border border-[#FFD4B8] flex items-center justify-center shadow-sm">
                    <CalendarCheck
                      className="w-3.5 h-3.5 text-[#FF6B1A]"
                      strokeWidth={2}
                    />
                  </span>
                </div>
              </div>
            </div>

            {/* Clean Live Status Readout */}
            <div className="relative z-10 mt-3 flex flex-wrap items-center justify-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#FFD4B8] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0F1117] shadow-sm tabular-nums">
                <span
                  className={`w-2 h-2 rounded-full ${
                    unresolvedCount === 0 ? 'bg-emerald-500' : 'bg-[#FF6B1A]'
                  }`}
                />
                {unresolvedCount === 0
                  ? '0 Unresolved Conflicts'
                  : `${unresolvedCount} Unresolved Conflict${unresolvedCount > 1 ? 's' : ''}`}
              </span>
              <span className="inline-flex items-center rounded-full border border-black/[0.07] bg-[#F7F8FA] px-3 py-1.5 text-xs font-medium text-[#5B6270] tabular-nums">
                {activeCount} Active Slots Checked
              </span>
            </div>
          </SpotlightCard>
        </motion.div>
      </motion.div>
    </section>
  );
};

export default ConflictShieldPage;
