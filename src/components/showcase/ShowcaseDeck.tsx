import React, { useCallback, useEffect, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type {
  ActiveAppModule,
  Role,
  ShowcasePageId,
} from '../../types/schedula';
import BentoFeaturesPage from './BentoFeaturesPage';
import SchedulaLogo from '../brand/SchedulaLogo';
import CampusGalleryPage from './CampusGalleryPage';
import ConflictShieldPage from './ConflictShieldPage';
import GetStartedPage from './GetStartedPage';
import HeroPage from './HeroPage';
import LivePreviewPage from './LivePreviewPage';
import RolesPlansPage from './RolesPlansPage';

export interface ShowcaseDeckProps {
  activePage: ShowcasePageId;
  onChangePage: (page: ShowcasePageId) => void;
  onNavigateAuth: (initialTab?: 'login' | 'register', roleHint?: Role) => void;
  onOpenWorkspace: (preferredRole?: Role, module?: ActiveAppModule) => void;
}

interface PageMeta {
  id: ShowcasePageId;
  code: string;
  label: string;
}

const PAGES: PageMeta[] = [
  { id: 0, code: '01', label: 'Home' },
  { id: 1, code: '02', label: 'Preview' },
  { id: 2, code: '03', label: 'Features' },
  { id: 3, code: '04', label: 'Conflict Shield' },
  { id: 4, code: '05', label: 'Portals' },
  { id: 5, code: '06', label: 'Gallery' },
  { id: 6, code: '07', label: 'Launch' },
];

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

export const ShowcaseDeck: React.FC<ShowcaseDeckProps> = ({
  activePage,
  onChangePage,
  onNavigateAuth,
  onOpenWorkspace,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const lastWheelAtRef = useRef<number>(0);
  const prevPageRef = useRef<ShowcasePageId>(activePage);

  const direction = activePage >= prevPageRef.current ? 1 : -1;

  useEffect(() => {
    prevPageRef.current = activePage;
    if (stageRef.current) {
      stageRef.current.scrollTop = 0;
    }
  }, [activePage]);

  const goPrev = useCallback(() => {
    if (activePage > 0) {
      onChangePage((activePage - 1) as ShowcasePageId);
    }
  }, [activePage, onChangePage]);

  const goNext = useCallback(() => {
    if (activePage < 6) {
      onChangePage((activePage + 1) as ShowcasePageId);
    }
  }, [activePage, onChangePage]);

  // Keyboard navigation (ArrowLeft / ArrowRight)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target) {
        const tag = target.tagName;
        if (
          tag === 'INPUT' ||
          tag === 'TEXTAREA' ||
          tag === 'SELECT' ||
          target.isContentEditable
        ) {
          return;
        }
      }

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [goNext, goPrev]);

  // Debounced wheel handler (650ms cooldown, respects nested mobile scroll)
  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const absY = Math.abs(e.deltaY);
    if (absY < 24) return;

    const stage = stageRef.current;
    if (stage && stage.scrollHeight > stage.clientHeight + 2) {
      const atTop = stage.scrollTop <= 4;
      const atBottom =
        stage.scrollTop + stage.clientHeight >= stage.scrollHeight - 4;
      if ((e.deltaY > 0 && !atBottom) || (e.deltaY < 0 && !atTop)) {
        return;
      }
    }

    let node = e.target as HTMLElement | null;
    while (node && node !== stage) {
      if (node.scrollHeight > node.clientHeight + 2) {
        const overflowY = window.getComputedStyle(node).overflowY;
        if (overflowY === 'auto' || overflowY === 'scroll') {
          const nestedTop = node.scrollTop <= 4;
          const nestedBottom =
            node.scrollTop + node.clientHeight >= node.scrollHeight - 4;
          if ((e.deltaY > 0 && !nestedBottom) || (e.deltaY < 0 && !nestedTop)) {
            return;
          }
        }
      }
      node = node.parentElement;
    }

    const now = Date.now();
    if (now - lastWheelAtRef.current < 650) return;
    lastWheelAtRef.current = now;

    if (e.deltaY > 0) {
      goNext();
    } else {
      goPrev();
    }
  };

  const pageVariants = {
    enter: (dir: number) =>
      shouldReduceMotion
        ? { opacity: 0 }
        : {
            opacity: 0,
            x: dir * 20,
            scale: 0.99,
          },
    center: shouldReduceMotion
      ? { opacity: 1 }
      : {
          opacity: 1,
          x: 0,
          scale: 1,
        },
    exit: (dir: number) =>
      shouldReduceMotion
        ? { opacity: 0 }
        : {
            opacity: 0,
            x: dir * -20,
            scale: 0.99,
          },
  };

  const renderPage = () => {
    switch (activePage) {
      case 0:
        return (
          <HeroPage
            onChangePage={onChangePage}
            onOpenWorkspace={onOpenWorkspace}
          />
        );
      case 1:
        return <LivePreviewPage onOpenWorkspace={onOpenWorkspace} />;
      case 2:
        return <BentoFeaturesPage onOpenWorkspace={onOpenWorkspace} />;
      case 3:
        return <ConflictShieldPage onOpenWorkspace={onOpenWorkspace} />;
      case 4:
        return <RolesPlansPage onOpenWorkspace={onOpenWorkspace} />;
      case 5:
        return <CampusGalleryPage onOpenWorkspace={onOpenWorkspace} />;
      case 6:
        return (
          <GetStartedPage
            onChangePage={onChangePage}
            onNavigateAuth={onNavigateAuth}
            onOpenWorkspace={onOpenWorkspace}
          />
        );
    }
  };

  const currentMeta = PAGES[activePage] ?? PAGES[0];

  return (
    <div
      onWheel={handleWheel}
      className="h-[100dvh] w-full bg-white text-[#0F1117] flex flex-col overflow-hidden"
    >
      {/* Top Minimal White Bar */}
      <header className="sticky top-0 z-30 h-14 shrink-0 border-b border-black/[0.06] bg-white/95 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between gap-3">
        {/* Left: SCHEDULA° Brand Logo */}
        <button
          type="button"
          onClick={() => onChangePage(0)}
          aria-label="Go to SCHEDULA home"
          className="shrink-0 focus:outline-none"
        >
          <SchedulaLogo variant="horizontal" size="sm" />
        </button>

        {/* Center: Minimal Floating Text Links with Active Solar Underline */}
        <nav
          aria-label="Showcase pages"
          className="hidden md:flex items-center gap-1 overflow-x-auto"
        >
          {PAGES.map((page) => {
            const isActive = activePage === page.id;
            return (
              <button
                key={page.id}
                type="button"
                onClick={() => onChangePage(page.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative whitespace-nowrap px-2.5 py-2 text-xs font-semibold transition-colors tabular-nums ${
                  isActive
                    ? 'text-[#0F1117]'
                    : 'text-[#5B6270] hover:text-[#0F1117]'
                }`}
              >
                <span
                  className={`mr-1 ${
                    isActive ? 'text-[#FF6B1A]' : 'text-[#8E95A3]'
                  }`}
                >
                  {page.code}
                </span>
                {page.label}
                {isActive && (
                  <motion.span
                    layoutId="showcase-nav-underline"
                    transition={{
                      duration: shouldReduceMotion ? 0.1 : 0.22,
                      ease: EASE_OUT,
                    }}
                    className="absolute inset-x-2.5 bottom-0.5 h-[2px] rounded-full bg-[#FF6B1A]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right: Sign In + Launch App */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onNavigateAuth('login')}
            className="rounded-xl border border-black/[0.09] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F1117] hover:border-[#FF6B1A]/40 hover:bg-[#FFF3EB]/40 transition-colors"
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => onOpenWorkspace('admin', 'dashboard')}
            className="solar-cta inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold"
          >
            <span>Launch App</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Main Viewport Stage */}
      <main
        ref={stageRef}
        className="relative flex-1 min-h-0 overflow-y-auto lg:overflow-hidden thin-scroll"
      >
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={activePage}
            custom={direction}
            variants={pageVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{
              duration: shouldReduceMotion ? 0.14 : 0.24,
              ease: EASE_OUT,
            }}
            className="min-h-full lg:h-full w-full"
          >
            {renderPage()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Bottom Floating Glass-White Dock */}
      <footer className="shrink-0 z-30 pt-1 pb-3 px-4 flex items-center justify-center pointer-events-none">
        <div className="pointer-events-auto inline-flex items-center gap-2.5 sm:gap-3.5 rounded-full border border-black/[0.08] bg-white/95 backdrop-blur-md shadow-[0_12px_32px_-12px_rgba(15,17,23,0.12)] px-2.5 py-1.5">
          <button
            type="button"
            onClick={goPrev}
            disabled={activePage === 0}
            className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.08] bg-white px-3 py-1 text-xs font-semibold text-[#0F1117] hover:border-[#FF6B1A]/40 hover:text-[#FF6B1A] disabled:opacity-35 disabled:pointer-events-none transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Prev</span>
          </button>

          {/* Interactive Dots + 0X / 07 · Label */}
          <div className="flex items-center gap-2.5 px-1">
            <div
              className="flex items-center gap-1.5"
              role="group"
              aria-label="Page indicators"
            >
              {PAGES.map((page) => {
                const isActive = activePage === page.id;
                return (
                  <button
                    key={page.id}
                    type="button"
                    onClick={() => onChangePage(page.id)}
                    aria-label={`Go to ${page.code} ${page.label}`}
                    aria-current={isActive ? 'page' : undefined}
                    className={`h-1.5 rounded-full transition-all duration-200 ${
                      isActive
                        ? 'w-5 bg-[#FF6B1A] shadow-[0_0_8px_rgba(255,107,26,0.45)]'
                        : 'w-1.5 bg-black/[0.15] hover:bg-[#FF6B1A]/55'
                    }`}
                  />
                );
              })}
            </div>
            <span className="text-[11px] font-semibold text-[#5B6270] tabular-nums whitespace-nowrap">
              <span className="font-bold text-[#0F1117]">{currentMeta.code}</span>{' '}
              / 07 · {currentMeta.label}
            </span>
          </div>

          <button
            type="button"
            onClick={goNext}
            disabled={activePage === 6}
            className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.08] bg-white px-3 py-1 text-xs font-semibold text-[#0F1117] hover:border-[#FF6B1A]/40 hover:text-[#FF6B1A] disabled:opacity-35 disabled:pointer-events-none transition-colors"
          >
            <span>Next</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </footer>
    </div>
  );
};

export default ShowcaseDeck;
