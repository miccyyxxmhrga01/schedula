import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  Bell,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  MapPin,
} from 'lucide-react';
import { useSchedula } from '../../store/schedulaStore';
import type { ActiveAppModule, DayOfWeek } from '../../types/schedula';
import { formatTime12h } from './TimetableGrid';

const JS_DAY_TO_SCHEDULA: Record<number, DayOfWeek | 'Sunday'> = {
  0: 'Sunday',
  1: 'Monday',
  2: 'Tuesday',
  3: 'Wednesday',
  4: 'Thursday',
  5: 'Friday',
  6: 'Saturday',
};

export function getTodayDayName(): DayOfWeek | 'Sunday' {
  return JS_DAY_TO_SCHEDULA[new Date().getDay()] ?? 'Monday';
}

export interface NotificationsDropdownProps {
  onNavigateModule: (module: ActiveAppModule) => void;
}

export const NotificationsDropdown: React.FC<NotificationsDropdownProps> = ({
  onNavigateModule,
}) => {
  const {
    state,
    currentUser,
    getSubjectById,
    getClassroomById,
    getSectionById,
  } = useSchedula();

  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const today = getTodayDayName();

  const unresolvedConflicts = useMemo(
    () => state.conflicts.filter((c) => c.resolvedStatus === 'unresolved'),
    [state.conflicts]
  );

  const todaysClasses = useMemo(() => {
    if (!currentUser || today === 'Sunday') return [];
    if (currentUser.role === 'faculty') {
      return state.schedules
        .filter(
          (s) =>
            s.status === 'active' &&
            s.facultyId === currentUser.facultyId &&
            s.dayOfWeek === today
        )
        .sort((a, b) => a.startTime.localeCompare(b.startTime));
    }
    if (currentUser.role === 'student') {
      return state.schedules
        .filter(
          (s) =>
            s.status === 'active' &&
            s.sectionId === currentUser.sectionId &&
            s.dayOfWeek === today
        )
        .sort((a, b) => a.startTime.localeCompare(b.startTime));
    }
    return [];
  }, [currentUser, state.schedules, today]);

  const isAdmin = currentUser?.role === 'admin';
  const badgeCount = isAdmin
    ? unresolvedConflicts.length
    : todaysClasses.length;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Open notifications"
        aria-expanded={open}
        className={`relative flex h-9 w-9 items-center justify-center rounded-xl border transition-colors ${
          open
            ? 'border-[#FF6B1A]/40 bg-[#FFF3EB] text-[#FF6B1A]'
            : 'border-[#0F1117]/8 bg-white text-[#5B6270] hover:border-[#FF6B1A]/30 hover:text-[#0F1117]'
        }`}
      >
        <Bell className="h-4 w-4" />
        {badgeCount > 0 && (
          <span
            className={`tabular-nums absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[10px] font-bold text-white shadow-sm ${
              isAdmin ? 'bg-rose-500' : 'bg-[#FF6B1A]'
            }`}
          >
            {badgeCount > 9 ? '9+' : badgeCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97 }}
            transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
            className="absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-2xl border border-[#0F1117]/10 bg-white shadow-[0_20px_48px_-12px_rgba(15,17,23,0.16)] sm:w-96"
          >
            <div className="flex items-center justify-between border-b border-[#0F1117]/8 bg-[#F7F8FA] px-4 py-3">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F1117]">
                  {isAdmin ? 'Conflict Alerts' : `Today's Classes`}
                </h3>
                <p className="text-[11px] text-[#5B6270]">
                  {isAdmin
                    ? `${unresolvedConflicts.length} unresolved conflict${
                        unresolvedConflicts.length === 1 ? '' : 's'
                      } detected`
                    : `${today} · ${todaysClasses.length} scheduled session${
                        todaysClasses.length === 1 ? '' : 's'
                      }`}
                </p>
              </div>
              {badgeCount > 0 && (
                <span className="tabular-nums rounded-full bg-[#FFF3EB] px-2.5 py-0.5 text-[11px] font-semibold text-[#FF6B1A]">
                  {badgeCount}
                </span>
              )}
            </div>

            <div className="thin-scroll max-h-80 overflow-y-auto divide-y divide-[#0F1117]/6">
              {isAdmin ? (
                unresolvedConflicts.length === 0 ? (
                  <div className="flex flex-col items-center px-6 py-10 text-center">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                      <CheckCircle2 className="h-5 w-5" />
                    </div>
                    <p className="mt-3 text-xs font-semibold text-[#0F1117]">
                      Zero schedule conflicts
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#5B6270]">
                      All rooms, faculty, and sections are conflict-free.
                    </p>
                  </div>
                ) : (
                  unresolvedConflicts.map((conflict) => (
                    <button
                      key={conflict.id}
                      type="button"
                      onClick={() => {
                        onNavigateModule('conflicts');
                        setOpen(false);
                      }}
                      className="flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-[#FFF7F2]"
                    >
                      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
                        <AlertTriangle className="h-3.5 w-3.5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#0F1117]">
                            {conflict.conflictType}
                          </span>
                          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#8E95A3]" />
                        </div>
                        <p className="mt-0.5 line-clamp-2 text-[11px] leading-relaxed text-[#5B6270]">
                          {conflict.description}
                        </p>
                      </div>
                    </button>
                  ))
                )
              ) : todaysClasses.length === 0 ? (
                <div className="flex flex-col items-center px-6 py-10 text-center">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F7F8FA] text-[#8E95A3]">
                    <Calendar className="h-5 w-5" />
                  </div>
                  <p className="mt-3 text-xs font-semibold text-[#0F1117]">
                    No classes today ({today})
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#5B6270]">
                    Open your weekly timetable to view upcoming sessions.
                  </p>
                </div>
              ) : (
                todaysClasses.map((item) => {
                  const subject = getSubjectById(item.subjectId);
                  const room = getClassroomById(item.classroomId);
                  const section = getSectionById(item.sectionId);
                  const targetModule: ActiveAppModule =
                    currentUser?.role === 'faculty' ? 'timetable' : 'schedule';

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onNavigateModule(targetModule);
                        setOpen(false);
                      }}
                      className="flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-[#FFF7F2]"
                    >
                      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#FFF3EB] text-[#FF6B1A]">
                        <Clock className="h-3.5 w-3.5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-xs font-semibold text-[#0F1117]">
                            {subject?.subjectCode ?? 'CLASS'} ·{' '}
                            {subject?.subjectName ?? 'Scheduled Session'}
                          </span>
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#5B6270]">
                          <span className="tabular-nums font-medium text-[#0F1117]">
                            {formatTime12h(item.startTime)} –{' '}
                            {formatTime12h(item.endTime)}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3 w-3 text-[#8E95A3]" />
                            {room?.roomCode ?? 'TBA'}
                          </span>
                          {currentUser?.role === 'faculty' && section && (
                            <span className="font-medium text-[#FF6B1A]">
                              {section.sectionName}
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            <div className="border-t border-[#0F1117]/8 bg-[#F7F8FA] px-4 py-2.5">
              <button
                type="button"
                onClick={() => {
                  onNavigateModule(
                    isAdmin
                      ? 'conflicts'
                      : currentUser?.role === 'faculty'
                        ? 'timetable'
                        : 'schedule'
                  );
                  setOpen(false);
                }}
                className="flex w-full items-center justify-center gap-1.5 rounded-lg py-1 text-xs font-semibold text-[#FF6B1A] transition-colors hover:bg-[#FFF3EB]"
              >
                {isAdmin ? 'Open Conflict Center' : 'View Full Timetable'}
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
