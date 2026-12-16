import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarClock,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  KeyRound,
  Lock,
  ShieldCheck,
  User,
  UserCheck,
} from 'lucide-react';
import { useSchedula } from '../../store/schedulaStore';
import SchedulaLogo from '../brand/SchedulaLogo';
import type { Role } from '../../types/schedula';

export interface AuthPageProps {
  initialTab?: 'login' | 'register';
  initialRole?: Role;
  onBackToShowcase: () => void;
  onSuccessLogin: (role: Role) => void;
}

const ROLE_OPTIONS: Array<{
  role: Role;
  label: string;
  subtitle: string;
  icon: React.ReactNode;
}> = [
  {
    role: 'admin',
    label: 'Admin',
    subtitle: 'Registrar & Scheduler',
    icon: <ShieldCheck className="h-4 w-4" />,
  },
  {
    role: 'faculty',
    label: 'Faculty',
    subtitle: 'Instructor Portal',
    icon: <BookOpen className="h-4 w-4" />,
  },
  {
    role: 'student',
    label: 'Student',
    subtitle: 'Class Timetable',
    icon: <GraduationCap className="h-4 w-4" />,
  },
];

interface DemoCredential {
  role: Role;
  label: string;
  name: string;
  scope: string;
  username: string;
  password: string;
}

const DEMO_CREDENTIALS: DemoCredential[] = [
  {
    role: 'admin',
    label: 'Admin',
    name: 'Dr. Arthur Santos',
    scope: 'Master schedules, conflict resolution & directory CRUD',
    username: 'admin01',
    password: 'admin123',
  },
  {
    role: 'faculty',
    label: 'Faculty',
    name: 'Dr. Elena Reyes',
    scope: 'Teaching timetable, unit load & schedule requests',
    username: 'faculty01',
    password: 'faculty123',
  },
  {
    role: 'student',
    label: 'Student',
    name: 'Mia Santos · BSCS-3A',
    scope: 'Read-only weekly schedule & enrolled subjects',
    username: 'student01',
    password: 'student123',
  },
];

const INPUT_CLASS =
  'w-full rounded-xl border border-[#0F1117]/12 bg-[#F8F9FB] px-3.5 py-2.5 text-sm text-[#0F1117] placeholder:text-[#8E95A3] transition-colors focus:border-[#FF6B1A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#FF6B1A]/18';

