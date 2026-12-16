import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Edit3,
  Plus,
  Search,
  Trash2,
  UserCheck,
  UserX,
  X,
} from 'lucide-react';
import { useSchedula } from '../../store/schedulaStore';
import type {
  AdminModule,
  Classroom,
  Department,
  Faculty,
  Section,
  Subject,
} from '../../types/schedula';

export type CrudModule = Extract<
  AdminModule,
  'faculty' | 'classrooms' | 'subjects' | 'sections' | 'departments' | 'users'
>;

export interface AdminCrudViewsProps {
  activeModule: CrudModule;
}

const MODULE_META: Record<
  CrudModule,
  { title: string; subtitle: string; addLabel?: string }
> = {
  faculty: {
    title: 'Faculty Directory',
    subtitle: 'Manage instructors, specializations, and unit load limits.',
    addLabel: 'Add Faculty',
  },
  classrooms: {
    title: 'Classrooms & Labs',
    subtitle: 'Manage lecture halls, computer labs, and specialty studios.',
    addLabel: 'Add Classroom',
  },
  subjects: {
    title: 'Subject Catalog',
    subtitle: 'Manage curriculum subjects, unit weights, and year levels.',
    addLabel: 'Add Subject',
  },
  sections: {
    title: 'Academic Sections',
    subtitle: 'Manage class sections, capacities, and semester assignments.',
    addLabel: 'Add Section',
  },
  departments: {
    title: 'Departments & Programs',
    subtitle:
      'Manage degree programs (BSCompSci, BSIT, BSCrim, BSFT, BSET and more).',
    addLabel: 'Add Department',
  },
  users: {
    title: 'User Accounts',
    subtitle:
      'Inspect registered portal users and toggle account active status.',
  },
};

