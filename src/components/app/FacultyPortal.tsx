import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  FileText,
  Mail,
  MapPin,
  Phone,
  Plus,
  Send,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { useSchedula } from '../../store/schedulaStore';
import type {
  DayOfWeek,
  FacultyModule,
  ScheduleRequest,
} from '../../types/schedula';
import { getTodayDayName } from './NotificationsDropdown';
import { DAYS_OF_WEEK, TimetableGrid, formatTime12h } from './TimetableGrid';

export interface FacultyPortalProps {
  activeModule: FacultyModule;
}

const REQUEST_STATUS_STYLES: Record<
  ScheduleRequest['status'],
  { bg: string; text: string; label: string }
> = {
  pending: {
    bg: 'bg-[#FFF3EB] ring-1 ring-[#FFD4B8]',
    text: 'text-[#D95204]',
    label: 'Pending Review',
  },
  approved: {
    bg: 'bg-emerald-50 ring-1 ring-emerald-200',
    text: 'text-emerald-700',
    label: 'Approved',
  },
  rejected: {
    bg: 'bg-rose-50 ring-1 ring-rose-200',
    text: 'text-rose-700',
    label: 'Declined',
  },
};

export const FacultyPortal: React.FC<FacultyPortalProps> = ({
  activeModule,
}) => {
  const {
    state,
    currentUser,
    getDepartmentName,
    getSubjectById,
    getFacultyById,
    getClassroomById,
    getSectionById,
    submitRequest,
  } = useSchedula();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [requestType, setRequestType] =
    useState<ScheduleRequest['requestType']>('Room Change');
  const [selectedScheduleId, setSelectedScheduleId] = useState<number | null>(
    null
  );
  const [preferredDay, setPreferredDay] = useState<DayOfWeek>('Monday');
  const [preferredStartTime, setPreferredStartTime] = useState('08:00');
  const [preferredEndTime, setPreferredEndTime] = useState('09:30');
  const [preferredClassroomId, setPreferredClassroomId] = useState<
    number | null
  >(state.classrooms[0]?.id ?? null);
  const [reason, setReason] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const facultyProfile = useMemo(() => {
    if (!currentUser) return undefined;
    if (currentUser.facultyId != null) {
      return getFacultyById(currentUser.facultyId);
    }
    return state.faculty.find(
      (f) => f.email.toLowerCase() === currentUser.email.toLowerCase()
    );
  }, [currentUser, getFacultyById, state.faculty]);

  const effectiveFacultyId = facultyProfile?.id ?? currentUser?.facultyId ?? null;

  const facultySchedules = useMemo(() => {
    if (effectiveFacultyId == null) return [];
    return state.schedules.filter(
      (s) => s.status === 'active' && s.facultyId === effectiveFacultyId
    );
  }, [effectiveFacultyId, state.schedules]);

  const todayName = getTodayDayName();

  const todaysSchedules = useMemo(() => {
    if (todayName === 'Sunday') return [];
    return facultySchedules
      .filter((s) => s.dayOfWeek === todayName)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  }, [facultySchedules, todayName]);

  const facultyRequests = useMemo(() => {
    if (effectiveFacultyId == null) return [];
    return state.requests.filter((r) => r.facultyId === effectiveFacultyId);
  }, [effectiveFacultyId, state.requests]);

  const pendingCount = useMemo(
    () => facultyRequests.filter((r) => r.status === 'pending').length,
    [facultyRequests]
  );

  const teachingUnits = useMemo(() => {
    const seenCourseSections = new Set<string>();
    let total = 0;
    for (const s of facultySchedules) {
      const key = `${s.subjectId}-${s.sectionId}`;
      if (!seenCourseSections.has(key)) {
        seenCourseSections.add(key);
        total += getSubjectById(s.subjectId)?.units ?? 3;
      }
    }
    return total;
  }, [facultySchedules, getSubjectById]);

  const openNewRequestModal = () => {
    const firstSched = facultySchedules[0] ?? null;
    setRequestType('Room Change');
    setSelectedScheduleId(firstSched ? firstSched.id : null);
    setPreferredDay(firstSched?.dayOfWeek ?? 'Monday');
    setPreferredStartTime(firstSched?.startTime ?? '08:00');
    setPreferredEndTime(firstSched?.endTime ?? '09:30');
    setPreferredClassroomId(
      firstSched?.classroomId ?? state.classrooms[0]?.id ?? null
    );
    setReason('');
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleScheduleSelectChange = (val: string) => {
    const id = val ? Number(val) : null;
    setSelectedScheduleId(id);
    if (id != null) {
      const found = facultySchedules.find((s) => s.id === id);
      if (found) {
        setPreferredDay(found.dayOfWeek);
        setPreferredStartTime(found.startTime);
        setPreferredEndTime(found.endTime);
        setPreferredClassroomId(found.classroomId);
      }
    }
  };

  const handleSubmitRequest = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (effectiveFacultyId == null) {
      setFormError('No linked faculty record found for this account.');
      return;
    }
    if (!reason.trim()) {
      setFormError('Please provide a reason for this schedule request.');
      return;
    }
    if (preferredStartTime >= preferredEndTime) {
      setFormError('End time must be later than start time.');
      return;
    }

    submitRequest({
      facultyId: effectiveFacultyId,
      scheduleId: requestType === 'Extra Session' ? null : selectedScheduleId,
      requestType,
      preferredDay,
      preferredStartTime,
      preferredEndTime,
      preferredClassroomId,
      reason: reason.trim(),
    });
    setIsModalOpen(false);
  };

  if (!currentUser) return null;

  const departmentLabel = getDepartmentName(
    facultyProfile?.departmentCode ?? currentUser.department
  );

  if (activeModule === 'timetable') {
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#0F1117]/8 bg-white px-5 py-4 shadow-[0_1px_3px_rgba(15,17,23,0.03)]">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#FF6B1A]">
              {facultyProfile?.employeeNo ?? 'FACULTY'} · {departmentLabel}
            </p>
            <h2 className="mt-0.5 text-base font-bold text-[#0F1117]">
              Teaching Timetable
            </h2>
          </div>
          <span className="tabular-nums text-xs font-medium text-[#5B6270]">
            Read-only · {facultySchedules.length} weekly sessions
          </span>
        </div>

        <TimetableGrid
          schedules={facultySchedules}
          readOnly
          showSection
          showFaculty={false}
          emptyTitle="No classes assigned yet"
          emptyDescription="Once the administrator assigns teaching loads to you, your weekly schedule will appear here."
        />
      </div>
    );
  }

  if (activeModule === 'requests') {
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#0F1117]">
              Schedule Change Requests
            </h2>
            <p className="text-xs text-[#5B6270]">
              Submit room changes, time reschedules, or extra session proposals
              for registrar approval.
            </p>
          </div>
          <button
            type="button"
            onClick={openNewRequestModal}
            className="solar-cta inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold"
          >
            <Plus className="h-4 w-4" />
            New Request
          </button>
        </div>

        <div className="overflow-hidden rounded-2xl border border-[#0F1117]/8 bg-white shadow-[0_1px_3px_rgba(15,17,23,0.03)]">
          <div className="thin-scroll overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#0F1117]/8 bg-[#F7F8FA] text-[11px] font-semibold uppercase tracking-wider text-[#8E95A3]">
                  <th className="px-5 py-3.5">Type</th>
                  <th className="px-5 py-3.5">Class / Section</th>
                  <th className="px-5 py-3.5">Preferred Slot</th>
                  <th className="px-5 py-3.5">Room</th>
                  <th className="px-5 py-3.5">Reason</th>
                  <th className="px-5 py-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0F1117]/6 text-sm">
                {facultyRequests.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-12 text-center text-xs text-[#5B6270]"
                    >
                      You haven&apos;t submitted any schedule change requests yet.
                    </td>
                  </tr>
                ) : (
                  facultyRequests.map((req) => {
                    const linkedSchedule = req.scheduleId
                      ? state.schedules.find((s) => s.id === req.scheduleId)
                      : undefined;
                    const subject = linkedSchedule
                      ? getSubjectById(linkedSchedule.subjectId)
                      : undefined;
                    const section = linkedSchedule
                      ? getSectionById(linkedSchedule.sectionId)
                      : undefined;
                    const room = req.preferredClassroomId
                      ? getClassroomById(req.preferredClassroomId)
                      : undefined;
                    const statusStyle = REQUEST_STATUS_STYLES[req.status];

                    return (
                      <tr
                        key={req.id}
                        className="transition-colors hover:bg-[#F7F8FA]/70"
                      >
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <span className="inline-block whitespace-nowrap rounded-lg bg-[#FFF3EB] px-2.5 py-1 text-xs font-bold text-[#FF6B1A]">
                            {req.requestType}
                          </span>
                        </td>
                        <td className="px-5 py-3.5">
                          {linkedSchedule ? (
                            <div>
                              <p className="text-xs font-bold text-[#0F1117]">
                                {subject?.subjectCode ?? 'CLASS'} ·{' '}
                                {section?.sectionName ?? ''}
                              </p>
                              <p className="text-[11px] text-[#5B6270]">
                                Current: {linkedSchedule.dayOfWeek}{' '}
                                {formatTime12h(linkedSchedule.startTime)}
                              </p>
                            </div>
                          ) : (
                            <span className="text-xs font-medium text-[#5B6270]">
                              New Extra Session
                            </span>
                          )}
                        </td>
                        <td className="tabular-nums px-5 py-3.5 text-xs font-semibold text-[#0F1117]">
                          {req.preferredDay} ·{' '}
                          {formatTime12h(req.preferredStartTime)} –{' '}
                          {formatTime12h(req.preferredEndTime)}
                        </td>
                        <td className="px-5 py-3.5 text-xs font-medium text-[#5B6270]">
                          {room?.roomCode ?? 'Any available'}
                        </td>
                        <td className="max-w-xs px-5 py-3.5 text-xs text-[#5B6270]">
                          <p className="line-clamp-2">{req.reason}</p>
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold ${statusStyle.bg} ${statusStyle.text}`}
                          >
                            {req.status === 'approved' && (
                              <CheckCircle2 className="h-3 w-3" />
                            )}
                            {req.status === 'rejected' && (
                              <XCircle className="h-3 w-3" />
                            )}
                            {statusStyle.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* + New Request Modal */}
        <AnimatePresence>
          {isModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsModalOpen(false)}
                className="fixed inset-0 bg-[#0F1117]/30 backdrop-blur-[2px]"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 10 }}
                transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                className="relative z-10 w-full max-w-lg overflow-hidden rounded-3xl border border-[#0F1117]/10 bg-white shadow-[0_24px_60px_-16px_rgba(15,17,23,0.2)]"
              >
                <div className="flex items-center justify-between border-b border-[#0F1117]/8 px-6 py-4">
                  <div>
                    <h3 className="text-base font-extrabold text-[#0F1117]">
                      Submit Schedule Request
                    </h3>
                    <p className="text-xs text-[#5B6270]">
                      Approved requests automatically update the master timetable.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="rounded-xl p-1.5 text-[#8E95A3] hover:bg-[#F7F8FA] hover:text-[#0F1117]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <form onSubmit={handleSubmitRequest} className="space-y-4 p-6">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#0F1117]">
                      Request Type
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {(
                        [
                          'Room Change',
                          'Time Reschedule',
                          'Extra Session',
                        ] as const
                      ).map((type) => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setRequestType(type)}
                          className={`rounded-xl border py-2 text-xs font-bold transition-all ${
                            requestType === type
                              ? 'border-[#FF6B1A] bg-[#FFF7F2] text-[#FF6B1A]'
                              : 'border-[#0F1117]/10 bg-white text-[#5B6270] hover:text-[#0F1117]'
                          }`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                  </div>

                  {requestType !== 'Extra Session' && (
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#0F1117]">
                        Target Assigned Class
                      </label>
                      <select
                        value={selectedScheduleId ?? ''}
                        onChange={(e) =>
                          handleScheduleSelectChange(e.target.value)
                        }
                        className="w-full rounded-xl border border-[#0F1117]/12 bg-[#F7F8FA]/60 px-3 py-2.5 text-sm focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
                      >
                        {facultySchedules.length === 0 ? (
                          <option value="">No assigned classes</option>
                        ) : (
                          facultySchedules.map((s) => {
                            const subj = getSubjectById(s.subjectId);
                            const sec = getSectionById(s.sectionId);
                            return (
                              <option key={s.id} value={s.id}>
                                {subj?.subjectCode} ({sec?.sectionName}) —{' '}
                                {s.dayOfWeek} {formatTime12h(s.startTime)}
                              </option>
                            );
                          })
                        )}
                      </select>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#0F1117]">
                        Preferred Day
                      </label>
                      <select
                        value={preferredDay}
                        onChange={(e) =>
                          setPreferredDay(e.target.value as DayOfWeek)
                        }
                        className="w-full rounded-xl border border-[#0F1117]/12 bg-[#F7F8FA]/60 px-3 py-2.5 text-sm focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
                      >
                        {DAYS_OF_WEEK.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#0F1117]">
                        Preferred Classroom
                      </label>
                      <select
                        value={preferredClassroomId ?? ''}
                        onChange={(e) =>
                          setPreferredClassroomId(
                            e.target.value ? Number(e.target.value) : null
                          )
                        }
                        className="w-full rounded-xl border border-[#0F1117]/12 bg-[#F7F8FA]/60 px-3 py-2.5 text-sm focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
                      >
                        {state.classrooms
                          .filter((c) => c.isAvailable)
                          .map((room) => (
                            <option key={room.id} value={room.id}>
                              {room.roomCode} ({room.roomType})
                            </option>
                          ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#0F1117]">
                        Preferred Start
                      </label>
                      <input
                        type="time"
                        value={preferredStartTime}
                        onChange={(e) => setPreferredStartTime(e.target.value)}
                        className="w-full rounded-xl border border-[#0F1117]/12 bg-[#F7F8FA]/60 px-3 py-2 text-sm focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#0F1117]">
                        Preferred End
                      </label>
                      <input
                        type="time"
                        value={preferredEndTime}
                        onChange={(e) => setPreferredEndTime(e.target.value)}
                        className="w-full rounded-xl border border-[#0F1117]/12 bg-[#F7F8FA]/60 px-3 py-2 text-sm focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#0F1117]">
                      Reason / Justification
                    </label>
                    <textarea
                      rows={3}
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder="Explain why this room or time adjustment is needed..."
                      className="w-full rounded-xl border border-[#0F1117]/12 bg-[#F7F8FA]/60 px-3.5 py-2.5 text-sm focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
                    />
                  </div>

                  {formError && (
                    <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                      {formError}
                    </div>
                  )}

                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setIsModalOpen(false)}
                      className="rounded-xl border border-[#0F1117]/12 bg-white px-4 py-2.5 text-xs font-bold text-[#5B6270] hover:text-[#0F1117]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="solar-cta inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-bold"
                    >
                      <Send className="h-3.5 w-3.5" />
                      Submit Request
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  if (activeModule === 'profile') {
    const maxUnits = facultyProfile?.maxUnits ?? 21;
    const loadPct = Math.min(100, Math.round((teachingUnits / maxUnits) * 100));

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
                  {facultyProfile?.employeeNo ?? 'Faculty Member'}
                </p>
                <h2 className="mt-0.5 text-lg font-bold text-[#0F1117]">
                  {currentUser.firstName} {currentUser.lastName}
                </h2>
                <p className="mt-0.5 text-xs text-[#5B6270]">
                  {facultyProfile?.specialization ?? 'Academic Instructor'} ·{' '}
                  {departmentLabel}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-2">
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
                {currentUser.contactNumber}
              </p>
            </div>

            <div className="rounded-xl border border-[#0F1117]/8 bg-[#F8F9FB] p-4 sm:col-span-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8E95A3]">
                  Assigned Unit Load
                </span>
                <span className="tabular-nums text-xs font-bold text-[#FF6B1A]">
                  {teachingUnits} / {maxUnits} Units ({loadPct}%)
                </span>
              </div>
              <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-white ring-1 ring-[#0F1117]/8">
                <div
                  className="h-full rounded-full bg-[#FF6B1A] transition-all duration-300"
                  style={{ width: `${loadPct}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-[#5B6270]">
                Teaching {facultySchedules.length} weekly class sessions across{' '}
                {departmentLabel}.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Default: 'overview'
  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="rounded-2xl border border-[#0F1117]/8 bg-white p-6 shadow-[0_1px_3px_rgba(15,17,23,0.03)]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#FF6B1A]">
              {facultyProfile?.departmentCode ?? currentUser.department} ·{' '}
              {facultyProfile?.specialization ?? departmentLabel}
            </p>
            <h2 className="mt-1 text-xl font-extrabold tracking-tight text-[#0F1117]">
              Good day, {currentUser.firstName} {currentUser.lastName}
            </h2>
            <p className="mt-1 text-xs text-[#5B6270]">
              Live assigned classes, unit load, and schedule change requests for{' '}
              {todayName}.
            </p>
          </div>
          <div className="rounded-xl border border-[#0F1117]/8 bg-[#F8F9FB] px-4 py-2.5 text-right">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#8E95A3]">
              Employee ID
            </p>
            <p className="tabular-nums text-xs font-bold text-[#0F1117]">
              {facultyProfile?.employeeNo ?? 'FAC-ACTIVE'}
            </p>
          </div>
        </div>
      </div>

      {/* 4 KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#0F1117]/8 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#5B6270]">
              Assigned Classes
            </span>
            <BookOpen className="h-4 w-4 text-[#8E95A3]" />
          </div>
          <p className="tabular-nums mt-3 text-3xl font-extrabold tracking-tight text-[#0F1117]">
            {facultySchedules.length}
          </p>
          <p className="mt-1.5 text-xs text-[#8E95A3]">Weekly active sessions</p>
        </div>

        <div className="rounded-2xl border border-[#0F1117]/8 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#5B6270]">
              Total Teaching Units
            </span>
            <Users className="h-4 w-4 text-[#8E95A3]" />
          </div>
          <p className="tabular-nums mt-3 text-3xl font-extrabold tracking-tight text-[#0F1117]">
            {teachingUnits}
            <span className="text-sm font-semibold text-[#8E95A3]">
              {' '}
              / {facultyProfile?.maxUnits ?? 21}
            </span>
          </p>
          <p className="mt-1.5 text-xs text-[#8E95A3]">Academic load limit</p>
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
              Pending Requests
            </span>
            <FileText className="h-4 w-4 text-[#8E95A3]" />
          </div>
          <p className="tabular-nums mt-3 text-3xl font-extrabold tracking-tight text-[#0F1117]">
            {pendingCount}
          </p>
          <p className="mt-1.5 text-xs text-[#8E95A3]">
            {facultyRequests.length} total submitted
          </p>
        </div>
      </div>

      {/* Today's Schedule List */}
      <div className="rounded-2xl border border-[#0F1117]/8 bg-white p-5 shadow-[0_1px_3px_rgba(15,17,23,0.03)]">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-[#0F1117]">
              Today&apos;s Teaching Schedule
            </h3>
            <p className="text-xs text-[#5B6270]">
              {todayName} classes assigned to {currentUser.firstName}{' '}
              {currentUser.lastName}
            </p>
          </div>
          <span className="tabular-nums text-xs font-semibold text-[#8E95A3]">
            {todaysSchedules.length} session
            {todaysSchedules.length === 1 ? '' : 's'}
          </span>
        </div>

        {todaysSchedules.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#0F1117]/12 bg-[#F8F9FB] px-6 py-10 text-center">
            <p className="text-xs font-semibold text-[#0F1117]">
              No classes scheduled for {todayName}
            </p>
            <p className="mt-1 text-[11px] text-[#5B6270]">
              Switch to the Timetable tab to view your Monday–Saturday teaching
              schedule.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {todaysSchedules.map((item) => {
              const subject = getSubjectById(item.subjectId);
              const section = getSectionById(item.sectionId);
              const room = getClassroomById(item.classroomId);
              return (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#0F1117]/8 bg-[#F8F9FB] px-4 py-3.5"
                >
                  <div className="flex items-center gap-3">
                    <span className="rounded-lg bg-[#FFF3EB] px-2.5 py-1 text-xs font-bold text-[#D95204]">
                      {subject?.subjectCode ?? 'CLS'}
                    </span>
                    <div>
                      <p className="text-sm font-bold text-[#0F1117]">
                        {subject?.subjectName ?? 'Scheduled Class'}
                      </p>
                      <div className="mt-0.5 flex flex-wrap items-center gap-3 text-xs text-[#5B6270]">
                        <span className="font-semibold text-[#FF6B1A]">
                          {section?.sectionName ?? 'Section'}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3 w-3 text-[#8E95A3]" />
                          {room ? `${room.roomCode} (${room.building})` : 'TBA'}
                        </span>
                      </div>
                    </div>
                  </div>
                  <span className="tabular-nums rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-[#0F1117] ring-1 ring-[#0F1117]/8">
                    {formatTime12h(item.startTime)} –{' '}
                    {formatTime12h(item.endTime)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
