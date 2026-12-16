import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { KeyRound, RotateCcw, Save, User, X } from 'lucide-react';
import { useSchedula } from '../../store/schedulaStore';

export interface AccountSettingsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AccountSettingsDrawer: React.FC<AccountSettingsDrawerProps> = ({
  isOpen,
  onClose,
}) => {
  const {
    state,
    currentUser,
    updateProfile,
    changePassword,
    resetDemoData,
  } = useSchedula();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [department, setDepartment] = useState('');
  const [sectionId, setSectionId] = useState<number | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (!currentUser || !isOpen) return;
    setFirstName(currentUser.firstName);
    setLastName(currentUser.lastName);
    setEmail(currentUser.email);
    setContactNumber(currentUser.contactNumber);
    setDepartment(currentUser.department);
    setSectionId(currentUser.sectionId);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setPasswordError(null);
    setConfirmReset(false);
  }, [currentUser, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const filteredSections = useMemo(
    () =>
      state.sections.filter(
        (s) => s.isActive && s.departmentCode === department
      ),
    [state.sections, department]
  );

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    updateProfile(currentUser.id, {
      firstName: firstName.trim() || currentUser.firstName,
      lastName: lastName.trim() || currentUser.lastName,
      email: email.trim() || currentUser.email,
      contactNumber: contactNumber.trim(),
      department,
      sectionId: currentUser.role === 'student' ? sectionId : currentUser.sectionId,
    });
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    setPasswordError(null);
    if (!currentPassword || !newPassword) {
      setPasswordError('Enter both your current and new password.');
      return;
    }
    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }
    const res = changePassword(currentUser.id, currentPassword, newPassword);
    if (!res.ok) {
      setPasswordError(res.error ?? 'Failed to update password.');
      return;
    }
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  return (
    <AnimatePresence>
      {isOpen && currentUser && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#0F1117]/25 backdrop-blur-[2px]"
          />

          {/* Slide-in Drawer */}
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Account Settings"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.34, ease: [0.32, 0.72, 0, 1] }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#0F1117]/10 bg-white shadow-[-20px_0_50px_-15px_rgba(15,17,23,0.16)]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#0F1117]/8 px-6 py-4">
              <div>
                <h2 className="text-base font-extrabold text-[#0F1117]">
                  Account Settings
                </h2>
                <p className="text-xs text-[#5B6270]">
                  Manage your profile details and password.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close drawer"
                className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#0F1117]/10 text-[#5B6270] transition-colors hover:bg-[#F7F8FA] hover:text-[#0F1117]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="thin-scroll flex-1 space-y-6 overflow-y-auto px-6 py-5">
              {/* User Summary */}
              <div className="flex items-center gap-3.5 rounded-2xl border border-[#FFD4B8] bg-[#FFF7F2] p-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FF6B1A] text-sm font-extrabold text-white">
                  {currentUser.firstName[0]}
                  {currentUser.lastName[0]}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-[#0F1117]">
                    {currentUser.firstName} {currentUser.lastName}
                  </p>
                  <p className="truncate text-xs text-[#5B6270]">
                    @{currentUser.username} ·{' '}
                    <span className="font-semibold capitalize text-[#FF6B1A]">
                      {currentUser.role}
                    </span>
                  </p>
                </div>
              </div>

              {/* Profile Form */}
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#8E95A3]">
                  <User className="h-3.5 w-3.5 text-[#FF6B1A]" />
                  Profile Details
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#0F1117]">
                      First Name
                    </label>
                    <input
                      type="text"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className="w-full rounded-xl border border-[#0F1117]/12 bg-[#F7F8FA]/60 px-3 py-2 text-sm focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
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
                      className="w-full rounded-xl border border-[#0F1117]/12 bg-[#F7F8FA]/60 px-3 py-2 text-sm focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0F1117]">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-[#0F1117]/12 bg-[#F7F8FA]/60 px-3 py-2 text-sm focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0F1117]">
                    Contact Number
                  </label>
                  <input
                    type="text"
                    value={contactNumber}
                    onChange={(e) => setContactNumber(e.target.value)}
                    className="w-full rounded-xl border border-[#0F1117]/12 bg-[#F7F8FA]/60 px-3 py-2 text-sm focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0F1117]">
                    Department
                  </label>
                  <select
                    value={department}
                    onChange={(e) => {
                      const nextDept = e.target.value;
                      setDepartment(nextDept);
                      const firstSec = state.sections.find(
                        (s) => s.isActive && s.departmentCode === nextDept
                      );
                      setSectionId(firstSec?.id ?? null);
                    }}
                    className="w-full rounded-xl border border-[#0F1117]/12 bg-[#F7F8FA]/60 px-3 py-2 text-sm focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
                  >
                    {state.departments.map((d) => (
                      <option key={d.id} value={d.departmentCode}>
                        {d.departmentCode} — {d.departmentName}
                      </option>
                    ))}
                  </select>
                </div>

                {currentUser.role === 'student' && (
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#0F1117]">
                      Section
                    </label>
                    <select
                      value={sectionId ?? ''}
                      onChange={(e) =>
                        setSectionId(
                          e.target.value ? Number(e.target.value) : null
                        )
                      }
                      className="w-full rounded-xl border border-[#0F1117]/12 bg-[#F7F8FA]/60 px-3 py-2 text-sm focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
                    >
                      {filteredSections.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.sectionName}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <button
                  type="submit"
                  className="solar-cta inline-flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold"
                >
                  <Save className="h-3.5 w-3.5" />
                  Save Profile Changes
                </button>
              </form>

              <hr className="border-[#0F1117]/8" />

              {/* Change Password Form */}
              <form onSubmit={handleChangePassword} className="space-y-3.5">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#8E95A3]">
                  <KeyRound className="h-3.5 w-3.5 text-[#FF6B1A]" />
                  Security &amp; Password
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0F1117]">
                    Current Password
                  </label>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                    className="w-full rounded-xl border border-[#0F1117]/12 bg-[#F7F8FA]/60 px-3 py-2 text-sm focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#0F1117]">
                      New Password
                    </label>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Min 6 chars"
                      className="w-full rounded-xl border border-[#0F1117]/12 bg-[#F7F8FA]/60 px-3 py-2 text-sm focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#0F1117]">
                      Confirm New
                    </label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repeat password"
                      className="w-full rounded-xl border border-[#0F1117]/12 bg-[#F7F8FA]/60 px-3 py-2 text-sm focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                {passwordError && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                    {passwordError}
                  </div>
                )}

                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#0F1117]/12 bg-white py-2.5 text-xs font-bold text-[#0F1117] transition-colors hover:border-[#FF6B1A]/40 hover:bg-[#FFF7F2]"
                >
                  Update Password
                </button>
              </form>

              <hr className="border-[#0F1117]/8" />

              {/* Demo Reset */}
              <div className="rounded-2xl border border-[#0F1117]/8 bg-[#F7F8FA] p-4">
                <p className="text-xs font-bold text-[#0F1117]">
                  Restore Demo Workspace
                </p>
                <p className="mt-1 text-[11px] text-[#5B6270]">
                  Reset all schedules, conflicts, requests, and directory records
                  to initial seed defaults.
                </p>
                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-[#0F1117]/12 bg-white px-3 py-1.5 text-xs font-semibold text-[#5B6270] hover:text-[#0F1117]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset Demo Data
                  </button>
                ) : (
                  <div className="mt-3 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        resetDemoData();
                        setConfirmReset(false);
                        onClose();
                      }}
                      className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-700"
                    >
                      Confirm Reset
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="rounded-lg border border-[#0F1117]/12 bg-white px-3 py-1.5 text-xs font-semibold text-[#5B6270]"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};