export const AdminCrudViews: React.FC<AdminCrudViewsProps> = ({
  activeModule,
}) => {
  const {
    state,
    currentUser,
    getDepartmentName,
    getSectionLabel,
    saveFaculty,
    deleteFaculty,
    saveClassroom,
    deleteClassroom,
    saveSubject,
    deleteSubject,
    saveSection,
    deleteSection,
    saveDepartment,
    deleteDepartment,
    toggleUserActive,
  } = useSchedula();

  const [query, setQuery] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  // Faculty form
  const [facDraft, setFacDraft] = useState<Omit<Faculty, 'id'> & { id?: number }>({
    employeeNo: '',
    firstName: '',
    lastName: '',
    email: '',
    contactNumber: '',
    departmentCode: state.departments[0]?.departmentCode ?? 'BSCompSci',
    specialization: '',
    maxUnits: 21,
    isActive: true,
  });

  // Classroom form
  const [roomDraft, setRoomDraft] = useState<
    Omit<Classroom, 'id'> & { id?: number }
  >({
    roomCode: '',
    roomName: '',
    building: '',
    floor: 1,
    capacity: 40,
    roomType: 'Lecture Hall',
    isAvailable: true,
  });

  // Subject form
  const [subjDraft, setSubjDraft] = useState<
    Omit<Subject, 'id'> & { id?: number }
  >({
    subjectCode: '',
    subjectName: '',
    departmentCode: state.departments[0]?.departmentCode ?? 'BSCompSci',
    units: 3,
    yearLevel: 1,
    semester: '1st',
    isActive: true,
  });

  // Section form
  const [secDraft, setSecDraft] = useState<Omit<Section, 'id'> & { id?: number }>({
    sectionName: '',
    departmentCode: state.departments[0]?.departmentCode ?? 'BSCompSci',
    yearLevel: 1,
    semester: '1st',
    schoolYear: '2026-2027',
    maxStudents: 40,
    isActive: true,
  });

  // Department form
  const [deptDraft, setDeptDraft] = useState<
    Omit<Department, 'id'> & { id?: number }
  >({
    departmentCode: '',
    departmentName: '',
    isActive: true,
  });

  const normalizedQuery = query.trim().toLowerCase();

  const filteredFaculty = useMemo(
    () =>
      state.faculty.filter((f) => {
        if (!normalizedQuery) return true;
        return `${f.employeeNo} ${f.firstName} ${f.lastName} ${f.email} ${f.departmentCode} ${f.specialization}`
          .toLowerCase()
          .includes(normalizedQuery);
      }),
    [state.faculty, normalizedQuery]
  );

  const filteredClassrooms = useMemo(
    () =>
      state.classrooms.filter((c) => {
        if (!normalizedQuery) return true;
        return `${c.roomCode} ${c.roomName} ${c.building} ${c.roomType}`
          .toLowerCase()
          .includes(normalizedQuery);
      }),
    [state.classrooms, normalizedQuery]
  );

  const filteredSubjects = useMemo(
    () =>
      state.subjects.filter((s) => {
        if (!normalizedQuery) return true;
        return `${s.subjectCode} ${s.subjectName} ${s.departmentCode}`
          .toLowerCase()
          .includes(normalizedQuery);
      }),
    [state.subjects, normalizedQuery]
  );

  const filteredSections = useMemo(
    () =>
      state.sections.filter((s) => {
        if (!normalizedQuery) return true;
        return `${s.sectionName} ${s.departmentCode} ${s.schoolYear}`
          .toLowerCase()
          .includes(normalizedQuery);
      }),
    [state.sections, normalizedQuery]
  );

  const filteredDepartments = useMemo(
    () =>
      state.departments.filter((d) => {
        if (!normalizedQuery) return true;
        return `${d.departmentCode} ${d.departmentName}`
          .toLowerCase()
          .includes(normalizedQuery);
      }),
    [state.departments, normalizedQuery]
  );

  const filteredUsers = useMemo(
    () =>
      state.users.filter((u) => {
        if (!normalizedQuery) return true;
        return `${u.username} ${u.firstName} ${u.lastName} ${u.email} ${u.role} ${u.department}`
          .toLowerCase()
          .includes(normalizedQuery);
      }),
    [state.users, normalizedQuery]
  );

  const openAddModal = () => {
    setConfirmDeleteId(null);
    const defaultDept = state.departments[0]?.departmentCode ?? 'BSCompSci';
    if (activeModule === 'faculty') {
      setFacDraft({
        employeeNo: `FAC-2026-${String(state.faculty.length + 1).padStart(3, '0')}`,
        firstName: '',
        lastName: '',
        email: '',
        contactNumber: '+63 917 555 0190',
        departmentCode: defaultDept,
        specialization: '',
        maxUnits: 21,
        isActive: true,
      });
    } else if (activeModule === 'classrooms') {
      setRoomDraft({
        roomCode: '',
        roomName: '',
        building: 'Tech Building',
        floor: 1,
        capacity: 40,
        roomType: 'Lecture Hall',
        isAvailable: true,
      });
    } else if (activeModule === 'subjects') {
      setSubjDraft({
        subjectCode: '',
        subjectName: '',
        departmentCode: defaultDept,
        units: 3,
        yearLevel: 1,
        semester: '1st',
        isActive: true,
      });
    } else if (activeModule === 'sections') {
      setSecDraft({
        sectionName: '',
        departmentCode: defaultDept,
        yearLevel: 1,
        semester: '1st',
        schoolYear: '2026-2027',
        maxStudents: 40,
        isActive: true,
      });
    } else if (activeModule === 'departments') {
      setDeptDraft({
        departmentCode: '',
        departmentName: '',
        isActive: true,
      });
    }
    setModalOpen(true);
  };

  const handleSaveModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeModule === 'faculty') {
      if (!facDraft.firstName.trim() || !facDraft.lastName.trim()) return;
      saveFaculty(facDraft);
    } else if (activeModule === 'classrooms') {
      if (!roomDraft.roomCode.trim() || !roomDraft.roomName.trim()) return;
      saveClassroom(roomDraft);
    } else if (activeModule === 'subjects') {
      if (!subjDraft.subjectCode.trim() || !subjDraft.subjectName.trim()) return;
      saveSubject(subjDraft);
    } else if (activeModule === 'sections') {
      if (!secDraft.sectionName.trim()) return;
      saveSection(secDraft);
    } else if (activeModule === 'departments') {
      if (!deptDraft.departmentCode.trim() || !deptDraft.departmentName.trim())
        return;
      saveDepartment(deptDraft);
    }
    setModalOpen(false);
  };

  const renderDeleteControls = (id: number, onDelete: (id: number) => void) => {
    if (confirmDeleteId === id) {
      return (
        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              onDelete(id);
              setConfirmDeleteId(null);
            }}
            className="rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-bold text-white hover:bg-rose-700"
          >
            Confirm
          </button>
          <button
            type="button"
            onClick={() => setConfirmDeleteId(null)}
            className="rounded-lg border border-[#0F1117]/10 px-2 py-1 text-xs font-semibold text-[#5B6270]"
          >
            Cancel
          </button>
        </div>
      );
    }
    return (
      <button
        type="button"
        onClick={() => setConfirmDeleteId(id)}
        aria-label="Delete item"
        className="rounded-lg border border-[#0F1117]/10 bg-white p-1.5 text-[#8E95A3] hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    );
  };

  const meta = MODULE_META[activeModule];

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#0F1117]/8 bg-[#F7F8FA] p-4">
        <div>
          <h2 className="text-base font-bold text-[#0F1117]">{meta.title}</h2>
          <p className="text-xs text-[#5B6270]">{meta.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8E95A3]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${activeModule}...`}
              className="w-56 rounded-xl border border-[#0F1117]/10 bg-white py-2 pl-9 pr-3 text-xs font-medium text-[#0F1117] placeholder:text-[#8E95A3] focus:border-[#FF6B1A] focus:outline-none sm:w-64"
            />
          </div>

          {meta.addLabel && (
            <button
              type="button"
              onClick={openAddModal}
              className="solar-cta inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold"
            >
              <Plus className="h-4 w-4" />
              {meta.addLabel}
            </button>
          )}
        </div>
      </div>

      {/* Table Container */}
      <div className="overflow-hidden rounded-2xl border border-[#0F1117]/8 bg-white shadow-[0_1px_3px_rgba(15,17,23,0.03)]">
        <div className="thin-scroll overflow-x-auto">
          {/* FACULTY TABLE */}
          {activeModule === 'faculty' && (
            <table className="w-full min-w-[780px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#0F1117]/8 bg-[#F7F8FA] text-[11px] font-semibold uppercase tracking-wider text-[#8E95A3]">
                  <th className="px-5 py-3.5">Employee No</th>
                  <th className="px-5 py-3.5">Name &amp; Email</th>
                  <th className="px-5 py-3.5">Department</th>
                  <th className="px-5 py-3.5">Specialization</th>
                  <th className="px-5 py-3.5 text-center">Max Units</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0F1117]/6 text-sm">
                {filteredFaculty.map((f) => (
                  <tr key={f.id} className="hover:bg-[#F7F8FA]/70">
                    <td className="tabular-nums px-5 py-3.5 text-xs font-bold text-[#FF6B1A]">
                      {f.employeeNo}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="text-xs font-bold text-[#0F1117]">
                        {f.firstName} {f.lastName}
                      </p>
                      <p className="text-[11px] text-[#5B6270]">{f.email}</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs font-semibold text-[#0F1117]">
                      {f.departmentCode}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#5B6270]">
                      {f.specialization}
                    </td>
                    <td className="tabular-nums px-5 py-3.5 text-center text-xs font-bold text-[#0F1117]">
                      {f.maxUnits}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          f.isActive
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-[#F1F3F6] text-[#5B6270]'
                        }`}
                      >
                        {f.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setFacDraft(f);
                            setConfirmDeleteId(null);
                            setModalOpen(true);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#0F1117]/10 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0F1117] hover:border-[#FF6B1A]/40 hover:bg-[#FFF7F2]"
                        >
                          <Edit3 className="h-3 w-3 text-[#FF6B1A]" />
                          Edit
                        </button>
                        {renderDeleteControls(f.id, deleteFaculty)}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {/* CLASSROOMS TABLE */}
          {activeModule === 'classrooms' && (
            <table className="w-full min-w-[780px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#0F1117]/8 bg-[#F7F8FA] text-[11px] font-semibold uppercase tracking-wider text-[#8E95A3]">
                  <th className="px-5 py-3.5">Room Code</th>
                  <th className="px-5 py-3.5">Room Name</th>
                  <th className="px-5 py-3.5">Building / Floor</th>
                  <th className="px-5 py-3.5">Type</th>
                  <th className="px-5 py-3.5 text-center">Capacity</th>
                  <th className="px-5 py-3.5">Availability</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0F1117]/6 text-sm">
                {filteredClassrooms.map((c) => (
                  <tr key={c.id} className="hover:bg-[#F7F8FA]/70">
                    <td className="px-5 py-3.5">
                      <span className="rounded-lg bg-[#FFF3EB] px-2.5 py-1 text-xs font-bold text-[#FF6B1A]">
                        {c.roomCode}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-xs font-bold text-[#0F1117]">
                      {c.roomName}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#5B6270]">
                      {c.building} · Floor {c.floor}
                    </td>
                    <td className="px-5 py-3.5 text-xs font-medium text-[#0F1117]">
                      {c.roomType}
                    </td>
                    <td className="tabular-nums px-5 py-3.5 text-center text-xs font-bold text-[#0F1117]">
                      {c.capacity}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          c.isAvailable
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {c.isAvailable ? 'Available' : 'Unavailable'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setRoomDraft(c);
                            setConfirmDeleteId(null);
                            setModalOpen(true);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#0F1117]/10 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0F1117] hover:border-[#FF6B1A]/40 hover:bg-[#FFF7F2]"
                        >
                          <Edit3 className="h-3 w-3 text-[#FF6B1A]" />
                          Edit
                        </button>
                        {renderDeleteControls(c.id, deleteClassroom)}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {/* SUBJECTS TABLE */}
          {activeModule === 'subjects' && (
            <table className="w-full min-w-[760px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#0F1117]/8 bg-[#F7F8FA] text-[11px] font-semibold uppercase tracking-wider text-[#8E95A3]">
                  <th className="px-5 py-3.5">Code</th>
                  <th className="px-5 py-3.5">Subject Name</th>
                  <th className="px-5 py-3.5">Department</th>
                  <th className="px-5 py-3.5 text-center">Units</th>
                  <th className="px-5 py-3.5">Year / Sem</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0F1117]/6 text-sm">
                {filteredSubjects.map((s) => (
                  <tr key={s.id} className="hover:bg-[#F7F8FA]/70">
                    <td className="px-5 py-3.5">
                      <span className="rounded-lg bg-[#FFF3EB] px-2.5 py-1 text-xs font-bold text-[#FF6B1A]">
                        {s.subjectCode}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-xs font-bold text-[#0F1117]">
                      {s.subjectName}
                    </td>
                    <td className="px-5 py-3.5 text-xs font-semibold text-[#5B6270]">
                      {s.departmentCode}
                    </td>
                    <td className="tabular-nums px-5 py-3.5 text-center text-xs font-bold text-[#0F1117]">
                      {s.units}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#5B6270]">
                      Year {s.yearLevel} · {s.semester} Sem
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          s.isActive
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-[#F1F3F6] text-[#5B6270]'
                        }`}
                      >
                        {s.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setSubjDraft(s);
                            setConfirmDeleteId(null);
                            setModalOpen(true);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#0F1117]/10 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0F1117] hover:border-[#FF6B1A]/40 hover:bg-[#FFF7F2]"
                        >
                          <Edit3 className="h-3 w-3 text-[#FF6B1A]" />
                          Edit
                        </button>
                        {renderDeleteControls(s.id, deleteSubject)}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {/* SECTIONS TABLE */}
          {activeModule === 'sections' && (
            <table className="w-full min-w-[740px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#0F1117]/8 bg-[#F7F8FA] text-[11px] font-semibold uppercase tracking-wider text-[#8E95A3]">
                  <th className="px-5 py-3.5">Section</th>
                  <th className="px-5 py-3.5">Department</th>
                  <th className="px-5 py-3.5">Year &amp; Term</th>
                  <th className="px-5 py-3.5 text-center">Max Students</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0F1117]/6 text-sm">
                {filteredSections.map((sec) => (
                  <tr key={sec.id} className="hover:bg-[#F7F8FA]/70">
                    <td className="px-5 py-3.5">
                      <span className="rounded-lg bg-[#FFF3EB] px-2.5 py-1 text-xs font-bold text-[#FF6B1A]">
                        {sec.sectionName}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="text-xs font-bold text-[#0F1117]">
                        {sec.departmentCode}
                      </p>
                      <p className="text-[11px] text-[#5B6270]">
                        {getDepartmentName(sec.departmentCode)}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#5B6270]">
                      Year {sec.yearLevel} · {sec.semester} Sem ({sec.schoolYear})
                    </td>
                    <td className="tabular-nums px-5 py-3.5 text-center text-xs font-bold text-[#0F1117]">
                      {sec.maxStudents}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          sec.isActive
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-[#F1F3F6] text-[#5B6270]'
                        }`}
                      >
                        {sec.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setSecDraft(sec);
                            setConfirmDeleteId(null);
                            setModalOpen(true);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#0F1117]/10 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0F1117] hover:border-[#FF6B1A]/40 hover:bg-[#FFF7F2]"
                        >
                          <Edit3 className="h-3 w-3 text-[#FF6B1A]" />
                          Edit
                        </button>
                        {renderDeleteControls(sec.id, deleteSection)}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {/* DEPARTMENTS TABLE */}
          {activeModule === 'departments' && (
            <table className="w-full min-w-[660px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#0F1117]/8 bg-[#F7F8FA] text-[11px] font-semibold uppercase tracking-wider text-[#8E95A3]">
                  <th className="px-5 py-3.5">Code</th>
                  <th className="px-5 py-3.5">Program / Department Name</th>
                  <th className="px-5 py-3.5 text-center">Sections</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0F1117]/6 text-sm">
                {filteredDepartments.map((dept) => {
                  const secCount = state.sections.filter(
                    (s) => s.departmentCode === dept.departmentCode
                  ).length;
                  return (
                    <tr key={dept.id} className="hover:bg-[#F7F8FA]/70">
                      <td className="px-5 py-3.5">
                        <span className="rounded-lg bg-[#FFF3EB] px-2.5 py-1 text-xs font-bold text-[#FF6B1A]">
                          {dept.departmentCode}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-xs font-bold text-[#0F1117]">
                        {dept.departmentName}
                      </td>
                      <td className="tabular-nums px-5 py-3.5 text-center text-xs font-bold text-[#5B6270]">
                        {secCount}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            dept.isActive
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-[#F1F3F6] text-[#5B6270]'
                          }`}
                        >
                          {dept.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setDeptDraft(dept);
                              setConfirmDeleteId(null);
                              setModalOpen(true);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#0F1117]/10 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0F1117] hover:border-[#FF6B1A]/40 hover:bg-[#FFF7F2]"
                          >
                            <Edit3 className="h-3 w-3 text-[#FF6B1A]" />
                            Edit
                          </button>
                          {renderDeleteControls(dept.id, deleteDepartment)}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}

          {/* USERS TABLE */}
          {activeModule === 'users' && (
            <table className="w-full min-w-[780px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#0F1117]/8 bg-[#F7F8FA] text-[11px] font-semibold uppercase tracking-wider text-[#8E95A3]">
                  <th className="px-5 py-3.5">User</th>
                  <th className="px-5 py-3.5">Username</th>
                  <th className="px-5 py-3.5">Role</th>
                  <th className="px-5 py-3.5">Department / Section</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Access Control</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0F1117]/6 text-sm">
                {filteredUsers.map((u) => {
                  const isSelf = currentUser?.id === u.id;
                  return (
                    <tr key={u.id} className="hover:bg-[#F7F8FA]/70">
                      <td className="px-5 py-3.5">
                        <p className="text-xs font-bold text-[#0F1117]">
                          {u.firstName} {u.lastName}
                        </p>
                        <p className="text-[11px] text-[#5B6270]">{u.email}</p>
                      </td>
                      <td className="px-5 py-3.5 text-xs font-semibold text-[#0F1117]">
                        @{u.username}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="rounded-full bg-[#FFF3EB] px-2.5 py-0.5 text-[11px] font-bold capitalize text-[#FF6B1A]">
                          {u.role}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-[#5B6270]">
                        {u.department}
                        {u.sectionId != null
                          ? ` · ${getSectionLabel(u.sectionId)}`
                          : ''}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            u.isActive
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {u.isActive ? 'Active' : 'Deactivated'}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        {isSelf ? (
                          <span className="rounded-lg bg-[#F7F8FA] px-2.5 py-1 text-[11px] font-semibold text-[#8E95A3]">
                            Current Session
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => toggleUserActive(u.id)}
                            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                              u.isActive
                                ? 'border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100'
                                : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                            }`}
                          >
                            {u.isActive ? (
                              <>
                                <UserX className="h-3.5 w-3.5" />
                                Deactivate
                              </>
                            ) : (
                              <>
                                <UserCheck className="h-3.5 w-3.5" />
                                Activate
                              </>
                            )}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Add / Edit Entity Modal */}
      <AnimatePresence>
        {modalOpen && activeModule !== 'users' && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setModalOpen(false)}
              className="fixed inset-0 bg-[#0F1117]/30 backdrop-blur-[2px]"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
              className="relative z-10 w-full max-w-lg overflow-hidden rounded-3xl border border-[#0F1117]/10 bg-white shadow-[0_24px_60px_-16px_rgba(15,17,23,0.22)]"
            >
              <div className="flex items-center justify-between border-b border-[#0F1117]/8 px-6 py-4">
                <h3 className="text-base font-extrabold text-[#0F1117]">
                  {meta.addLabel?.replace('Add ', 'Manage ')}
                </h3>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl p-1.5 text-[#8E95A3] hover:bg-[#F7F8FA] hover:text-[#0F1117]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSaveModal} className="space-y-4 p-6">
                {activeModule === 'faculty' && (
                  <>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="mb-1 block text-xs font-semibold">
                          Employee No
                        </label>
                        <input
                          required
                          type="text"
                          value={facDraft.employeeNo}
                          onChange={(e) =>
                            setFacDraft({
                              ...facDraft,
                              employeeNo: e.target.value,
                            })
                          }
                          className="w-full rounded-xl border border-[#0F1117]/12 bg-[#F7F8FA]/60 px-3 py-2 text-sm focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold">
                          Department
                        </label>
                        <select
                          value={facDraft.departmentCode}
                          onChange={(e) =>
                            setFacDraft({
                              ...facDraft,
                              departmentCode: e.target.value,
                            })
                          }
                          className="w-full rounded-xl border border-[#0F1117]/12 bg-[#F7F8FA]/60 px-3 py-2 text-sm focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
                        >
                          {state.departments.map((d) => (
                            <option key={d.id} value={d.departmentCode}>
                              {d.departmentCode}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="mb-1 block text-xs font-semibold">
                          First Name
                        </label>
                        <input
                          required
                          type="text"
                          value={facDraft.firstName}
                          onChange={(e) =>
                            setFacDraft({
                              ...facDraft,
                              firstName: e.target.value,
                            })
                          }
                          className="w-full rounded-xl border border-[#0F1117]/12 bg-[#F7F8FA]/60 px-3 py-2 text-sm focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold">
                          Last Name
                        </label>
                        <input
                          required
                          type="text"
                          value={facDraft.lastName}
                          onChange={(e) =>
                            setFacDraft({
                              ...facDraft,
                              lastName: e.target.value,
                            })
                          }
                          className="w-full rounded-xl border border-[#0F1117]/12 bg-[#F7F8FA]/60 px-3 py-2 text-sm focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="mb-1 block text-xs font-semibold">
                          Email
                        </label>
                        <input
                          required
                          type="email"
                          value={facDraft.email}
                          onChange={(e) =>
                            setFacDraft({ ...facDraft, email: e.target.value })
                          }
                          className="w-full rounded-xl border border-[#0F1117]/12 bg-[#F7F8FA]/60 px-3 py-2 text-sm focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold">
                          Max Units
                        </label>
                        <input
                          type="number"
                          min={3}
                          max={36}
                          value={facDraft.maxUnits}
                          onChange={(e) =>
                            setFacDraft({
                              ...facDraft,
                              maxUnits: Number(e.target.value),
                            })
                          }
                          className="w-full rounded-xl border border-[#0F1117]/12 bg-[#F7F8FA]/60 px-3 py-2 text-sm focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold">
                        Specialization
                      </label>
                      <input
                        type="text"
                        value={facDraft.specialization}
                        onChange={(e) =>
                          setFacDraft({
                            ...facDraft,
                            specialization: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-[#0F1117]/12 bg-[#F7F8FA]/60 px-3 py-2 text-sm focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </>
                )}

                {activeModule === 'classrooms' && (
                  <>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="mb-1 block text-xs font-semibold">
                          Room Code
                        </label>
                        <input
                          required
                          type="text"
                          value={roomDraft.roomCode}
                          onChange={(e) =>
                            setRoomDraft({
                              ...roomDraft,
                              roomCode: e.target.value,
                            })
                          }
                          placeholder="e.g. CS-Lab 203"
                          className="w-full rounded-xl border border-[#0F1117]/12 bg-[#F7F8FA]/60 px-3 py-2 text-sm focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold">
                          Room Type
                        </label>
                        <select
                          value={roomDraft.roomType}
                          onChange={(e) =>
                            setRoomDraft({
                              ...roomDraft,
                              roomType: e.target.value as Classroom['roomType'],
                            })
                          }
                          className="w-full rounded-xl border border-[#0F1117]/12 bg-[#F7F8FA]/60 px-3 py-2 text-sm focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
                        >
                          <option value="Lecture Hall">Lecture Hall</option>
                          <option value="Computer Lab">Computer Lab</option>
                          <option value="Specialty Lab">Specialty Lab</option>
                          <option value="Studio">Studio</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold">
                        Room Name
                      </label>
                      <input
                        required
                        type="text"
                        value={roomDraft.roomName}
                        onChange={(e) =>
                          setRoomDraft({
                            ...roomDraft,
                            roomName: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-[#0F1117]/12 bg-[#F7F8FA]/60 px-3 py-2 text-sm focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <label className="mb-1 block text-xs font-semibold">
                          Building
                        </label>
                        <input
                          type="text"
                          value={roomDraft.building}
                          onChange={(e) =>
                            setRoomDraft({
                              ...roomDraft,
                              building: e.target.value,
                            })
                          }
                          className="w-full rounded-xl border border-[#0F1117]/12 bg-[#F7F8FA]/60 px-3 py-2 text-sm focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold">
                          Floor
                        </label>
                        <input
                          type="number"
                          min={1}
                          value={roomDraft.floor}
                          onChange={(e) =>
                            setRoomDraft({
                              ...roomDraft,
                              floor: Number(e.target.value),
                            })
                          }
                          className="w-full rounded-xl border border-[#0F1117]/12 bg-[#F7F8FA]/60 px-3 py-2 text-sm focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold">
                          Capacity
                        </label>
                        <input
                          type="number"
                          min={5}
                          value={roomDraft.capacity}
                          onChange={(e) =>
                            setRoomDraft({
                              ...roomDraft,
                              capacity: Number(e.target.value),
                            })
                          }
                          className="w-full rounded-xl border border-[#0F1117]/12 bg-[#F7F8FA]/60 px-3 py-2 text-sm focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
                        />
                      </div>
                    </div>
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#0F1117]">
                      <input
                        type="checkbox"
                        checked={roomDraft.isAvailable}
                        onChange={(e) =>
                          setRoomDraft({
                            ...roomDraft,
                            isAvailable: e.target.checked,
                          })
                        }
                        className="rounded accent-[#FF6B1A]"
                      />
                      Room is available for scheduling
                    </label>
                  </>
                )}

                {activeModule === 'subjects' && (
                  <>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="mb-1 block text-xs font-semibold">
                          Subject Code
                        </label>
                        <input
                          required
                          type="text"
                          value={subjDraft.subjectCode}
                          onChange={(e) =>
                            setSubjDraft({
                              ...subjDraft,
                              subjectCode: e.target.value,
                            })
                          }
                          placeholder="e.g. CS309"
                          className="w-full rounded-xl border border-[#0F1117]/12 bg-[#F7F8FA]/60 px-3 py-2 text-sm focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold">
                          Department
                        </label>
                        <select
                          value={subjDraft.departmentCode}
                          onChange={(e) =>
                            setSubjDraft({
                              ...subjDraft,
                              departmentCode: e.target.value,
                            })
                          }
                          className="w-full rounded-xl border border-[#0F1117]/12 bg-[#F7F8FA]/60 px-3 py-2 text-sm focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
                        >
                          {state.departments.map((d) => (
                            <option key={d.id} value={d.departmentCode}>
                              {d.departmentCode}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold">
                        Subject Name
                      </label>
                      <input
                        required
                        type="text"
                        value={subjDraft.subjectName}
                        onChange={(e) =>
                          setSubjDraft({
                            ...subjDraft,
                            subjectName: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-[#0F1117]/12 bg-[#F7F8FA]/60 px-3 py-2 text-sm focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <label className="mb-1 block text-xs font-semibold">
                          Units
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={6}
                          value={subjDraft.units}
                          onChange={(e) =>
                            setSubjDraft({
                              ...subjDraft,
                              units: Number(e.target.value),
                            })
                          }
                          className="w-full rounded-xl border border-[#0F1117]/12 bg-[#F7F8FA]/60 px-3 py-2 text-sm focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold">
                          Year Level
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={5}
                          value={subjDraft.yearLevel}
                          onChange={(e) =>
                            setSubjDraft({
                              ...subjDraft,
                              yearLevel: Number(e.target.value),
                            })
                          }
                          className="w-full rounded-xl border border-[#0F1117]/12 bg-[#F7F8FA]/60 px-3 py-2 text-sm focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold">
                          Semester
                        </label>
                        <select
                          value={subjDraft.semester}
                          onChange={(e) =>
                            setSubjDraft({
                              ...subjDraft,
                              semester: e.target.value as Subject['semester'],
                            })
                          }
                          className="w-full rounded-xl border border-[#0F1117]/12 bg-[#F7F8FA]/60 px-3 py-2 text-sm focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
                        >
                          <option value="1st">1st</option>
                          <option value="2nd">2nd</option>
                          <option value="Summer">Summer</option>
                        </select>
                      </div>
                    </div>
                  </>
                )}

                {activeModule === 'sections' && (
                  <>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="mb-1 block text-xs font-semibold">
                          Section Name
                        </label>
                        <input
                          required
                          type="text"
                          value={secDraft.sectionName}
                          onChange={(e) =>
                            setSecDraft({
                              ...secDraft,
                              sectionName: e.target.value,
                            })
                          }
                          placeholder="e.g. BSCS-4A"
                          className="w-full rounded-xl border border-[#0F1117]/12 bg-[#F7F8FA]/60 px-3 py-2 text-sm focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold">
                          Department
                        </label>
                        <select
                          value={secDraft.departmentCode}
                          onChange={(e) =>
                            setSecDraft({
                              ...secDraft,
                              departmentCode: e.target.value,
                            })
                          }
                          className="w-full rounded-xl border border-[#0F1117]/12 bg-[#F7F8FA]/60 px-3 py-2 text-sm focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
                        >
                          {state.departments.map((d) => (
                            <option key={d.id} value={d.departmentCode}>
                              {d.departmentCode}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <label className="mb-1 block text-xs font-semibold">
                          Year Level
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={5}
                          value={secDraft.yearLevel}
                          onChange={(e) =>
                            setSecDraft({
                              ...secDraft,
                              yearLevel: Number(e.target.value),
                            })
                          }
                          className="w-full rounded-xl border border-[#0F1117]/12 bg-[#F7F8FA]/60 px-3 py-2 text-sm focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold">
                          Semester
                        </label>
                        <select
                          value={secDraft.semester}
                          onChange={(e) =>
                            setSecDraft({
                              ...secDraft,
                              semester: e.target.value as Section['semester'],
                            })
                          }
                          className="w-full rounded-xl border border-[#0F1117]/12 bg-[#F7F8FA]/60 px-3 py-2 text-sm focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
                        >
                          <option value="1st">1st</option>
                          <option value="2nd">2nd</option>
                          <option value="Summer">Summer</option>
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold">
                          Max Students
                        </label>
                        <input
                          type="number"
                          min={10}
                          value={secDraft.maxStudents}
                          onChange={(e) =>
                            setSecDraft({
                              ...secDraft,
                              maxStudents: Number(e.target.value),
                            })
                          }
                          className="w-full rounded-xl border border-[#0F1117]/12 bg-[#F7F8FA]/60 px-3 py-2 text-sm focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold">
                        School Year
                      </label>
                      <input
                        type="text"
                        value={secDraft.schoolYear}
                        onChange={(e) =>
                          setSecDraft({
                            ...secDraft,
                            schoolYear: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-[#0F1117]/12 bg-[#F7F8FA]/60 px-3 py-2 text-sm focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </>
                )}

                {activeModule === 'departments' && (
                  <>
                    <div>
                      <label className="mb-1 block text-xs font-semibold">
                        Department / Program Code
                      </label>
                      <input
                        required
                        type="text"
                        value={deptDraft.departmentCode}
                        onChange={(e) =>
                          setDeptDraft({
                            ...deptDraft,
                            departmentCode: e.target.value,
                          })
                        }
                        placeholder="e.g. BSCompSci"
                        className="w-full rounded-xl border border-[#0F1117]/12 bg-[#F7F8FA]/60 px-3 py-2 text-sm focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold">
                        Full Program Name
                      </label>
                      <input
                        required
                        type="text"
                        value={deptDraft.departmentName}
                        onChange={(e) =>
                          setDeptDraft({
                            ...deptDraft,
                            departmentName: e.target.value,
                          })
                        }
                        placeholder="e.g. Bachelor of Science in Computer Science"
                        className="w-full rounded-xl border border-[#0F1117]/12 bg-[#F7F8FA]/60 px-3 py-2 text-sm focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </>
                )}

                <div className="flex items-center justify-end gap-2 border-t border-[#0F1117]/8 pt-4">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="rounded-xl border border-[#0F1117]/12 bg-white px-4 py-2 text-xs font-bold text-[#5B6270] hover:text-[#0F1117]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="solar-cta rounded-xl px-5 py-2 text-xs font-bold"
                  >
                    Save Record
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
