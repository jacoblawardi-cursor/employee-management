import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { PixelPortrait, PixelQuestIcon } from '../components/PixelArt';
import { useApp } from '../context/AppContext';
import { COLORS, FONT_PIXEL, FONT_TITLE } from '../theme';
import { MainTab, QuestIconKey, computeLevelFromXp } from '../types';

interface Props {
  onNavigate: (tab: MainTab) => void;
  onOpenAddEmployee: () => void;
  onOpenAddDailyTask: () => void;
}

export const HomeScreen: React.FC<Props> = ({
  onNavigate,
  onOpenAddEmployee,
  onOpenAddDailyTask,
}) => {
  const { currentUser, users, tasks, settings, previewSlashBattle } = useApp();
  if (!currentUser) return null;

  const isAdmin = currentUser.role === 'admin';
  const lvl = computeLevelFromXp(currentUser.xp);
  const employeeCount = users.filter((u) => u.role === 'employee').length;

  const myTasks = tasks.filter(
    (t) =>
      t.status === 'open' &&
      (isAdmin || t.assignedToId === 'all' || t.assignedToId === currentUser.id)
  );
  const completedToday = tasks.filter((t) => t.status === 'completed').length;
  const sosCount = tasks.filter((t) => t.helpStatus === 'requested').length;

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      {/* TOP HERO UNIT FRAME (SNES Chrono Trigger + WoW HUD) */}
      <View style={styles.heroCard}>
        <View style={styles.heroTopRow}>
          <TouchableOpacity onPress={() => onNavigate('character')} activeOpacity={0.8}>
            <View style={styles.portraitWrap}>
              <PixelPortrait iconKey={currentUser.avatar} size={60} />
              <View style={styles.levelBadge}>
                <Text style={styles.levelBadgeText}>{lvl.level}</Text>
              </View>
            </View>
          </TouchableOpacity>

          <View style={{ flex: 1 }}>
            <View style={styles.nameRow}>
              <Text style={styles.heroName} numberOfLines={1}>
                {currentUser.displayName}
              </Text>
              <View style={[styles.rolePill, isAdmin && styles.rolePillAdmin]}>
                <Text style={[styles.rolePillText, isAdmin && styles.rolePillTextAdmin]}>
                  {isAdmin ? '👑 ADMIN / BOSS' : `🎖️ ${currentUser.jobClass.toUpperCase()}`}
                </Text>
              </View>
            </View>
            <Text style={styles.heroSub}>
              {lvl.title} • {currentUser.department} • {settings.guildName}
            </Text>

            {/* 16-Bit XP Progress Bar */}
            <View style={styles.xpBarTrack}>
              <View style={[styles.xpBarFill, { width: `${lvl.percent}%` }]} />
            </View>
            <Text style={styles.xpCaption}>
              LVL {lvl.level} • {lvl.xpInLevel}/{lvl.xpNeeded} XP ({lvl.percent}%)
            </Text>
          </View>
        </View>

        <View style={styles.statStrip}>
          <View style={styles.statBox}>
            <Text style={styles.statValCyan}>💎 {currentUser.diamonds.toLocaleString()}</Text>
            <Text style={styles.statLbl}>DIAMONDS</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValOrange}>🔥 {currentUser.streak}d</Text>
            <Text style={styles.statLbl}>STREAK</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValGold}>⚔️ {currentUser.tasksCompleted}</Text>
            <Text style={styles.statLbl}>CLEARED</Text>
          </View>
        </View>
      </View>

      {/* ADMIN / BOSS PRIMARY ACTION BUTTONS: ADD EMPLOYEE & DAILY TASK */}
      {isAdmin && (
        <View style={styles.adminPanel}>
          <Text style={styles.adminPanelKicker}>👑 BOSS COMMAND ACTIONS</Text>
          <Text style={styles.adminPanelSub}>
            Register employee logins and dispatch today’s 16-bit Daily Tasks.
          </Text>
          <View style={styles.adminBtnRow}>
            <TouchableOpacity
              style={[styles.adminActionBtn, styles.adminAddEmpBtn]}
              onPress={onOpenAddEmployee}
              activeOpacity={0.85}
            >
              <Text style={styles.adminActionEmoji}>🛡️</Text>
              <Text style={styles.adminActionTitle}>Add Employee</Text>
              <Text style={styles.adminActionDesc}>Register employee login</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.adminActionBtn, styles.adminDailyTaskBtn]}
              onPress={onOpenAddDailyTask}
              activeOpacity={0.85}
            >
              <Text style={styles.adminActionEmoji}>📜</Text>
              <Text style={styles.adminActionTitle}>Daily Task</Text>
              <Text style={styles.adminActionDesc}>Give task of the day</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.adminQuickMeta}>
            <Text style={styles.adminMetaChip}>👥 {employeeCount} Employees</Text>
            <Text style={styles.adminMetaChip}>📜 {myTasks.length} Open Tasks</Text>
            {sosCount > 0 && (
              <Text style={[styles.adminMetaChip, { color: '#ff7675' }]}>🚨 {sosCount} SOS</Text>
            )}
          </View>
        </View>
      )}

      {/* ACTIVE DAILY TASKS OF THE DAY */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>
          {isAdmin ? '📜 Today’s Dispatched Tasks' : '🎯 My Tasks of the Day'}
        </Text>
        <TouchableOpacity onPress={() => onNavigate('daily')}>
          <Text style={styles.sectionLink}>View All ➔</Text>
        </TouchableOpacity>
      </View>

      {myTasks.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyEmoji}>🏆</Text>
          <Text style={styles.emptyTitle}>All Daily Tasks Vanquished!</Text>
          <Text style={styles.emptySub}>
            {completedToday} quest(s) cleared. Rest at the inn or dispatch a new quest.
          </Text>
        </View>
      ) : (
        myTasks.slice(0, 4).map((task) => {
          const iconKey: QuestIconKey =
            (task.icon as QuestIconKey) || (task.type === 'urgent' ? 'fire_orb' : 'scroll');
          const assignee =
            task.assignedToId === 'all'
              ? 'All Heroes'
              : users.find((u) => u.id === task.assignedToId)?.displayName || 'Employee';

          return (
            <TouchableOpacity
              key={task.id}
              style={[styles.taskCard, task.type === 'urgent' && styles.taskCardUrgent]}
              onPress={() => onNavigate('daily')}
              activeOpacity={0.85}
            >
              <PixelQuestIcon iconKey={iconKey} size={44} />
              <View style={{ flex: 1 }}>
                <Text style={styles.taskTitle} numberOfLines={1}>
                  {task.title}
                </Text>
                <Text style={styles.taskMeta}>
                  {task.category} • 🎯 {assignee}
                </Text>
              </View>
              <View style={styles.taskRewardPill}>
                <Text style={styles.taskRewardText}>+{task.rewardXp} XP</Text>
              </View>
            </TouchableOpacity>
          );
        })
      )}

      {/* QUICK LAUNCHERS */}
      <View style={styles.quickGrid}>
        <TouchableOpacity
          style={styles.quickTile}
          onPress={() => onNavigate('character')}
          activeOpacity={0.8}
        >
          <Text style={styles.quickEmoji}>🛡️</Text>
          <Text style={styles.quickLabel}>16-Bit Armory</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.quickTile}
          onPress={() => onNavigate('leaderboard')}
          activeOpacity={0.8}
        >
          <Text style={styles.quickEmoji}>🏆</Text>
          <Text style={styles.quickLabel}>Hall of Fame</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.quickTile}
          onPress={() => previewSlashBattle(myTasks[0])}
          activeOpacity={0.8}
        >
          <Text style={styles.quickEmoji}>⚔️</Text>
          <Text style={styles.quickLabel}>Test Slash FX</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  content: {
    padding: 16,
    paddingBottom: 36,
    gap: 14,
  },
  heroCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: COLORS.gold,
    borderRadius: 14,
    padding: 14,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  portraitWrap: {
    position: 'relative',
  },
  levelBadge: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    backgroundColor: '#050812',
    borderWidth: 1.5,
    borderColor: COLORS.gold,
    borderRadius: 10,
    minWidth: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  levelBadgeText: {
    fontFamily: FONT_PIXEL,
    fontSize: 9,
    color: COLORS.gold,
    fontWeight: '700',
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  heroName: {
    fontFamily: FONT_TITLE,
    fontSize: 18,
    color: COLORS.text,
    fontWeight: '700',
  },
  rolePill: {
    backgroundColor: 'rgba(56, 189, 248, 0.15)',
    borderWidth: 1,
    borderColor: COLORS.cyan,
    borderRadius: 10,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  rolePillAdmin: {
    backgroundColor: 'rgba(255, 215, 0, 0.16)',
    borderColor: COLORS.gold,
  },
  rolePillText: {
    fontFamily: FONT_PIXEL,
    fontSize: 8,
    color: COLORS.cyan,
    fontWeight: '700',
  },
  rolePillTextAdmin: {
    color: COLORS.gold,
  },
  heroSub: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  xpBarTrack: {
    height: 10,
    backgroundColor: '#090e1c',
    borderWidth: 1.5,
    borderColor: COLORS.goldMid,
    borderRadius: 5,
    overflow: 'hidden',
    marginTop: 8,
  },
  xpBarFill: {
    height: '100%',
    backgroundColor: COLORS.gold,
  },
  xpCaption: {
    fontFamily: FONT_PIXEL,
    fontSize: 8,
    color: '#fde047',
    marginTop: 4,
  },
  statStrip: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 14,
  },
  statBox: {
    flex: 1,
    backgroundColor: '#0b1022',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: 'center',
  },
  statValCyan: {
    fontFamily: FONT_PIXEL,
    fontSize: 12,
    color: COLORS.cyanBright,
    fontWeight: '700',
  },
  statValOrange: {
    fontFamily: FONT_PIXEL,
    fontSize: 12,
    color: COLORS.orange,
    fontWeight: '700',
  },
  statValGold: {
    fontFamily: FONT_PIXEL,
    fontSize: 12,
    color: COLORS.gold,
    fontWeight: '700',
  },
  statLbl: {
    fontFamily: FONT_PIXEL,
    fontSize: 7,
    color: COLORS.textMuted,
    marginTop: 3,
  },
  adminPanel: {
    backgroundColor: '#1a150a',
    borderWidth: 2,
    borderColor: COLORS.gold,
    borderRadius: 14,
    padding: 14,
  },
  adminPanelKicker: {
    fontFamily: FONT_PIXEL,
    fontSize: 10,
    color: COLORS.gold,
    fontWeight: '700',
  },
  adminPanelSub: {
    fontSize: 12,
    color: '#d6c49e',
    marginTop: 3,
    marginBottom: 12,
  },
  adminBtnRow: {
    flexDirection: 'row',
    gap: 10,
  },
  adminActionBtn: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 10,
    alignItems: 'center',
    borderWidth: 2,
  },
  adminAddEmpBtn: {
    backgroundColor: '#12264f',
    borderColor: COLORS.cyan,
  },
  adminDailyTaskBtn: {
    backgroundColor: '#422806',
    borderColor: COLORS.gold,
  },
  adminActionEmoji: {
    fontSize: 24,
    marginBottom: 4,
  },
  adminActionTitle: {
    fontFamily: FONT_PIXEL,
    fontSize: 11,
    color: '#ffffff',
    fontWeight: '700',
  },
  adminActionDesc: {
    fontSize: 10,
    color: '#cbd5e1',
    marginTop: 3,
    textAlign: 'center',
  },
  adminQuickMeta: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 10,
  },
  adminMetaChip: {
    fontFamily: FONT_PIXEL,
    fontSize: 9,
    color: '#cbd5e1',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 2,
  },
  sectionTitle: {
    fontFamily: FONT_TITLE,
    fontSize: 17,
    color: COLORS.gold,
    fontWeight: '700',
  },
  sectionLink: {
    fontFamily: FONT_PIXEL,
    fontSize: 9,
    color: COLORS.cyan,
  },
  emptyCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 22,
    alignItems: 'center',
  },
  emptyEmoji: {
    fontSize: 32,
    marginBottom: 6,
  },
  emptyTitle: {
    fontFamily: FONT_TITLE,
    fontSize: 16,
    color: COLORS.text,
    fontWeight: '700',
  },
  emptySub: {
    fontSize: 12,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: 4,
  },
  taskCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.parchment,
    borderWidth: 2,
    borderColor: COLORS.parchmentBorder,
    borderRadius: 12,
    padding: 12,
  },
  taskCardUrgent: {
    borderColor: COLORS.crimson,
  },
  taskTitle: {
    fontFamily: FONT_TITLE,
    fontSize: 15,
    color: COLORS.parchmentInk,
    fontWeight: '700',
  },
  taskMeta: {
    fontSize: 11,
    color: '#5c4220',
    marginTop: 2,
  },
  taskRewardPill: {
    backgroundColor: '#1b1408',
    borderWidth: 1.5,
    borderColor: COLORS.gold,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  taskRewardText: {
    fontFamily: FONT_PIXEL,
    fontSize: 9,
    color: COLORS.gold,
    fontWeight: '700',
  },
  quickGrid: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  quickTile: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  quickEmoji: {
    fontSize: 22,
    marginBottom: 4,
  },
  quickLabel: {
    fontFamily: FONT_PIXEL,
    fontSize: 8,
    color: '#e2e8f0',
    fontWeight: '700',
  },
});
