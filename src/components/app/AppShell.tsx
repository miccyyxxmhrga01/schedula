import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  Building2,
  Calendar,
  FileText,
  GraduationCap,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  School,
  UserCheck,
  UserCircle,
  Users,
  X,
} from 'lucide-react';
import { useSchedula } from '../../store/schedulaStore';
import SchedulaLogo from '../brand/SchedulaLogo';
import type {
  ActiveAppModule,
  AdminModule,
  FacultyModule,
  Role,
  StudentModule,
} from '../../types/schedula';
import { AccountSettingsDrawer } from './AccountSettingsDrawer';
import { AdminCrudViews, type CrudModule } from './AdminCrudViews';
import { AdminDashboard } from './AdminDashboard';
import { FacultyPortal } from './FacultyPortal';
import { NotificationsDropdown } from './NotificationsDropdown';
import { StudentPortal } from './StudentPortal';

export interface AppShellProps {
  activeModule: ActiveAppModule;
  onChangeModule: (m: ActiveAppModule) => void;
  onBackToShowcase: () => void;
  onLoggedOut: () => void;
}

interface NavItem {
  id: ActiveAppModule;
  label: string;
  icon: React.ReactNode;
  badge?: number;
  badgeTone?: 'rose' | 'solar';
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

const MODULE_TITLES: Record<string, string> = {
  dashboard: 'Executive Overview',
  schedules: 'Master Class Schedules',
  conflicts: 'Conflict Resolution Center',
  requests: 'Schedule Change Requests',
  faculty: 'Faculty Directory',
  classrooms: 'Classrooms & Labs',
  subjects: 'Subject Catalog',
  sections: 'Academic Sections',
  departments: 'Departments & Programs',
  users: 'User Accounts',
  overview: 'Academic Overview',
  timetable: 'Teaching Timetable',
  schedule: 'Weekly Class Schedule',
  profile: 'Academic Profile',
};

const ROLE_SUBTITLES: Record<Role, string> = {
  admin: 'Admin Portal',
  faculty: 'Faculty Portal',
  student: 'Student Portal',
};

const ADMIN_DASHBOARD_MODULES = new Set<string>([
  'dashboard',
  'schedules',
  'conflicts',
  'requests',
]);

const ADMIN_CRUD_MODULES = new Set<string>([
  'faculty',
  'classrooms',
  'subjects',
  'sections',
  'departments',
  'users',
]);

const FACULTY_MODULES = new Set<string>([
  'overview',
  'timetable',
  'requests',
  'profile',
]);

const STUDENT_MODULES = new Set<string>([
  'overview',
  'schedule',
  'subjects',
  'profile',
]);

export const AppShell: React.FC<AppShellProps> = ({
  activeModule,
  onChangeModule,
  onBackToShowcase,
  onLoggedOut,
}) => {
  const { state, currentUser, logout } = useSchedula();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const unresolvedConflictsCount = useMemo(
    () => state.conflicts.filter((c) => c.resolvedStatus === 'unresolved').length,
    [state.conflicts]
  );

  const pendingRequestsCount = useMemo(
    () => state.requests.filter((r) => r.status === 'pending').length,
    [state.requests]
  );

  const role: Role = currentUser?.role ?? 'admin';

  const navGroups = useMemo<NavGroup[]>(() => {
    if (role === 'admin') {
      return [
        {
          label: 'Workspace',
          items: [
            {
              id: 'dashboard',
              label: 'Dashboard',
              icon: <LayoutDashboard className="h-4 w-4" />,
            },
          ],
        },
        {
          label: 'Scheduling',
          items: [
            {
              id: 'schedules',
              label: 'Schedules',
              icon: <Calendar className="h-4 w-4" />,
            },
            {
              id: 'conflicts',
              label: 'Conflicts',
              icon: <AlertTriangle className="h-4 w-4" />,
              badge: unresolvedConflictsCount,
              badgeTone: 'rose',
            },
            {
              id: 'requests',
              label: 'Requests',
              icon: <FileText className="h-4 w-4" />,
              badge: pendingRequestsCount,
              badgeTone: 'solar',
            },
          ],
        },
        {
          label: 'Directory',
          items: [
            {
              id: 'faculty',
              label: 'Faculty',
              icon: <Users className="h-4 w-4" />,
            },
            {
              id: 'classrooms',
              label: 'Classrooms',
              icon: <Building2 className="h-4 w-4" />,
            },
            {
              id: 'subjects',
              label: 'Subjects',
              icon: <BookOpen className="h-4 w-4" />,
            },
            {
              id: 'sections',
              label: 'Sections',
              icon: <Layers className="h-4 w-4" />,
            },
            {
              id: 'departments',
              label: 'Departments',
              icon: <School className="h-4 w-4" />,
            },
            {
              id: 'users',
              label: 'Users',
              icon: <UserCheck className="h-4 w-4" />,
            },
          ],
        },
      ];
    }

    if (role === 'faculty') {
      return [
        {
          label: 'Teaching',
          items: [
            {
              id: 'overview',
              label: 'Overview',
              icon: <LayoutDashboard className="h-4 w-4" />,
            },
            {
              id: 'timetable',
              label: 'Timetable',
              icon: <Calendar className="h-4 w-4" />,
            },
            {
              id: 'requests',
              label: 'Requests',
              icon: <FileText className="h-4 w-4" />,
            },
            {
              id: 'profile',
              label: 'Profile',
              icon: <UserCircle className="h-4 w-4" />,
            },
          ],
        },
      ];
    }

    return [
      {
        label: 'Academics',
        items: [
          {
            id: 'overview',
            label: 'Overview',
            icon: <LayoutDashboard className="h-4 w-4" />,
          },
          {
            id: 'schedule',
            label: 'Schedule',
            icon: <Calendar className="h-4 w-4" />,
          },
          {
            id: 'subjects',
            label: 'Subjects',
            icon: <GraduationCap className="h-4 w-4" />,
          },
          {
            id: 'profile',
            label: 'Profile',
            icon: <UserCircle className="h-4 w-4" />,
          },
        ],
      },
    ];
  }, [role, unresolvedConflictsCount, pendingRequestsCount]);

  // Normalize activeModule so a role always resolves to a valid module
  const resolvedModule: ActiveAppModule = useMemo(() => {
    if (role === 'admin') {
      return ADMIN_DASHBOARD_MODULES.has(activeModule) ||
        ADMIN_CRUD_MODULES.has(activeModule)
        ? activeModule
        : 'dashboard';
    }
    if (role === 'faculty') {
      return FACULTY_MODULES.has(activeModule) ? activeModule : 'overview';
    }
    return STUDENT_MODULES.has(activeModule) ? activeModule : 'overview';
  }, [role, activeModule]);

  const handleSignOut = () => {
    logout();
    onLoggedOut();
  };

  const pageTitle = MODULE_TITLES[resolvedModule] ?? 'Workspace';

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white">
      {/* Centered SCHEDULA° Logo with clean subtitle */}
      <div className="border-b border-[#0F1117]/8 px-5 py-5">
        <SchedulaLogo
          variant="stacked"
          size="md"
          subtitle={ROLE_SUBTITLES[role]}
        />
      </div>

      {/* Navigation Groups */}
      <nav
        aria-label="Portal Navigation"
        className="thin-scroll flex-1 space-y-5 overflow-y-auto px-3 py-4"
      >
        {navGroups.map((group) => (
          <div key={group.label}>
            <p className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-[0.14em] text-[#8E95A3]">
              {group.label}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const isActive = resolvedModule === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onChangeModule(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`group relative flex w-full items-center justify-between rounded-lg py-2 pl-3.5 pr-3 text-left text-[13px] font-semibold transition-colors ${
                      isActive
                        ? 'bg-[#FFF7F2] text-[#0F1117]'
                        : 'text-[#5B6270] hover:bg-[#F8F9FB] hover:text-[#0F1117]'
                    }`}
                  >
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-1.5 left-0 w-[3px] rounded-r-full bg-[#FF6B1A]"
                      />
                    )}

                    <span className="flex items-center gap-2.5">
                      <span
                        className={
                          isActive
                            ? 'text-[#FF6B1A]'
                            : 'text-[#8E95A3] transition-colors group-hover:text-[#0F1117]'
                        }
                      >
                        {item.icon}
                      </span>
                      <span>{item.label}</span>
                    </span>

                    {item.badge !== undefined && item.badge > 0 && (
                      <span
                        className={`tabular-nums rounded-full px-1.5 py-0.5 text-[10px] font-bold text-white ${
                          item.badgeTone === 'rose'
                            ? 'bg-rose-500'
                            : 'bg-[#FF6B1A]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Sidebar Footer */}
      <div className="border-t border-[#0F1117]/8 p-3">
        <button
          type="button"
          onClick={handleSignOut}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#0F1117]/10 bg-[#F8F9FB] px-3 py-2.5 text-xs font-bold text-[#5B6270] transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-dvh overflow-hidden bg-white text-[#0F1117]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-60 shrink-0 border-r border-[#0F1117]/8 bg-white lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-[#0F1117]/25 backdrop-blur-[2px]"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.28, ease: [0.32, 0.72, 0, 1] }}
              className="relative z-10 w-60 border-r border-[#0F1117]/10 bg-white shadow-xl"
            >
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation"
                className="absolute right-3 top-3 rounded-lg p-1.5 text-[#8E95A3] hover:bg-[#F8F9FB] hover:text-[#0F1117]"
              >
                <X className="h-4 w-4" />
              </button>
              {sidebarContent}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col bg-white">
        {/* Clean Top Bar */}
        <header className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-[#0F1117]/8 bg-white px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#0F1117]/10 text-[#0F1117] hover:bg-[#F8F9FB] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-base font-extrabold tracking-tight text-[#0F1117] sm:text-lg">
                {pageTitle}
              </h1>
              <p className="hidden text-[11px] font-medium text-[#8E95A3] sm:block">
                AY 2026–2027 · 1st Semester
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Notification Bell */}
            <NotificationsDropdown onNavigateModule={onChangeModule} />

            {/* User Avatar Button -> Account Settings Drawer */}
            {currentUser && (
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label="Open account settings"
                className="flex items-center gap-2 rounded-xl border border-[#0F1117]/10 bg-white py-1 pl-1.5 pr-2.5 transition-colors hover:border-[#FF6B1A]/40 hover:bg-[#FFF7F2]"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FF6B1A] text-[11px] font-extrabold text-white">
                  {currentUser.firstName[0]}
                  {currentUser.lastName[0]}
                </span>
                <span className="hidden text-left sm:block">
                  <span className="block max-w-[120px] truncate text-xs font-bold leading-tight text-[#0F1117]">
                    {currentUser.firstName} {currentUser.lastName}
                  </span>
                  <span className="block text-[10px] capitalize leading-tight text-[#5B6270]">
                    {currentUser.role}
                  </span>
                </span>
              </button>
            )}

            {/* Back to Showcase */}
            <button
              type="button"
              onClick={onBackToShowcase}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#0F1117]/10 bg-white px-3 py-2 text-xs font-bold text-[#0F1117] transition-colors hover:border-[#FF6B1A]/40 hover:bg-[#FFF7F2]"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[#FF6B1A]" />
              <span className="hidden sm:inline">Showcase</span>
            </button>
          </div>
        </header>

        {/* Viewport-Locked Scrollable Main Workspace */}
        <main className="thin-scroll flex-1 overflow-y-auto bg-[#F8F9FB] p-4 sm:p-6">
          <div className="mx-auto max-w-7xl">
            <motion.div
              key={`${role}-${resolvedModule}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
            >
              {role === 'admin' &&
                (ADMIN_DASHBOARD_MODULES.has(resolvedModule) ? (
                  <AdminDashboard
                    activeModule={
                      resolvedModule as Extract<
                        AdminModule,
                        'dashboard' | 'schedules' | 'conflicts' | 'requests'
                      >
                    }
                    onNavigateModule={(m) => onChangeModule(m)}
                  />
                ) : (
                  <AdminCrudViews activeModule={resolvedModule as CrudModule} />
                ))}

              {role === 'faculty' && (
                <FacultyPortal activeModule={resolvedModule as FacultyModule} />
              )}

              {role === 'student' && (
                <StudentPortal activeModule={resolvedModule as StudentModule} />
              )}
            </motion.div>
          </div>
        </main>
      </div>

      {/* Slide-in Account Settings Drawer */}
      <AccountSettingsDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />
    </div>
  );
};
