export type UserRole = 'admin' | 'employee';

export type RpgClass = 'paladin' | 'warrior' | 'mage' | 'hunter' | 'shaman';

export type PortraitKey =
  | 'crono'
  | 'paladin'
  | 'ranger'
  | 'shaman'
  | 'archmage'
  | 'guardian'
  | 'rogue'
  | 'marshal'
  | 'tactician'
  | 'dragon';

export type QuestIconKey =
  | 'masamune'
  | 'scroll'
  | 'epoch_clock'
  | 'fire_orb'
  | 'ice_crystal'
  | 'treasure_chest'
  | 'aegis_shield'
  | 'heal_potion'
  | 'slime_boss'
  | 'dragon_crest'
  | 'star_medal'
  | 'airship_wing';

export type AvatarKey = PortraitKey | QuestIconKey;

export interface UserAccount {
  id: string;
  username: string;
  password: string;
  displayName: string;
  role: UserRole;
  jobClass: string;
  department: string;
  avatar: AvatarKey;
  rpgClass: RpgClass;
  xp: number;
  diamonds: number;
  streak: number;
  bestStreak: number;
  lastCompletedDate?: string;
  tasksCompleted: number;
  createdAt: string;
}

export interface DailyTask {
  id: string;
  title: string;
  description: string;
  category: string;
  type: 'daily' | 'urgent';
  icon: QuestIconKey | '';
  rewardXp: number;
  rewardDiamonds: number;
  assignedToId: string; // 'all' or specific user id
  isRecurring: boolean;
  status: 'open' | 'completed';
  completedById?: string;
  completedByName?: string;
  completedAt?: string;
  proofUri?: string;
  proofNotes?: string;
  helpRequestedBy?: string;
  helpStatus: 'none' | 'requested' | 'dispatched';
  helpNotes?: string;
  createdById: string;
  createdAt: string;
}

export interface SlashBattlePayload {
  heroName: string;
  heroClass: RpgClass;
  heroAvatar: AvatarKey;
  heroLevel: number;
  taskTitle: string;
  taskIcon: QuestIconKey;
  rewardXp: number;
  rewardDiamonds: number;
  streakCount: number;
  damage: number;
}

export interface AppSettings {
  guildName: string;
  wordpressApiUrl: string;
  hapticsEnabled: boolean;
}

export type MainTab = 'home' | 'daily' | 'character' | 'leaderboard' | 'admin';

export function computeLevelFromXp(xp: number): {
  level: number;
  xpInLevel: number;
  xpNeeded: number;
  percent: number;
  title: string;
} {
  let level = 1;
  let remaining = Math.max(0, Math.floor(xp));
  let needed = 200;
  while (remaining >= needed && level < 60) {
    remaining -= needed;
    level += 1;
    needed = 200 + (level - 1) * 50;
  }
  const percent = Math.min(100, Math.round((remaining / needed) * 100));
  let title = 'Guild Squire';
  if (level >= 30) title = 'Mythic Paragon';
  else if (level >= 20) title = 'High Warlord';
  else if (level >= 12) title = 'Vanguard Knight';
  else if (level >= 6) title = 'Chrono Champion';
  else if (level >= 3) title = 'Adventurer';
  return { level, xpInLevel: remaining, xpNeeded: needed, percent, title };
}
