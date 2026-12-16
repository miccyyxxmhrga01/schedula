import React, { useMemo } from 'react';
import { AlertTriangle, CalendarOff, Clock, MapPin, User } from 'lucide-react';
import { useSchedula } from '../../store/schedulaStore';
import type { DayOfWeek, ScheduleItem } from '../../types/schedula';

export const DAYS_OF_WEEK: DayOfWeek[] = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

const START_HOUR = 7;
const END_HOUR = 18;
const HOUR_HEIGHT = 80;
const TOTAL_HOURS = END_HOUR - START_HOUR;

function timeToMinutes(hhmm: string): number {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr) || 0;
  const m = Number(mStr) || 0;
  return h * 60 + m;
}

export function formatTime12h(hhmm: string): string {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr) || 0;
  const m = Number(mStr) || 0;
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`;
}

interface PositionedSchedule {
  item: ScheduleItem;
  top: number;
  height: number;
  lane: number;
  totalLanes: number;
}

function layoutDaySchedules(items: ScheduleItem[]): PositionedSchedule[] {
  const sorted = [...items].sort(
    (a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime)
  );
  const placed: PositionedSchedule[] = [];

  let cluster: PositionedSchedule[] = [];
  let clusterEnd = -1;

  const flushCluster = () => {
    if (cluster.length === 0) return;
    const maxLane = Math.max(...cluster.map((c) => c.lane)) + 1;
    for (const c of cluster) {
      c.totalLanes = maxLane;
      placed.push(c);
    }
    cluster = [];
    clusterEnd = -1;
  };

  const laneEnds: number[] = [];

  for (const item of sorted) {
    const startMin = Math.max(START_HOUR * 60, timeToMinutes(item.startTime));
    const endMin = Math.min(END_HOUR * 60, timeToMinutes(item.endTime));
    if (endMin <= startMin) continue;

    if (startMin >= clusterEnd) {
      flushCluster();
      laneEnds.length = 0;
    }

    let lane = laneEnds.findIndex((end) => end <= startMin);
    if (lane === -1) {
      lane = laneEnds.length;
      laneEnds.push(endMin);
    } else {
      laneEnds[lane] = endMin;
    }

    clusterEnd = Math.max(clusterEnd, endMin);

    const top = ((startMin - START_HOUR * 60) / 60) * HOUR_HEIGHT;
    const height = Math.max(40, ((endMin - startMin) / 60) * HOUR_HEIGHT);

    cluster.push({
      item,
      top,
      height,
      lane,
      totalLanes: 1,
    });
  }

  flushCluster();
  return placed;
}

const COLOR_TAG_CLASSES: Record<
  NonNullable<ScheduleItem['colorTag']>,
  { card: string; interactive: string; accent: string; code: string }
> = {
  solar: {
    card: 'bg-[#FFF9F5] border-[#FFD8BF]',
    interactive: 'hover:border-[#FF6B1A]/65 hover:bg-[#FFF5EE]',
    accent: 'bg-[#FF6B1A]',
    code: 'bg-[#FFF1E6] text-[#C94A00]',
  },
  amber: {
    card: 'bg-[#FFFCF2] border-amber-200/90',
    interactive: 'hover:border-amber-400 hover:bg-amber-50/70',
    accent: 'bg-amber-500',
    code: 'bg-amber-100/80 text-amber-800',
  },
  emerald: {
    card: 'bg-emerald-50/55 border-emerald-200/90',
    interactive: 'hover:border-emerald-400 hover:bg-emerald-50/85',
    accent: 'bg-emerald-500',
    code: 'bg-emerald-100/80 text-emerald-800',
  },
  sky: {
    card: 'bg-sky-50/60 border-sky-200/90',
    interactive: 'hover:border-sky-400 hover:bg-sky-50/90',
    accent: 'bg-sky-500',
    code: 'bg-sky-100/80 text-sky-800',
  },
  slate: {
    card: 'bg-[#F8F9FB] border-[#0F1117]/12',
    interactive: 'hover:border-[#0F1117]/30 hover:bg-white',
    accent: 'bg-[#5B6270]',
    code: 'bg-[#EEF1F5] text-[#0F1117]',
  },
};

export interface TimetableGridProps {
  schedules: ScheduleItem[];
  readOnly?: boolean;
  onSelectSchedule?: (schedule: ScheduleItem) => void;
  highlightConflictIds?: Set<number>;
  showSection?: boolean;
  showFaculty?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
}

export const TimetableGrid: React.FC<TimetableGridProps> = ({
  schedules,
  readOnly = false,
  onSelectSchedule,
  highlightConflictIds,
  showSection = true,
  showFaculty = true,
  emptyTitle = 'No classes scheduled',
  emptyDescription = 'There are no classes matching the current selection.',
}) => {
  const {
    getSubjectById,
    getFacultyById,
    getClassroomById,
    getSectionById,
  } = useSchedula();

  const activeSchedules = useMemo(
    () => schedules.filter((s) => s.status !== 'cancelled'),
    [schedules]
  );

  const byDay = useMemo(() => {
    const map = new Map<DayOfWeek, PositionedSchedule[]>();
    for (const day of DAYS_OF_WEEK) {
      const dayItems = activeSchedules.filter((s) => s.dayOfWeek === day);
      map.set(day, layoutDaySchedules(dayItems));
    }
    return map;
  }, [activeSchedules]);

  const hours = useMemo(
    () => Array.from({ length: TOTAL_HOURS + 1 }, (_, idx) => START_HOUR + idx),
    []
  );

  if (activeSchedules.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#0F1117]/12 bg-white px-6 py-16 text-center">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#0F1117]/8 bg-[#F8F9FB]">
          <CalendarOff className="h-5 w-5 text-[#FF6B1A]" />
        </div>
        <h3 className="mt-4 text-sm font-semibold text-[#0F1117]">
          {emptyTitle}
        </h3>
        <p className="mt-1 max-w-sm text-xs text-[#5B6270]">
          {emptyDescription}
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-[#0F1117]/8 bg-white shadow-[0_1px_3px_rgba(15,17,23,0.03)]">
      <div className="thin-scroll overflow-x-auto">
        <div className="min-w-[880px]">
          {/* Day Headers */}
          <div className="grid grid-cols-[72px_repeat(6,minmax(0,1fr))] border-b border-[#0F1117]/8 bg-[#F8F9FB]">
            <div className="flex items-center justify-center border-r border-[#0F1117]/8 px-2 py-3 text-[11px] font-semibold uppercase tracking-wider text-[#8E95A3]">
              Time
            </div>
            {DAYS_OF_WEEK.map((day) => {
              const count = byDay.get(day)?.length ?? 0;
              return (
                <div
                  key={day}
                  className="flex items-center justify-between border-r border-[#0F1117]/8 px-3 py-3 last:border-r-0"
                >
                  <span className="text-xs font-bold text-[#0F1117]">
                    {day}
                  </span>
                  <span className="tabular-nums text-[11px] font-semibold text-[#8E95A3]">
                    {count}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Time Rows & Columns */}
          <div
            className="relative grid grid-cols-[72px_repeat(6,minmax(0,1fr))]"
            style={{ height: TOTAL_HOURS * HOUR_HEIGHT }}
          >
            {/* Time Axis */}
            <div className="relative border-r border-[#0F1117]/8 bg-[#F8F9FB]/60">
              {hours.slice(0, -1).map((hour, index) => (
                <div
                  key={hour}
                  style={{ top: index * HOUR_HEIGHT, height: HOUR_HEIGHT }}
                  className="absolute inset-x-0 border-b border-[#0F1117]/6 px-2 pt-2 text-right"
                >
                  <span className="tabular-nums text-[11px] font-medium text-[#8E95A3]">
                    {formatTime12h(`${String(hour).padStart(2, '0')}:00`)}
                  </span>
                </div>
              ))}
            </div>

            {/* Day Columns */}
            {DAYS_OF_WEEK.map((day) => {
              const items = byDay.get(day) ?? [];
              return (
                <div
                  key={day}
                  className="relative border-r border-[#0F1117]/8 last:border-r-0"
                >
                  {/* Hour horizontal lines */}
                  {hours.slice(0, -1).map((hour, index) => (
                    <div
                      key={hour}
                      style={{ top: index * HOUR_HEIGHT, height: HOUR_HEIGHT }}
                      className="pointer-events-none absolute inset-x-0 border-b border-[#0F1117]/6"
                    />
                  ))}

                  {/* Class Blocks */}
                  {items.map(({ item, top, height, lane, totalLanes }) => {
                    const subject = getSubjectById(item.subjectId);
                    const faculty = getFacultyById(item.facultyId);
                    const classroom = getClassroomById(item.classroomId);
                    const section = getSectionById(item.sectionId);
                    const hasConflict =
                      highlightConflictIds?.has(item.id) ?? false;
                    const theme =
                      COLOR_TAG_CLASSES[item.colorTag ?? 'solar'] ??
                      COLOR_TAG_CLASSES.solar;
                    const isInteractive =
                      !readOnly && Boolean(onSelectSchedule);
                    const widthPct = 100 / totalLanes;
                    const leftPct = lane * widthPct;
                    const compact = height < 62;

                    return (
                      <div
                        key={item.id}
                        style={{
                          top: top + 2,
                          height: Math.max(36, height - 4),
                          left: `calc(${leftPct}% + 3px)`,
                          width: `calc(${widthPct}% - 6px)`,
                        }}
                        onClick={
                          isInteractive && onSelectSchedule
                            ? () => onSelectSchedule(item)
                            : undefined
                        }
                        role={isInteractive ? 'button' : undefined}
                        tabIndex={isInteractive ? 0 : undefined}
                        onKeyDown={
                          isInteractive && onSelectSchedule
                            ? (e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  onSelectSchedule(item);
                                }
                              }
                            : undefined
                        }
                        title={`${subject?.subjectCode ?? 'SUBJ'} — ${
                          subject?.subjectName ?? ''
                        }\n${formatTime12h(item.startTime)} – ${formatTime12h(
                          item.endTime
                        )}\n${classroom?.roomCode ?? 'TBA'}`}
                        className={`group absolute overflow-hidden rounded-xl border px-2.5 py-1.5 text-left shadow-[0_1px_2px_rgba(15,17,23,0.04)] transition-all duration-150 ${
                          theme.card
                        } ${
                          hasConflict
                            ? 'ring-2 ring-rose-500/75 ring-offset-1'
                            : ''
                        } ${
                          isInteractive
                            ? `cursor-pointer ${theme.interactive} hover:-translate-y-[1px] hover:shadow-[0_8px_18px_-6px_rgba(15,17,23,0.12)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B1A]`
                            : 'cursor-default'
                        }`}
                      >
                        {/* Crisp 3px left accent bar */}
                        <div
                          className={`absolute inset-y-0 left-0 w-[3px] ${
                            hasConflict ? 'bg-rose-500' : theme.accent
                          }`}
                        />

                        <div className="pl-1">
                          <div className="flex items-center justify-between gap-1">
                            <span
                              className={`inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-bold leading-none tracking-tight ${theme.code}`}
                            >
                              {subject?.subjectCode ?? `SUBJ-${item.subjectId}`}
                            </span>
                            {hasConflict && (
                              <AlertTriangle className="h-3 w-3 shrink-0 text-rose-600" />
                            )}
                          </div>

                          {!compact && (
                            <p className="mt-1 truncate text-[11px] font-semibold leading-tight text-[#0F1117]">
                              {subject?.subjectName ?? 'Scheduled Class'}
                            </p>
                          )}

                          {/* Single-line room + time metadata */}
                          <div className="mt-1 flex items-center gap-1.5 overflow-hidden whitespace-nowrap text-[10px] leading-tight text-[#5B6270]">
                            <span className="inline-flex shrink-0 items-center gap-0.5 font-medium tabular-nums">
                              <Clock className="h-2.5 w-2.5 text-[#8E95A3]" />
                              {formatTime12h(item.startTime)}
                            </span>
                            <span className="shrink-0 text-[#8E95A3]">·</span>
                            <span className="inline-flex min-w-0 items-center gap-0.5 truncate">
                              <MapPin className="h-2.5 w-2.5 shrink-0 text-[#8E95A3]" />
                              <span className="truncate font-medium">
                                {classroom?.roomCode ?? 'TBA'}
                              </span>
                            </span>
                          </div>

                          {height >= 84 && (
                            <div className="mt-1 space-y-0.5 text-[10px] leading-tight text-[#5B6270]">
                              {showSection && section && (
                                <p className="truncate font-semibold text-[#0F1117]/80">
                                  {section.sectionName}
                                </p>
                              )}
                              {showFaculty && faculty && (
                                <p className="inline-flex max-w-full items-center gap-1 truncate">
                                  <User className="h-2.5 w-2.5 shrink-0 text-[#8E95A3]" />
                                  <span className="truncate">
                                    {faculty.firstName} {faculty.lastName}
                                  </span>
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
