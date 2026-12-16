import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Building2, Layers, Users } from 'lucide-react';
import type { ActiveAppModule, Role } from '../../types/schedula';

interface CampusGalleryPageProps {
  onOpenWorkspace: (preferredRole?: Role, module?: ActiveAppModule) => void;
}

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

interface GalleryCardItem {
  id: string;
  image: string;
  title: string;
  tag: string;
  description: string;
  targetModule: ActiveAppModule;
  icon: React.ComponentType<{ className?: string }>;
}

const GALLERY_CARDS: GalleryCardItem[] = [
  {
    id: 'timetable-engine',
    image: '/images/schedula-3d-blocks.png',
    title: 'Schedula Timetable Engine',
    tag: 'Scheduling Core',
    description: 'Composable weekly class blocks with instant overlap detection.',
    targetModule: 'schedules',
    icon: Layers,
  },
  {
    id: 'room-utilization',
    image: '/images/campus-lecture-hall.png',
    title: 'Smart Room Utilization',
    tag: 'Campus Spaces',
    description: 'Optimize lecture halls, computer labs, and studio capacities.',
    targetModule: 'classrooms',
    icon: Building2,
  },
  {
    id: 'faculty-workflow',
    image: '/images/faculty-workspace.png',
    title: 'Unified Faculty Workflow',
    tag: 'Teaching Hub',
    description: 'Real-time teaching loads, specializations & schedule requests.',
    targetModule: 'faculty',
    icon: Users,
  },
];

export const CampusGalleryPage: React.FC<CampusGalleryPageProps> = ({
  onOpenWorkspace,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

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
        <motion.div
          variants={itemVariants}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-2"
        >
          <div>
            <span className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#FF6B1A] tabular-nums">
              06 · CAMPUS GALLERY
            </span>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-[-0.03em] text-[#0F1117]">
              Designed for Every Campus Space
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#5B6270] max-w-sm">
            Select any card to jump directly into its live Schedula workspace module.
          </p>
        </motion.div>

        {/* 3 Full-Bleed White-Studio Photography Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {GALLERY_CARDS.map((card) => {
            const Icon = card.icon;
            const imgFailed = Boolean(failedImages[card.id]);

            return (
              <motion.button
                key={card.id}
                variants={itemVariants}
                type="button"
                onClick={() => onOpenWorkspace('admin', card.targetModule)}
                className="group relative text-left rounded-2xl border border-black/[0.08] bg-white overflow-hidden shadow-[0_14px_38px_-16px_rgba(15,17,23,0.1)] hover:border-[#FF6B1A]/40 hover:shadow-[0_22px_50px_-16px_rgba(255,107,26,0.22)] transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B1A]"
              >
                <div className="relative h-64 sm:h-72 lg:h-[388px] w-full overflow-hidden bg-white">
                  {!imgFailed ? (
                    <img
                      src={card.image}
                      alt={card.title}
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [card.id]: true }))
                      }
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.035]"
                    />
                  ) : (
                    <div className="h-full w-full flex flex-col items-center justify-center bg-gradient-to-br from-white via-[#FFF3EB] to-[#F7F8FA] p-6 text-center">
                      <div className="w-14 h-14 rounded-2xl bg-white border border-[#FFD4B8] flex items-center justify-center shadow-sm">
                        <Icon className="w-7 h-7 text-[#FF6B1A]" />
                      </div>
                      <span className="mt-3 text-xs font-semibold text-[#5B6270]">
                        {card.tag}
                      </span>
                    </div>
                  )}

                  {/* Subtle white-studio edge vignette for crisp glass legibility */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-white/55 via-white/10 to-transparent"
                  />

                  {/* Top-Right Action Button */}
                  <span
                    aria-hidden="true"
                    className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 backdrop-blur-md border border-black/[0.08] flex items-center justify-center text-[#0F1117] shadow-sm transition-all duration-200 group-hover:bg-[#FF6B1A] group-hover:text-white group-hover:border-[#FF6B1A] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  >
                    <ArrowUpRight className="w-4 h-4" />
                  </span>

                  {/* Frosted-Glass Caption Overlay */}
                  <div className="absolute inset-x-3 bottom-3 rounded-xl border border-white/80 bg-white/85 backdrop-blur-md px-3.5 py-3 shadow-[0_8px_24px_-8px_rgba(15,17,23,0.12)] transition-all duration-200 group-hover:bg-white/95">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#FF6B1A]">
                        <Icon className="w-3 h-3" />
                        {card.tag}
                      </span>
                      <span className="text-[11px] font-semibold text-[#0F1117] opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity">
                        Open →
                      </span>
                    </div>
                    <h3 className="mt-0.5 text-sm font-bold text-[#0F1117]">
                      {card.title}
                    </h3>
                    <p className="mt-1 text-xs text-[#5B6270] leading-snug max-h-0 opacity-0 overflow-hidden transition-all duration-200 group-hover:max-h-14 group-hover:opacity-100 group-focus-visible:max-h-14 group-focus-visible:opacity-100">
                      {card.description}
                    </p>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </motion.div>
    </section>
  );
};

export default CampusGalleryPage;