export const AuthPage: React.FC<AuthPageProps> = ({
  initialTab = 'login',
  initialRole,
  onBackToShowcase,
  onSuccessLogin,
}) => {
  const { state, login, register, getDepartmentName } = useSchedula();

  const [tab, setTab] = useState<'login' | 'register'>(initialTab);

  // Sign In state
  const [loginRole, setLoginRole] = useState<Role>(initialRole ?? 'admin');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Registration 3-step state
  const [regStep, setRegStep] = useState<1 | 2 | 3>(1);
  const [regRole, setRegRole] = useState<Role>('student');
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [department, setDepartment] = useState(
    state.departments[0]?.departmentCode ?? 'BSCompSci'
  );
  const [sectionId, setSectionId] = useState<number | null>(
    state.sections.find(
      (s) =>
        s.departmentCode ===
        (state.departments[0]?.departmentCode ?? 'BSCompSci')
    )?.id ?? null
  );
  const [regError, setRegError] = useState<string | null>(null);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (initialRole) {
      setLoginRole(initialRole);
    }
  }, [initialRole]);

  const filteredSections = useMemo(
    () =>
      state.sections.filter(
        (s) => s.isActive && s.departmentCode === department
      ),
    [state.sections, department]
  );

  useEffect(() => {
    if (regRole !== 'student') {
      setSectionId(null);
      return;
    }
    const stillValid = filteredSections.some((s) => s.id === sectionId);
    if (!stillValid) {
      setSectionId(filteredSections[0]?.id ?? null);
    }
  }, [regRole, filteredSections, sectionId]);

  const handleSignInSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    if (!username.trim() || !password) {
      setLoginError('Please enter your username/email and password.');
      return;
    }
    const result = login(username, password, loginRole);
    if (!result.ok || !result.user) {
      setLoginError(result.error ?? 'Unable to sign in.');
      return;
    }
    onSuccessLogin(result.user.role);
  };

  const handleAutofillDemo = (demo: DemoCredential) => {
    setTab('login');
    setLoginRole(demo.role);
    setUsername(demo.username);
    setPassword(demo.password);
    setLoginError(null);
  };

  const handleNextStep = () => {
    setRegError(null);
    if (regStep === 1) {
      if (!regUsername.trim() || !regEmail.trim() || !regPassword) {
        setRegError('Username, email, and password are required.');
        return;
      }
      if (!regEmail.includes('@')) {
        setRegError('Please enter a valid email address.');
        return;
      }
      if (regPassword.length < 6) {
        setRegError('Password must be at least 6 characters.');
        return;
      }
      if (regPassword !== regConfirmPassword) {
        setRegError('Passwords do not match.');
        return;
      }
      setRegStep(2);
      return;
    }

    if (regStep === 2) {
      if (!firstName.trim() || !lastName.trim()) {
        setRegError('First name and last name are required.');
        return;
      }
      if (!department) {
        setRegError('Please select a department.');
        return;
      }
      if (regRole === 'student' && !sectionId) {
        setRegError('Please select a section for your student account.');
        return;
      }
      setRegStep(3);
    }
  };

  const handleCreateAccount = () => {
    setRegError(null);
    const result = register({
      username: regUsername,
      email: regEmail,
      password: regPassword,
      role: regRole,
      firstName,
      lastName,
      contactNumber,
      department,
      sectionId: regRole === 'student' ? sectionId : null,
      facultyId: null,
    });
    if (!result.ok || !result.user) {
      setRegError(result.error ?? 'Could not create account.');
      return;
    }
    onSuccessLogin(result.user.role);
  };

  const selectedSectionName =
    state.sections.find((s) => s.id === sectionId)?.sectionName ?? 'N/A';

  return (
    <div className="relative flex min-h-dvh flex-col bg-white text-[#0F1117]">
      {/* Subtle solar horizon rim glow at top edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#FF6B1A]/75 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_65%_55%_at_50%_0%,rgba(255,107,26,0.075),transparent)]"
      />

      {/* Header */}
      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5">
        <button
          type="button"
          onClick={onBackToShowcase}
          className="inline-flex items-center gap-2 rounded-xl border border-[#0F1117]/10 bg-white px-3.5 py-2 text-xs font-semibold text-[#0F1117] transition-colors hover:border-[#FF6B1A]/40 hover:bg-[#FFF7F2]"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-[#FF6B1A]" />
          Back to Showcase
        </button>

        <SchedulaLogo
          variant="stacked"
          size="md"
          subtitle="Academic Portal"
        />

        <div className="hidden w-[144px] text-right sm:block">
          <span className="text-[11px] font-semibold text-[#5B6270]">
            AY 2026–2027 · 1st Sem
          </span>
        </div>
      </header>

      {/* Main Split Content */}
      <main className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 items-center px-4 pb-12 pt-3 sm:px-6">
        <div className="grid w-full grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
          {/* Left: Auth Card */}
          <div className="lg:col-span-7">
            <div className="h-full rounded-3xl border border-[#0F1117]/10 bg-white p-6 shadow-[0_24px_60px_-28px_rgba(15,17,23,0.12)] sm:p-8">
              {/* Animated Tab Switcher */}
              <div className="mb-6 grid grid-cols-2 rounded-2xl border border-[#0F1117]/8 bg-[#F8F9FB] p-1">
                {(
                  [
                    { id: 'login', label: 'Sign In' },
                    { id: 'register', label: 'Create Account' },
                  ] as const
                ).map((item) => {
                  const active = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setTab(item.id);
                        setLoginError(null);
                        setRegError(null);
                      }}
                      className={`relative rounded-xl py-2.5 text-xs font-bold transition-colors ${
                        active
                          ? 'text-[#0F1117]'
                          : 'text-[#5B6270] hover:text-[#0F1117]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="auth-tab-bg"
                          transition={{
                            type: 'spring',
                            stiffness: 420,
                            damping: 34,
                          }}
                          className="absolute inset-0 rounded-xl bg-white shadow-sm ring-1 ring-[#0F1117]/8"
                        />
                      )}
                      <span className="relative z-10">{item.label}</span>
                    </button>
                  );
                })}
              </div>

              {tab === 'login' ? (
                <motion.form
                  key="login-form"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                  onSubmit={handleSignInSubmit}
                  className="space-y-5"
                >
                    <div>
                      <h1 className="text-xl font-extrabold tracking-tight text-[#0F1117]">
                        Sign in to SCHEDULA
                      </h1>
                      <p className="mt-1 text-xs text-[#5B6270]">
                        Select your assigned role and authenticate with your
                        academic credentials.
                      </p>
                    </div>

                    {/* Role Selector */}
                    <div>
                      <label className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-[#8E95A3]">
                        Portal Role
                      </label>
                      <div className="grid grid-cols-3 gap-2.5">
                        {ROLE_OPTIONS.map((opt) => {
                          const active = loginRole === opt.role;
                          return (
                            <button
                              key={opt.role}
                              type="button"
                              onClick={() => setLoginRole(opt.role)}
                              className={`flex flex-col items-start rounded-2xl border p-3 text-left transition-all ${
                                active
                                  ? 'border-[#FF6B1A] bg-[#FFF7F2] ring-2 ring-[#FF6B1A]/15'
                                  : 'border-[#0F1117]/10 bg-white hover:border-[#0F1117]/25 hover:bg-[#F8F9FB]'
                              }`}
                            >
                              <div
                                className={`flex h-7 w-7 items-center justify-center rounded-lg transition-colors ${
                                  active
                                    ? 'bg-[#FF6B1A] text-white'
                                    : 'bg-[#F8F9FB] text-[#5B6270]'
                                }`}
                              >
                                {opt.icon}
                              </div>
                              <span className="mt-2 text-xs font-bold text-[#0F1117]">
                                {opt.label}
                              </span>
                              <span className="text-[10px] text-[#5B6270]">
                                {opt.subtitle}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Username */}
                    <div>
                      <label
                        htmlFor="login-username"
                        className="mb-1.5 block text-xs font-semibold text-[#0F1117]"
                      >
                        Username or Email
                      </label>
                      <div className="relative">
                        <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8E95A3]" />
                        <input
                          id="login-username"
                          type="text"
                          value={username}
                          onChange={(e) => setUsername(e.target.value)}
                          placeholder="e.g. admin01, faculty01, or student01"
                          className={`${INPUT_CLASS} pl-10 pr-4`}
                        />
                      </div>
                    </div>

                    {/* Password */}
                    <div>
                      <label
                        htmlFor="login-password"
                        className="mb-1.5 block text-xs font-semibold text-[#0F1117]"
                      >
                        Password
                      </label>
                      <div className="relative">
                        <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8E95A3]" />
                        <input
                          id="login-password"
                          type={showPassword ? 'text' : 'password'}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Enter your password"
                          className={`${INPUT_CLASS} pl-10 pr-10`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((p) => !p)}
                          aria-label={
                            showPassword ? 'Hide password' : 'Show password'
                          }
                          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#8E95A3] transition-colors hover:text-[#0F1117]"
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    {loginError && (
                      <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                        {loginError}
                      </div>
                    )}

                    <button
                      type="submit"
                      className="solar-cta flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold"
                    >
                      Sign In
                      <ArrowRight className="h-4 w-4" />
                    </button>

                    {/* Quiet Credential Autofill Chips */}
                    <div className="border-t border-[#0F1117]/8 pt-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#8E95A3]">
                          <KeyRound className="h-3 w-3 text-[#FF6B1A]" />
                          Autofill demo credentials:
                        </span>
                        <div className="flex flex-wrap items-center gap-1.5">
                          {DEMO_CREDENTIALS.map((demo) => {
                            const selected =
                              username === demo.username &&
                              loginRole === demo.role;
                            return (
                              <button
                                key={demo.username}
                                type="button"
                                onClick={() => handleAutofillDemo(demo)}
                                className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-all ${
                                  selected
                                    ? 'border-[#FF6B1A]/50 bg-[#FFF7F2] text-[#D95204]'
                                    : 'border-[#0F1117]/10 bg-[#F8F9FB] text-[#5B6270] hover:border-[#FF6B1A]/35 hover:bg-white hover:text-[#0F1117]'
                                }`}
                              >
                                {demo.username}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </motion.form>
                ) : (
                  <motion.div
                    key="register-flow"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                    className="space-y-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h1 className="text-xl font-extrabold tracking-tight text-[#0F1117]">
                          Create SCHEDULA Account
                        </h1>
                        <p className="mt-0.5 text-xs text-[#5B6270]">
                          Step {regStep} of 3 ·{' '}
                          {regStep === 1
                            ? 'Account Credentials & Role'
                            : regStep === 2
                              ? 'Personal & Program Info'
                              : 'Review & Confirm'}
                        </p>
                      </div>

                      {/* 3-Step Indicator */}
                      <div className="flex items-center gap-1.5">
                        {([1, 2, 3] as const).map((step) => {
                          const done = regStep > step;
                          const active = regStep === step;
                          return (
                            <div
                              key={step}
                              className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                                done
                                  ? 'bg-emerald-500 text-white'
                                  : active
                                    ? 'bg-[#FF6B1A] text-white'
                                    : 'bg-[#F1F3F6] text-[#8E95A3]'
                              }`}
                            >
                              {done ? <Check className="h-3.5 w-3.5" /> : step}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                      {regStep === 1 && (
                        <motion.div
                          key="step-1"
                          initial={{ opacity: 0, x: 8 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.16 }}
                          className="space-y-4"
                        >
                          <div>
                            <label className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-[#8E95A3]">
                              Account Role
                            </label>
                            <div className="grid grid-cols-3 gap-2">
                              {ROLE_OPTIONS.map((opt) => (
                                <button
                                  key={opt.role}
                                  type="button"
                                  onClick={() => setRegRole(opt.role)}
                                  className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-bold transition-all ${
                                    regRole === opt.role
                                      ? 'border-[#FF6B1A] bg-[#FFF7F2] text-[#FF6B1A]'
                                      : 'border-[#0F1117]/10 bg-white text-[#5B6270] hover:text-[#0F1117]'
                                  }`}
                                >
                                  {opt.icon}
                                  {opt.label}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                            <div>
                              <label className="mb-1 block text-xs font-semibold text-[#0F1117]">
                                Username
                              </label>
                              <input
                                type="text"
                                value={regUsername}
                                onChange={(e) => setRegUsername(e.target.value)}
                                placeholder="e.g. juan.delacruz"
                                className={INPUT_CLASS}
                              />
                            </div>
                            <div>
                              <label className="mb-1 block text-xs font-semibold text-[#0F1117]">
                                Academic Email
                              </label>
                              <input
                                type="email"
                                value={regEmail}
                                onChange={(e) => setRegEmail(e.target.value)}
                                placeholder="name@schedula.edu"
                                className={INPUT_CLASS}
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                            <div>
                              <label className="mb-1 block text-xs font-semibold text-[#0F1117]">
                                Password
                              </label>
                              <div className="relative">
                                <input
                                  type={showRegPassword ? 'text' : 'password'}
                                  value={regPassword}
                                  onChange={(e) =>
                                    setRegPassword(e.target.value)
                                  }
                                  placeholder="Min. 6 characters"
                                  className={`${INPUT_CLASS} pr-9`}
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    setShowRegPassword((prev) => !prev)
                                  }
                                  aria-label={
                                    showRegPassword
                                      ? 'Hide password'
                                      : 'Show password'
                                  }
                                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8E95A3] hover:text-[#0F1117]"
                                >
                                  {showRegPassword ? (
                                    <EyeOff className="h-4 w-4" />
                                  ) : (
                                    <Eye className="h-4 w-4" />
                                  )}
                                </button>
                              </div>
                            </div>
                            <div>
                              <label className="mb-1 block text-xs font-semibold text-[#0F1117]">
                                Confirm Password
                              </label>
                              <input
                                type={showRegPassword ? 'text' : 'password'}
                                value={regConfirmPassword}
                                onChange={(e) =>
                                  setRegConfirmPassword(e.target.value)
                                }
                                placeholder="Re-enter password"
                                className={INPUT_CLASS}
                              />
                            </div>
                          </div>
                        </motion.div>
                      )}

                      {regStep === 2 && (
                        <motion.div
                          key="step-2"
                          initial={{ opacity: 0, x: 8 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.16 }}
                          className="space-y-4"
                        >
                          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                            <div>
                              <label className="mb-1 block text-xs font-semibold text-[#0F1117]">
                                First Name
                              </label>
                              <input
                                type="text"
                                value={firstName}
                                onChange={(e) => setFirstName(e.target.value)}
                                placeholder="First name"
                                className={INPUT_CLASS}
                              />
                            </div>
                            <div>
                              <label className="mb-1 block text-xs font-semibold text-[#0F1117]">
                                Last Name
                              </label>
                              <input
                                type="text"
                                value={lastName}
                                onChange={(e) => setLastName(e.target.value)}
                                placeholder="Last name"
                                className={INPUT_CLASS}
                              />
                            </div>
                          </div>

                          <div>
                            <label className="mb-1 block text-xs font-semibold text-[#0F1117]">
                              Contact No.
                            </label>
                            <input
                              type="text"
                              value={contactNumber}
                              onChange={(e) => setContactNumber(e.target.value)}
                              placeholder="+63 917 555 0199"
                              className={INPUT_CLASS}
                            />
                          </div>

                          <div>
                            <label className="mb-1 block text-xs font-semibold text-[#0F1117]">
                              Department / Program
                            </label>
                            <select
                              value={department}
                              onChange={(e) => setDepartment(e.target.value)}
                              className={INPUT_CLASS}
                            >
                              {state.departments
                                .filter((d) => d.isActive)
                                .map((dept) => (
                                  <option
                                    key={dept.id}
                                    value={dept.departmentCode}
                                  >
                                    {dept.departmentCode} —{' '}
                                    {dept.departmentName}
                                  </option>
                                ))}
                            </select>
                          </div>

                          {regRole === 'student' && (
                            <div>
                              <label className="mb-1 block text-xs font-semibold text-[#0F1117]">
                                Assigned Section ({department})
                              </label>
                              <select
                                value={sectionId ?? ''}
                                onChange={(e) =>
                                  setSectionId(
                                    e.target.value
                                      ? Number(e.target.value)
                                      : null
                                  )
                                }
                                className={INPUT_CLASS}
                              >
                                {filteredSections.length === 0 ? (
                                  <option value="">
                                    No active sections for {department}
                                  </option>
                                ) : (
                                  filteredSections.map((sec) => (
                                    <option key={sec.id} value={sec.id}>
                                      {sec.sectionName} (Year {sec.yearLevel} ·{' '}
                                      {sec.semester} Sem)
                                    </option>
                                  ))
                                )}
                              </select>
                            </div>
                          )}
                        </motion.div>
                      )}

                      {regStep === 3 && (
                        <motion.div
                          key="step-3"
                          initial={{ opacity: 0, x: 8 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.16 }}
                          className="space-y-3"
                        >
                          <div className="rounded-2xl border border-[#FFD4B8] bg-[#FFF7F2] p-4">
                            <div className="flex items-center gap-2 text-xs font-bold text-[#FF6B1A]">
                              <CheckCircle2 className="h-4 w-4" />
                              Ready to create your SCHEDULA account
                            </div>
                            <dl className="mt-3 grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-2">
                              <div>
                                <dt className="text-[#8E95A3]">Full Name</dt>
                                <dd className="font-semibold text-[#0F1117]">
                                  {firstName} {lastName}
                                </dd>
                              </div>
                              <div>
                                <dt className="text-[#8E95A3]">Portal Role</dt>
                                <dd className="font-semibold capitalize text-[#0F1117]">
                                  {regRole}
                                </dd>
                              </div>
                              <div>
                                <dt className="text-[#8E95A3]">Username</dt>
                                <dd className="font-semibold text-[#0F1117]">
                                  @{regUsername}
                                </dd>
                              </div>
                              <div>
                                <dt className="text-[#8E95A3]">Email</dt>
                                <dd className="font-semibold text-[#0F1117]">
                                  {regEmail}
                                </dd>
                              </div>
                              <div>
                                <dt className="text-[#8E95A3]">Contact No.</dt>
                                <dd className="font-semibold text-[#0F1117]">
                                  {contactNumber || 'Not specified'}
                                </dd>
                              </div>
                              <div>
                                <dt className="text-[#8E95A3]">Department</dt>
                                <dd className="font-semibold text-[#0F1117]">
                                  {department} · {getDepartmentName(department)}
                                </dd>
                              </div>
                              {regRole === 'student' && (
                                <div className="sm:col-span-2">
                                  <dt className="text-[#8E95A3]">Section</dt>
                                  <dd className="font-semibold text-[#FF6B1A]">
                                    {selectedSectionName}
                                  </dd>
                                </div>
                              )}
                            </dl>
                          </div>
                        </motion.div>
                      )}

                    {regError && (
                      <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                        {regError}
                      </div>
                    )}

                    <div className="flex items-center justify-between gap-3 pt-1">
                      {regStep > 1 ? (
                        <button
                          type="button"
                          onClick={() => {
                            setRegError(null);
                            setRegStep((prev) => (prev === 3 ? 2 : 1));
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[#0F1117]/12 bg-white px-4 py-2.5 text-xs font-bold text-[#0F1117] hover:bg-[#F8F9FB]"
                        >
                          <ArrowLeft className="h-3.5 w-3.5" />
                          Previous
                        </button>
                      ) : (
                        <div />
                      )}

                      {regStep < 3 ? (
                        <button
                          type="button"
                          onClick={handleNextStep}
                          className="solar-cta inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-bold"
                        >
                          Continue
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleCreateAccount}
                          className="solar-cta inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-bold"
                        >
                          <UserCheck className="h-4 w-4" />
                          Create Account
                        </button>
                      )}
                    </div>
                  </motion.div>
                )}
            </div>
          </div>

          {/* Right: Editorial Split Context & Demo Credentials Reference */}
          <div className="flex flex-col justify-between gap-5 rounded-3xl border border-[#0F1117]/8 bg-[#F8F9FB] p-6 sm:p-8 lg:col-span-5">
            <div>
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#FF6B1A]">
                <CalendarClock className="h-3.5 w-3.5" />
                Unified Academic Workspace
              </div>
              <h2 className="mt-3 text-xl font-extrabold tracking-tight text-[#0F1117]">
                Role-scoped scheduling, zero room overlaps.
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[#5B6270]">
                Every session runs through live room, faculty, and section
                conflict checks before syncing across registrar, instructor, and
                student views.
              </p>
            </div>

            <div className="space-y-2.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#8E95A3]">
                Demo Credentials Reference
              </p>
              <p className="text-[11px] text-[#5B6270]">
                Select any account below to autofill the Sign In form, then
                click <strong className="text-[#0F1117]">Sign In</strong>.
              </p>

              <div className="space-y-2 pt-1">
                {DEMO_CREDENTIALS.map((demo) => {
                  const isFilled =
                    tab === 'login' &&
                    username === demo.username &&
                    loginRole === demo.role;
                  return (
                    <button
                      key={demo.role}
                      type="button"
                      onClick={() => handleAutofillDemo(demo)}
                      className={`group flex w-full items-start justify-between gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                        isFilled
                          ? 'border-[#FF6B1A]/50 bg-[#FFF7F2] shadow-sm'
                          : 'border-[#0F1117]/8 bg-white hover:border-[#FF6B1A]/35'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-[#0F1117]">
                            {demo.label}
                          </span>
                          <span className="text-[11px] text-[#8E95A3]">·</span>
                          <span className="truncate text-[11px] font-medium text-[#5B6270]">
                            {demo.name}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-[#5B6270]">
                          {demo.scope}
                        </p>
                        <div className="mt-2 flex items-center gap-2 text-[11px]">
                          <code className="rounded bg-[#F8F9FB] px-1.5 py-0.5 font-semibold text-[#0F1117] ring-1 ring-[#0F1117]/8">
                            {demo.username}
                          </code>
                          <span className="text-[#8E95A3]">/</span>
                          <code className="rounded bg-[#F8F9FB] px-1.5 py-0.5 font-semibold text-[#D95204] ring-1 ring-[#0F1117]/8">
                            {demo.password}
                          </code>
                        </div>
                      </div>

                      <span
                        className={`mt-0.5 shrink-0 rounded-lg px-2 py-1 text-[10px] font-bold transition-colors ${
                          isFilled
                            ? 'bg-[#FF6B1A] text-white'
                            : 'bg-[#F8F9FB] text-[#5B6270] group-hover:bg-[#FFF3EB] group-hover:text-[#FF6B1A]'
                        }`}
                      >
                        {isFilled ? 'Filled' : 'Autofill'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-[#0F1117]/8 pt-4 text-[11px] text-[#8E95A3]">
              Active session stays locked to your signed-in role until you sign
              out.
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
