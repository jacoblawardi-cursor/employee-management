import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  AppSettings,
  AvatarKey,
  DailyTask,
  QuestIconKey,
  RpgClass,
  SlashBattlePayload,
  UserAccount,
  computeLevelFromXp,
} from '../types';

const STORAGE_KEY = 'sgd_guild_ios_state_v1';

interface PersistedState {
  users: UserAccount[];
  tasks: DailyTask[];
  currentUserId: string | null;
  settings: AppSettings;
}

function getTodayStr(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

function makeSeedState(): PersistedState {
  const now = new Date().toISOString();
  const users: UserAccount[] = [
    {
      id: 'usr_admin_1',
      username: 'admin',
      password: 'password',
      displayName: 'Grand Marshal Boss',
      role: 'admin',
      jobClass: 'Director',
      department: 'High Command',
      avatar: 'marshal',
      rpgClass: 'paladin',
      xp: 1850,
      diamonds: 5500,
      streak: 4,
      bestStreak: 7,
      tasksCompleted: 14,
      createdAt: now,
    },
    {
      id: 'usr_emp_1',
      username: 'employee',
      password: 'password',
      displayName: 'Arthas the Champion',
      role: 'employee',
      jobClass: 'Staff',
      department: 'Operations',
      avatar: 'crono',
      rpgClass: 'warrior',
      xp: 1240,
      diamonds: 1650,
      streak: 3,
      bestStreak: 5,
      tasksCompleted: 9,
      createdAt: now,
    },
    {
      id: 'usr_emp_2',
      username: 'jaina',
      password: 'password',
      displayName: 'Jaina Frostweaver',
      role: 'employee',
      jobClass: 'Senior Staff',
      department: 'Engineering',
      avatar: 'archmage',
      rpgClass: 'mage',
      xp: 2150,
      diamonds: 2400,
      streak: 5,
      bestStreak: 8,
      tasksCompleted: 16,
      createdAt: now,
    },
  ];

  const tasks: DailyTask[] = [
    {
      id: 'tsk_1',
      title: 'Morning System & Shop Health Check',
      description:
        'Verify daily operational readiness, inspect inventory logs, and submit quick photo proof upon completion.',
      category: 'Operations',
      type: 'daily',
      icon: 'masamune',
      rewardXp: 200,
      rewardDiamonds: 100,
      assignedToId: 'usr_emp_1',
      isRecurring: true,
      status: 'open',
      helpStatus: 'none',
      createdById: 'usr_admin_1',
      createdAt: now,
    },
    {
      id: 'tsk_2',
      title: 'Sync Daily Standup & Priority Board',
      description:
        'Update today’s team milestones, clear blockers, and confirm handoff notes with your squad lead.',
      category: 'Project Management',
      type: 'daily',
      icon: 'scroll',
      rewardXp: 200,
      rewardDiamonds: 100,
      assignedToId: 'all',
      isRecurring: true,
      status: 'open',
      helpStatus: 'none',
      createdById: 'usr_admin_1',
      createdAt: now,
    },
    {
      id: 'tsk_3',
      title: 'Urgent Client Dispatch & Quality Audit',
      description:
        'Resolve high-priority client request before end of shift and attach verification screenshot.',
      category: 'Emergency Dispatch',
      type: 'urgent',
      icon: 'fire_orb',
      rewardXp: 500,
      rewardDiamonds: 500,
      assignedToId: 'all',
      isRecurring: false,
      status: 'open',
      helpStatus: 'none',
      createdById: 'usr_admin_1',
      createdAt: now,
    },
  ];

  return {
    users,
    tasks,
    currentUserId: null,
    settings: {
      guildName: 'SGD Guild',
      wordpressApiUrl: '',
      hapticsEnabled: true,
    },
  };
}

interface RegisterAdminInput {
  guildName: string;
  displayName: string;
  username: string;
  password: string;
  avatar: AvatarKey;
  rpgClass: RpgClass;
}

interface AddEmployeeInput {
  displayName: string;
  username: string;
  password: string;
  jobClass: string;
  department: string;
  avatar: AvatarKey;
  rpgClass: RpgClass;
}

interface AddTaskInput {
  title: string;
  description: string;
  category: string;
  type: 'daily' | 'urgent';
  icon: QuestIconKey | '';
  rewardXp: number;
  rewardDiamonds: number;
  assignedToId: string;
  isRecurring: boolean;
}

interface AppContextValue {
  ready: boolean;
  users: UserAccount[];
  tasks: DailyTask[];
  currentUser: UserAccount | null;
  settings: AppSettings;
  activeSlashBattle: SlashBattlePayload | null;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  dismissSlashBattle: () => void;
  previewSlashBattle: (task?: DailyTask) => void;
  login: (username: string, password: string) => { ok: boolean; error?: string };
  logout: () => void;
  registerAdmin: (input: RegisterAdminInput) => { ok: boolean; error?: string };
  addEmployee: (input: AddEmployeeInput) => { ok: boolean; error?: string; user?: UserAccount };
  deleteEmployee: (userId: string) => void;
  addDailyTask: (input: AddTaskInput) => { ok: boolean; error?: string };
  updateTaskIcon: (taskId: string, icon: QuestIconKey | '') => void;
  deleteTask: (taskId: string) => void;
  completeTask: (taskId: string, proof?: { proofUri?: string; proofNotes?: string }) => void;
  reopenDailyTasks: () => void;
  requestHelp: (taskId: string, note?: string) => void;
  dispatchHelp: (taskId: string, note: string) => void;
  updateCurrentProfile: (patch: { avatar?: AvatarKey; rpgClass?: RpgClass }) => void;
  updateSettings: (patch: Partial<AppSettings>) => void;
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<PersistedState>(() => makeSeedState());
  const [activeSlashBattle, setActiveSlashBattle] = useState<SlashBattlePayload | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as PersistedState;
          if (parsed && Array.isArray(parsed.users) && Array.isArray(parsed.tasks)) {
            setState(parsed);
          }
        }
      } catch {
        // Fallback to seed state
      } finally {
        setReady(true);
      }
    })();
  }, []);

  const persist = (updater: (prev: PersistedState) => PersistedState) => {
    setState((prev) => {
      const next = updater(prev);
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((cur) => (cur === msg ? null : cur));
    }, 3200);
  };

  const currentUser =
    state.users.find((u) => u.id === state.currentUserId) || null;

  const login = (username: string, password: string) => {
    const cleanUser = username.trim().toLowerCase();
    const found = state.users.find(
      (u) => u.username.toLowerCase() === cleanUser && u.password === password
    );
    if (!found) {
      return { ok: false, error: 'Invalid username or password.' };
    }
    persist((prev) => ({ ...prev, currentUserId: found.id }));
    showToast(`Welcome back, ${found.displayName}!`);
    return { ok: true };
  };

  const logout = () => {
    persist((prev) => ({ ...prev, currentUserId: null }));
    setActiveSlashBattle(null);
  };

  const registerAdmin = (input: RegisterAdminInput) => {
    const username = input.username.trim().toLowerCase();
    const displayName = input.displayName.trim();
    const guildName = input.guildName.trim() || 'SGD Guild';

    if (!displayName || !username || !input.password.trim()) {
      return { ok: false, error: 'Please fill in Boss Name, Username, and Password.' };
    }
    if (state.users.some((u) => u.username.toLowerCase() === username)) {
      return { ok: false, error: `Username "@${username}" is already taken.` };
    }

    const newAdmin: UserAccount = {
      id: `usr_admin_${Date.now()}`,
      username,
      password: input.password,
      displayName,
      role: 'admin',
      jobClass: 'Director / Boss',
      department: 'High Command',
      avatar: input.avatar,
      rpgClass: input.rpgClass,
      xp: 200,
      diamonds: 1000,
      streak: 1,
      bestStreak: 1,
      tasksCompleted: 0,
      createdAt: new Date().toISOString(),
    };

    persist((prev) => ({
      ...prev,
      users: [newAdmin, ...prev.users],
      currentUserId: newAdmin.id,
      settings: { ...prev.settings, guildName },
    }));
    showToast(`👑 Boss account "${displayName}" registered!`);
    return { ok: true };
  };

  const addEmployee = (input: AddEmployeeInput) => {
    const username = input.username.trim().toLowerCase();
    const displayName = input.displayName.trim();
    if (!displayName || !username || !input.password.trim()) {
      return { ok: false, error: 'Employee Name, Username, and Password are required.' };
    }
    if (state.users.some((u) => u.username.toLowerCase() === username)) {
      return { ok: false, error: `Username "@${username}" already exists.` };
    }

    const newEmp: UserAccount = {
      id: `usr_emp_${Date.now()}`,
      username,
      password: input.password,
      displayName,
      role: 'employee',
      jobClass: input.jobClass.trim() || 'Staff',
      department: input.department.trim() || 'Operations',
      avatar: input.avatar,
      rpgClass: input.rpgClass,
      xp: 0,
      diamonds: 100,
      streak: 0,
      bestStreak: 0,
      tasksCompleted: 0,
      createdAt: new Date().toISOString(),
    };

    persist((prev) => ({
      ...prev,
      users: [...prev.users, newEmp],
    }));
    showToast(`🛡️ Employee "${displayName}" (@${username}) registered!`);
    return { ok: true, user: newEmp };
  };

  const deleteEmployee = (userId: string) => {
    persist((prev) => ({
      ...prev,
      users: prev.users.filter((u) => u.id !== userId || u.role === 'admin'),
    }));
    showToast('Employee removed from guild roster.');
  };

  const addDailyTask = (input: AddTaskInput) => {
    if (!input.title.trim()) {
      return { ok: false, error: 'Task title is required.' };
    }
    const task: DailyTask = {
      id: `tsk_${Date.now()}`,
      title: input.title.trim(),
      description: input.description.trim() || 'Complete this quest and attach photo proof.',
      category: input.category.trim() || 'Daily Duty',
      type: input.type,
      icon: input.icon,
      rewardXp: Math.max(10, Number(input.rewardXp) || 200),
      rewardDiamonds: Math.max(0, Number(input.rewardDiamonds) || (input.type === 'urgent' ? 500 : 100)),
      assignedToId: input.assignedToId || 'all',
      isRecurring: input.isRecurring,
      status: 'open',
      helpStatus: 'none',
      createdById: currentUser?.id || 'usr_admin_1',
      createdAt: new Date().toISOString(),
    };

    persist((prev) => ({
      ...prev,
      tasks: [task, ...prev.tasks],
    }));
    showToast(`📜 Daily Task "${task.title}" dispatched!`);
    return { ok: true };
  };

  const updateTaskIcon = (taskId: string, icon: QuestIconKey | '') => {
    persist((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, icon } : t)),
    }));
    showToast('🎨 16-bit Quest Icon updated!');
  };

  const deleteTask = (taskId: string) => {
    persist((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== taskId),
    }));
    showToast('Task removed from quest board.');
  };

  const completeTask = (
    taskId: string,
    proof?: { proofUri?: string; proofNotes?: string }
  ) => {
    if (!currentUser) return;
    const task = state.tasks.find((t) => t.id === taskId);
    if (!task || task.status === 'completed') return;

    const today = getTodayStr();
    const newStreak =
      currentUser.lastCompletedDate === today
        ? Math.max(1, currentUser.streak)
        : currentUser.streak + 1;
    const streakBonus = newStreak >= 2 ? Math.min(100, (newStreak - 1) * 20) : 0;
    const totalXp = task.rewardXp + streakBonus;
    const totalDiamonds = task.rewardDiamonds;

    const updatedXp = currentUser.xp + totalXp;
    const lvlInfo = computeLevelFromXp(updatedXp);

    persist((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              status: 'completed',
              completedById: currentUser.id,
              completedByName: currentUser.displayName,
              completedAt: new Date().toISOString(),
              proofUri: proof?.proofUri,
              proofNotes: proof?.proofNotes,
              helpStatus: t.helpStatus === 'requested' ? 'dispatched' : t.helpStatus,
            }
          : t
      ),
      users: prev.users.map((u) =>
        u.id === currentUser.id
          ? {
              ...u,
              xp: u.xp + totalXp,
              diamonds: u.diamonds + totalDiamonds,
              streak: newStreak,
              bestStreak: Math.max(u.bestStreak, newStreak),
              lastCompletedDate: today,
              tasksCompleted: u.tasksCompleted + 1,
            }
          : u
      ),
    }));

    const resolvedIcon: QuestIconKey =
      task.icon || (task.type === 'urgent' ? 'fire_orb' : 'scroll');

    // Launch the 16-Bit Chrono Trigger Hero-Slashing-Quest Battle Animation!
    setActiveSlashBattle({
      heroName: currentUser.displayName,
      heroClass: currentUser.rpgClass,
      heroAvatar: currentUser.avatar,
      heroLevel: lvlInfo.level,
      taskTitle: task.title,
      taskIcon: resolvedIcon,
      rewardXp: totalXp,
      rewardDiamonds: totalDiamonds,
      streakCount: newStreak,
      damage: task.type === 'urgent' ? 9999 : 2400 + totalXp * 4,
    });
  };

  const reopenDailyTasks = () => {
    persist((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.isRecurring ? { ...t, status: 'open', helpStatus: 'none' } : t
      ),
    }));
    showToast('🔄 Recurring Daily Tasks reset for today!');
  };

  const requestHelp = (taskId: string, note?: string) => {
    if (!currentUser) return;
    persist((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              helpStatus: 'requested',
              helpRequestedBy: currentUser.displayName,
              helpNotes: note || 'Need reinforcement on this quest!',
            }
          : t
      ),
    }));
    showToast('🆘 SOS Help beacon sent to Admin!');
  };

  const dispatchHelp = (taskId: string, note: string) => {
    persist((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              helpStatus: 'dispatched',
              helpNotes: note || 'Reinforcements dispatched!',
            }
          : t
      ),
    }));
    showToast('🛡️ Reinforcements dispatched!');
  };

  const updateCurrentProfile = (patch: { avatar?: AvatarKey; rpgClass?: RpgClass }) => {
    if (!currentUser) return;
    persist((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === currentUser.id ? { ...u, ...patch } : u)),
    }));
    showToast('✨ Hero profile updated!');
  };

  const updateSettings = (patch: Partial<AppSettings>) => {
    persist((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
    showToast('⚙️ Settings saved.');
  };

  const resetDemoData = () => {
    const fresh = makeSeedState();
    setState(fresh);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(fresh)).catch(() => {});
    setActiveSlashBattle(null);
    showToast('Demo guild data reset.');
  };

  const previewSlashBattle = (task?: DailyTask) => {
    if (!currentUser) return;
    const lvlInfo = computeLevelFromXp(currentUser.xp);
    const resolvedIcon: QuestIconKey =
      (task?.icon as QuestIconKey) || (task?.type === 'urgent' ? 'fire_orb' : 'masamune');
    setActiveSlashBattle({
      heroName: currentUser.displayName,
      heroClass: currentUser.rpgClass,
      heroAvatar: currentUser.avatar,
      heroLevel: lvlInfo.level,
      taskTitle: task?.title || 'Morning Guild Quest',
      taskIcon: resolvedIcon,
      rewardXp: task?.rewardXp || 200,
      rewardDiamonds: task?.rewardDiamonds || 100,
      streakCount: Math.max(1, currentUser.streak),
      damage: 9999,
    });
  };

  return (
    <AppContext.Provider
      value={{
        ready,
        users: state.users,
        tasks: state.tasks,
        currentUser,
        settings: state.settings,
        activeSlashBattle,
        toastMessage,
        showToast,
        dismissSlashBattle: () => setActiveSlashBattle(null),
        previewSlashBattle,
        login,
        logout,
        registerAdmin,
        addEmployee,
        deleteEmployee,
        addDailyTask,
        updateTaskIcon,
        deleteTask,
        completeTask,
        reopenDailyTasks,
        requestHelp,
        dispatchHelp,
        updateCurrentProfile,
        updateSettings,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
