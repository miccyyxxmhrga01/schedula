import React, { useCallback, useEffect, useState } from 'react';
import { MotionConfig, motion } from 'framer-motion';
import { AppShell } from './components/app/AppShell';
import { ToastContainer } from './components/app/ToastContainer';
import { AuthPage } from './components/auth/AuthPage';
import ShowcaseDeck from './components/showcase/ShowcaseDeck';
import { SchedulaProvider, useSchedula } from './store/schedulaStore';
import type {
  ActiveAppModule,
  AppRoute,
  Role,
  ShowcasePageId,
} from './types/schedula';

function defaultModuleForRole(role: Role): ActiveAppModule {
  return role === 'admin' ? 'dashboard' : 'overview';
}

const ADMIN_MODULES = new Set<ActiveAppModule>([
  'dashboard',
  'schedules',
  'conflicts',
  'requests',
  'faculty',
  'classrooms',
  'subjects',
  'sections',
  'departments',
  'users',
]);

const FACULTY_MODULES = new Set<ActiveAppModule>([
  'overview',
  'timetable',
  'requests',
  'profile',
]);

const STUDENT_MODULES = new Set<ActiveAppModule>([
  'overview',
  'schedule',
  'subjects',
  'profile',
]);

function isModuleValidForRole(role: Role, mod?: ActiveAppModule): mod is ActiveAppModule {
  if (!mod) return false;
  if (role === 'admin') return ADMIN_MODULES.has(mod);
  if (role === 'faculty') return FACULTY_MODULES.has(mod);
  return STUDENT_MODULES.has(mod);
}

function parseHash(): {
  route: AppRoute;
  showcasePage: ShowcasePageId;
  authTab: 'login' | 'register';
  appModule: ActiveAppModule;
} {
  const raw = window.location.hash.replace(/^#/, '').trim();
  if (!raw || raw.startsWith('showcase')) {
    const num = Number(raw.split('/')[1] ?? '1');
    const clamped = Number.isFinite(num)
      ? Math.min(6, Math.max(0, Math.round(num) - 1))
      : 0;
    return {
      route: 'showcase',
      showcasePage: clamped as ShowcasePageId,
      authTab: 'login',
      appModule: 'dashboard',
    };
  }
  if (raw.startsWith('auth')) {
    const tab = raw.split('/')[1] === 'register' ? 'register' : 'login';
    return {
      route: 'auth',
      showcasePage: 0,
      authTab: tab,
      appModule: 'dashboard',
    };
  }
  if (raw.startsWith('app')) {
    const mod = (raw.split('/')[1] || 'dashboard') as ActiveAppModule;
    return {
      route: 'app',
      showcasePage: 0,
      authTab: 'login',
      appModule: mod,
    };
  }
  return {
    route: 'showcase',
    showcasePage: 0,
    authTab: 'login',
    appModule: 'dashboard',
  };
}

const SchedulaRouter: React.FC = () => {
  const { currentUser } = useSchedula();

  const [route, setRoute] = useState<AppRoute>(() => parseHash().route);
  const [showcasePage, setShowcasePage] = useState<ShowcasePageId>(
    () => parseHash().showcasePage
  );
  const [authTab, setAuthTab] = useState<'login' | 'register'>(
    () => parseHash().authTab
  );
  const [authRoleHint, setAuthRoleHint] = useState<Role>('admin');
  const [appModule, setAppModule] = useState<ActiveAppModule>(
    () => parseHash().appModule
  );

  // If user directly opens #app without an active session, gracefully show auth
  useEffect(() => {
    if (route === 'app' && !currentUser) {
      setRoute('auth');
    }
  }, [route, currentUser]);

  // Sync URL hash with current view
  useEffect(() => {
    let targetHash = `#showcase/${showcasePage + 1}`;
    if (route === 'auth') {
      targetHash = authTab === 'register' ? '#auth/register' : '#auth';
    } else if (route === 'app') {
      targetHash = `#app/${appModule}`;
    }
    if (window.location.hash !== targetHash) {
      window.history.replaceState(null, '', targetHash);
    }
  }, [route, showcasePage, authTab, appModule]);

  // Support browser Back/Forward hash navigation
  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHash();
      if (parsed.route === 'app' && !currentUser) {
        setRoute('auth');
        return;
      }
      setRoute(parsed.route);
      setShowcasePage(parsed.showcasePage);
      setAuthTab(parsed.authTab);
      setAppModule(parsed.appModule);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [currentUser]);

  const handleNavigateAuth = useCallback(
    (initialTab: 'login' | 'register' = 'login', roleHint?: Role) => {
      setAuthTab(initialTab);
      if (roleHint) {
        setAuthRoleHint(roleHint);
      }
      setRoute('auth');
    },
    []
  );

  // Respect authenticated session strictly: never switch users silently
  const handleOpenWorkspace = useCallback(
    (preferredRole?: Role, module?: ActiveAppModule) => {
      if (!currentUser) {
        setAuthRoleHint(preferredRole ?? 'admin');
        setAuthTab('login');
        setRoute('auth');
        return;
      }
      const nextModule = isModuleValidForRole(currentUser.role, module)
        ? module
        : defaultModuleForRole(currentUser.role);
      setAppModule(nextModule);
      setRoute('app');
    },
    [currentUser]
  );

  const handleSuccessLogin = useCallback((role: Role) => {
    setAppModule(defaultModuleForRole(role));
    setRoute('app');
  }, []);

  const handleBackToShowcase = useCallback(() => {
    setRoute('showcase');
  }, []);

  const handleLoggedOut = useCallback(() => {
    setAuthTab('login');
    setRoute('auth');
  }, []);

  return (
    <div className="min-h-dvh w-full bg-white text-[#0F1117]">
      {route === 'showcase' && (
        <motion.div
          key="view-showcase"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
          className="w-full"
        >
          <ShowcaseDeck
            activePage={showcasePage}
            onChangePage={setShowcasePage}
            onNavigateAuth={handleNavigateAuth}
            onOpenWorkspace={handleOpenWorkspace}
          />
        </motion.div>
      )}

      {route === 'auth' && (
        <motion.div
          key="view-auth"
          initial={{ opacity: 0, scale: 0.99 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
          className="w-full"
        >
          <AuthPage
            initialTab={authTab}
            initialRole={authRoleHint}
            onBackToShowcase={handleBackToShowcase}
            onSuccessLogin={handleSuccessLogin}
          />
        </motion.div>
      )}

      {route === 'app' && currentUser && (
        <motion.div
          key="view-app"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
          className="w-full"
        >
          <AppShell
            activeModule={appModule}
            onChangeModule={setAppModule}
            onBackToShowcase={handleBackToShowcase}
            onLoggedOut={handleLoggedOut}
          />
        </motion.div>
      )}

      <ToastContainer />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <MotionConfig reducedMotion="user">
      <SchedulaProvider>
        <SchedulaRouter />
      </SchedulaProvider>
    </MotionConfig>
  );
};

export default App;
