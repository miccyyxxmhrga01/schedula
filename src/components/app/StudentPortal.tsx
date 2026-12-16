import React, { useMemo } from 'react';
import {
  BookOpen,
  Clock,
  GraduationCap,
  Layers,
  Mail,
  MapPin,
  Phone,
  User,
} from 'lucide-react';
import { useSchedula } from '../../store/schedulaStore';
import type { ScheduleItem, StudentModule } from '../../types/schedula';
import { getTodayDayName } from './NotificationsDropdown';
import { TimetableGrid, formatTime12h } from './TimetableGrid';

export interface StudentPortalProps {
  activeModule: StudentModule;
}

function getCurrentHHmm(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(
    now.getMinutes()
  ).padStart(2, '0')}`;
}

export const StudentPortal: React.FC<StudentPortalProps> = ({
  activeModule,
}) => {
  const {
    state,
    currentUser,
    getDepartmentName,
    getSectionLabel,
    getSubjectById,
    getFacultyById,
    getClassroomById,
    getSectionById,
  } = useSchedula();

  const section = useMemo(
    () =>
      currentUser?.sectionId != null
        ? getSectionById(currentUser.sectionId)
        : undefined,
    [currentUser?.sectionId, getSectionById]
  );

  const studentSchedules = useMemo(() => {
    if (!currentUser || currentUser.sectionId == null) return [];
    return state.schedules.filter(
      (s) => s.status === 'active' && s.sectionId === currentUser.sectionId
    );
  }, [currentUser, state.schedules]);

  const todayName = getTodayDayName();

  const todaysSchedules = useMemo(() => {
    if (todayName === 'Sunday') return [];
    return studentSchedules
      .filter((s) => s.dayOfWeek === todayName)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  }, [studentSchedules, todayName]);

  const nextClass = useMemo(() => {
    const nowHHmm = getCurrentHHmm();
    return todaysSchedules.find((s) => s.endTime > nowHHmm) ?? null;
  }, [todaysSchedules]);

  const enrolledSubjectRows = useMemo(() => {
    const grouped = new Map<
      number,
      {
        subjectId: number;
        items: ScheduleItem[];
      }
    >();

    for (const item of studentSchedules) {
      const existing = grouped.get(item.subjectId);
      if (existing) {
        existing.items.push(item);
      } else {
        grouped.set(item.subjectId, { subjectId: item.subjectId, items: [item] });
      }
    }

    return Array.from(grouped.values()).map(({ subjectId, items }) => {
      const subject = getSubjectById(subjectId);
      const primaryFaculty = getFacultyById(items[0].facultyId);
      const uniqueRooms = Array.from(
        new Set(
          items
            .map((i) => getClassroomById(i.classroomId)?.roomCode)
            .filter(Boolean)
        )
      );
      return {
        subjectId,
        subject,
        facultyName: primaryFaculty
          ? `${primaryFaculty.firstName} ${primaryFaculty.lastName}`
          : 'TBA',
        items,
        roomsLabel: uniqueRooms.join(', ') || 'TBA',
      };
    });
  }, [studentSchedules, getSubjectById, getFacultyById, getClassroomById]);

  const totalUnits = useMemo(
    () =>
      enrolledSubjectRows.reduce(
        (sum, row) => sum + (row.subject?.units ?? 0),
        0
      ),
    [enrolledSubjectRows]
  );

  if (!currentUser) return null;

  const sectionLabel =
    currentUser.sectionId != null
      ? getSectionLabel(currentUser.sectionId)
      : section?.sectionName ?? 'Unassigned Section';
  const departmentLabel = getDepartmentName(currentUser.department);

  if (activeModule === 'schedule') {
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#0F1117]/8 bg-white px-5 py-4 shadow-[0_1px_3px_rgba(15,17,23,0.03)]">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#FF6B1A]">
              {sectionLabel} · {departmentLabel}
            </p>
            <h2 className="mt-0.5 text-base font-bold text-[#0F1117]">
              Weekly Class Schedule
            </h2>
          </div>
          <span className="tabular-nums text-xs font-medium text-[#5B6270]">
            Read-only · {studentSchedules.length} weekly sessions
          </span>
        </div>

        <TimetableGrid
          schedules={studentSchedules}
          readOnly
          showSection={false}
          showFaculty
          emptyTitle="No classes assigned to your section"
          emptyDescription="Your weekly timetable will appear here once the registrar publishes schedules for your section."
        />
      </div>
    );
  }

  if (activeModule === 'subjects') {
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#0F1117]">
              Enrolled Subjects
            </h2>
            <p className="text-xs text-[#5B6270]">
              {enrolledSubjectRows.length} subjects · {totalUnits} total units
              for {sectionLabel}
            </p>
          </div>
          <span className="text-xs font-semibold text-[#5B6270]">
            {section?.semester ?? '1st'} Semester ·{' '}
            {section?.schoolYear ?? '2026-2027'}
          </span>
        </div>

        <div className="overflow-hidden rounded-2xl border border-[#0F1117]/8 bg-white shadow-[0_1px_3px_rgba(15,17,23,0.03)]">
          <div className="thin-scroll overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#0F1117]/8 bg-[#F7F8FA] text-[11px] font-semibold uppercase tracking-wider text-[#8E95A3]">
                  <th className="px-5 py-3.5">Code</th>
                  <th className="px-5 py-3.5">Subject Title</th>
                  <th className="px-5 py-3.5 text-center">Units</th>
                  <th className="px-5 py-3.5">Instructor</th>
                  <th className="px-5 py-3.5">Schedule</th>
                  <th className="px-5 py-3.5">Room</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0F1117]/6 text-sm">
                {enrolledSubjectRows.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-12 text-center text-xs text-[#5B6270]"
                    >
                      No enrolled subjects found for your section yet.
                    </td>
                  </tr>
                ) : (
                  enrolledSubjectRows.map((row) => (
                    <tr
                      key={row.subjectId}
                      className="transition-colors hover:bg-[#F7F8FA]/70"
                    >
                      <td className="px-5 py-3.5">
                        <span className="rounded-lg bg-[#FFF3EB] px-2.5 py-1 text-xs font-bold text-[#FF6B1A]">
                          {row.subject?.subjectCode ?? `SUBJ-${row.subjectId}`}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-[#0F1117]">
                        {row.subject?.subjectName ?? 'Untitled Subject'}
                      </td>
                      <td className="tabular-nums px-5 py-3.5 text-center font-semibold text-[#0F1117]">
                        {row.subject?.units ?? 3}
                      </td>
                      <td className="px-5 py-3.5 text-xs font-medium text-[#5B6270]">
                        {row.facultyName}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex flex-col gap-1">
                          {row.items.map((item) => (
                            <span
                              key={item.id}
                              className="tabular-nums text-xs text-[#0F1117]"
                            >
                              <span className="font-semibold">
                                {item.dayOfWeek.slice(0, 3)}
                              </span>{' '}
                              {formatTime12h(item.startTime)} –{' '}
                              {formatTime12h(item.endTime)}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-xs font-semibold text-[#5B6270]">
                        {row.roomsLabel}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  if (activeModule === 'profile') {
    return (
      <div className="mx-auto max-w-3xl space-y-5">
        <div className="overflow-hidden rounded-2xl border border-[#0F1117]/8 bg-white shadow-[0_1px_3px_rgba(15,17,23,0.03)]">
          <div className="border-b border-[#0F1117]/8 bg-[#F8F9FB] px-6 py-6">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FF6B1A] text-xl font-bold text-white shadow-[0_8px_20px_-4px_rgba(255,107,26,0.35)]">
                {currentUser.firstName[0]}
                {currentUser.lastName[0]}
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#FF6B1A]">
                  Student · {sectionLabel}
                </p>
                <h2 className="mt-0.5 text-lg font-bold text-[#0F1117]">
                  {currentUser.firstName} {currentUser.lastName}
                </h2>
                <p className="mt-0.5 text-xs text-[#5B6270]">
                  @{currentUser.username} · {departmentLabel}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-2">
            <div className="rounded-xl border border-[#0F1117]/8 bg-[#F8F9FB] p-4">
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#8E95A3]">
                <GraduationCap className="h-3.5 w-3.5 text-[#FF6B1A]" />
                Program / Department
              </div>
              <p className="mt-1.5 text-sm font-semibold text-[#0F1117]">
                {departmentLabel}
              </p>
              <p className="text-xs text-[#5B6270]">{currentUser.department}</p>
            </div>

            <div className="rounded-xl border border-[#0F1117]/8 bg-[#F8F9FB] p-4">
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#8E95A3]">
                <Layers className="h-3.5 w-3.5 text-[#FF6B1A]" />
                Assigned Section
              </div>
              <p className="mt-1.5 text-sm font-semibold text-[#0F1117]">
                {sectionLabel}
              </p>
              <p className="text-xs text-[#5B6270]">
                {section
                  ? `Year ${section.yearLevel} · ${section.semester} Sem (${section.schoolYear})`
                  : 'Active Enrollment'}
              </p>
            </div>

            <div className="rounded-xl border border-[#0F1117]/8 bg-[#F8F9FB] p-4">
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#8E95A3]">
                <Mail className="h-3.5 w-3.5 text-[#FF6B1A]" />
                Email Address
              </div>
              <p className="mt-1.5 text-sm font-semibold text-[#0F1117]">
                {currentUser.email}
              </p>
            </div>

            <div className="rounded-xl border border-[#0F1117]/8 bg-[#F8F9FB] p-4">
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#8E95A3]">
                <Phone className="h-3.5 w-3.5 text-[#FF6B1A]" />
                Contact Number
              </div>
              <p className="tabular-nums mt-1.5 text-sm font-semibold text-[#0F1117]">
                {currentUser.contactNumber || 'Not provided'}
              </p>
            </div>

            <div className="rounded-xl border border-[#0F1117]/8 bg-[#F8F9FB] p-4 sm:col-span-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#8E95A3]">
                  <BookOpen className="h-3.5 w-3.5 text-[#FF6B1A]" />
                  Current Term Load Summary
                </div>
                <span className="tabular-nums text-xs font-bold text-[#FF6B1A]">
                  {totalUnits} Units
                </span>
              </div>
              <p className="mt-1.5 text-xs text-[#5B6270]">
                Enrolled in {enrolledSubjectRows.length} subjects across{' '}
                {studentSchedules.length} weekly class sessions. Academic
                assignments are managed by the Registrar.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Default: 'overview'
  const nextSubject = nextClass ? getSubjectById(nextClass.subjectId) : null;
  const nextRoom = nextClass ? getClassroomById(nextClass.classroomId) : null;

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="rounded-2xl border border-[#0F1117]/8 bg-white p-6 shadow-[0_1px_3px_rgba(15,17,23,0.03)]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#FF6B1A]">
              {sectionLabel} · {currentUser.department} · {departmentLabel}
            </p>
            <h2 className="mt-1 text-xl font-extrabold tracking-tight text-[#0F1117]">
              Welcome back, {currentUser.firstName} {currentUser.lastName}
            </h2>
            <p className="mt-1 text-xs text-[#5B6270]">
              Live read-only academic timetable and enrolled course load for{' '}
              {todayName}.
            </p>
          </div>
          <div className="rounded-xl border border-[#0F1117]/8 bg-[#F8F9FB] px-4 py-2.5 text-right">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#8E95A3]">
              Academic Term
            </p>
            <p className="text-xs font-bold text-[#0F1117]">
              {section?.semester ?? '1st'} Sem ·{' '}
              {section?.schoolYear ?? '2026-2027'}
            </p>
          </div>
        </div>
      </div>

      {/* 3 KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#0F1117]/8 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#5B6270]">
              Enrolled Subjects
            </span>
            <BookOpen className="h-4 w-4 text-[#8E95A3]" />
          </div>
          <p className="tabular-nums mt-3 text-3xl font-extrabold tracking-tight text-[#0F1117]">
            {enrolledSubjectRows.length}
          </p>
          <p className="mt-1.5 text-xs text-[#8E95A3]">
            {totalUnits} total academic units
          </p>
        </div>

        <div className="rounded-2xl border border-[#0F1117]/8 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#5B6270]">
              Classes Today
            </span>
            <Clock className="h-4 w-4 text-[#8E95A3]" />
          </div>
          <p className="tabular-nums mt-3 text-3xl font-extrabold tracking-tight text-[#0F1117]">
            {todaysSchedules.length}
          </p>
          <p className="mt-1.5 text-xs text-[#8E95A3]">
            Scheduled for {todayName}
          </p>
        </div>

        <div className="rounded-2xl border border-[#0F1117]/8 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#5B6270]">
              Next Class
            </span>
            <MapPin className="h-4 w-4 text-[#8E95A3]" />
          </div>
          <p className="mt-3 truncate text-2xl font-extrabold tracking-tight text-[#0F1117]">
            {nextSubject ? nextSubject.subjectCode : 'None left'}
          </p>
          <p className="mt-1.5 truncate text-xs text-[#8E95A3]">
            {nextClass
              ? `${formatTime12h(nextClass.startTime)} · ${
                  nextRoom?.roomCode ?? 'TBA'
                }`
              : `${studentSchedules.length} sessions this week`}
          </p>
        </div>
      </div>

      {/* Today's Schedule Timeline */}
      <div className="rounded-2xl border border-[#0F1117]/8 bg-white p-5 shadow-[0_1px_3px_rgba(15,17,23,0.03)]">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-[#0F1117]">
              Today&apos;s Schedule Timeline
            </h3>
            <p className="text-xs text-[#5B6270]">
              {todayName} sessions for {sectionLabel}
            </p>
          </div>
          <span className="tabular-nums text-xs font-semibold text-[#8E95A3]">
            {todaysSchedules.length} class
            {todaysSchedules.length === 1 ? '' : 'es'}
          </span>
        </div>

        {todaysSchedules.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#0F1117]/12 bg-[#F8F9FB] px-6 py-10 text-center">
            <p className="text-xs font-semibold text-[#0F1117]">
              No classes scheduled for {todayName}
            </p>
            <p className="mt-1 text-[11px] text-[#5B6270]">
              Check the Weekly Schedule tab to inspect your Monday–Saturday
              classes.
            </p>
          </div>
        ) : (
          <div className="relative space-y-3 pl-5 before:absolute before:bottom-3 before:left-2 before:top-3 before:w-0.5 before:bg-[#FFD4B8]">
            {todaysSchedules.map((item) => {
              const subject = getSubjectById(item.subjectId);
              const faculty = getFacultyById(item.facultyId);
              const room = getClassroomById(item.classroomId);
              const isNext = nextClass?.id === item.id;

              return (
                <div
                  key={item.id}
                  className={`relative rounded-xl border p-4 transition-colors ${
                    isNext
                      ? 'border-[#FF6B1A]/40 bg-[#FFF7F2]'
                      : 'border-[#0F1117]/8 bg-[#F8F9FB]'
                  }`}
                >
                  <span
                    className={`absolute -left-[18px] top-5 h-3 w-3 rounded-full border-2 border-white ${
                      isNext ? 'bg-[#FF6B1A]' : 'bg-[#FFD4B8]'
                    }`}
                  />
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-bold text-[#FF6B1A] ring-1 ring-[#FFD4B8]">
                          {subject?.subjectCode ?? 'CLASS'}
                        </span>
                        {isNext && (
                          <span className="rounded-full bg-[#FF6B1A] px-2 py-0.5 text-[10px] font-bold text-white">
                            Up Next
                          </span>
                        )}
                      </div>
                      <h4 className="mt-1.5 text-sm font-bold text-[#0F1117]">
                        {subject?.subjectName ?? 'Scheduled Class'}
                      </h4>
                    </div>
                    <span className="tabular-nums rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-[#0F1117] ring-1 ring-[#0F1117]/8">
                      {formatTime12h(item.startTime)} –{' '}
                      {formatTime12h(item.endTime)}
                    </span>
                  </div>
                  <div className="mt-2.5 flex flex-wrap items-center gap-4 text-xs text-[#5B6270]">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[#FF6B1A]" />
                      {room ? `${room.roomCode} (${room.building})` : 'TBA'}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <User className="h-3.5 w-3.5 text-[#8E95A3]" />
                      {faculty
                        ? `${faculty.firstName} ${faculty.lastName}`
                        : 'TBA'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
