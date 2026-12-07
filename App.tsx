import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { AddDailyTaskModal } from './src/components/AddDailyTaskModal';
import { AddEmployeeModal } from './src/components/AddEmployeeModal';
import { BattleSlashModal } from './src/components/BattleSlashModal';
import { AppProvider, useApp } from './src/context/AppContext';
import { AdminRosterScreen } from './src/screens/AdminRosterScreen';
import { AuthScreen } from './src/screens/AuthScreen';
import { CharacterScreen } from './src/screens/CharacterScreen';
import { DailyTasksScreen } from './src/screens/DailyTasksScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { LeaderboardScreen } from './src/screens/LeaderboardScreen';
import { COLORS, FONT_PIXEL } from './src/theme';
import { MainTab } from './src/types';

const MainShell: React.FC = () => {
  const {
    ready,
    currentUser,
    settings,
    activeSlashBattle,
    dismissSlashBattle,
    toastMessage,
  } = useApp();

  const [activeTab, setActiveTab] = useState<MainTab>('home');
  const [showAddEmployee, setShowAddEmployee] = useState(false);
  const [showAddDailyTask, setShowAddDailyTask] = useState(false);

  if (!ready) {
    return (
      <SafeAreaView style={styles.loadingRoot}>
        <ActivityIndicator size="large" color={COLORS.gold} />
        <Text style={styles.loadingText}>Loading 16-Bit Guild...</Text>
      </SafeAreaView>
    );
  }

  if (!currentUser) {
    return (
      <SafeAreaView style={styles.safeRoot}>
        <StatusBar style="light" />
        <AuthScreen />
      </SafeAreaView>
    );
  }

  const isAdmin = currentUser.role === 'admin';
  const tabs: { key: MainTab; icon: string; label: string }[] = [
    { key: 'home', icon: '🏰', label: 'Home' },
    { key: 'daily', icon: '📜', label: 'Daily' },
    { key: 'character', icon: '🛡️', label: 'Armory' },
    { key: 'leaderboard', icon: '🏆', label: 'Rank' },
    { key: 'admin', icon: isAdmin ? '👑' : '⚙️', label: isAdmin ? 'Boss' : 'More' },
  ];

  return (
    <SafeAreaView style={styles.safeRoot} edges={['top', 'bottom']}>
      <StatusBar style="light" />

      {/* Toast Notification */}
      {toastMessage && (
        <View style={styles.toastBanner}>
          <Text style={styles.toastText}>{toastMessage}</Text>
        </View>
      )}

      {/* Active Screen */}
      <View style={styles.screenBody}>
        {activeTab === 'home' && (
          <HomeScreen
            onNavigate={setActiveTab}
            onOpenAddEmployee={() => setShowAddEmployee(true)}
            onOpenAddDailyTask={() => setShowAddDailyTask(true)}
          />
        )}
        {activeTab === 'daily' && (
          <DailyTasksScreen onOpenAddDailyTask={() => setShowAddDailyTask(true)} />
        )}
        {activeTab === 'character' && <CharacterScreen />}
        {activeTab === 'leaderboard' && <LeaderboardScreen />}
        {activeTab === 'admin' && (
          <AdminRosterScreen
            onOpenAddEmployee={() => setShowAddEmployee(true)}
            onOpenAddDailyTask={() => setShowAddDailyTask(true)}
          />
        )}
      </View>

      {/* Native-Feel Bottom iOS Tab Bar */}
      <View style={styles.tabBar}>
        {tabs.map((t) => {
          const active = activeTab === t.key;
          return (
            <TouchableOpacity
              key={t.key}
              style={[styles.tabItem, active && styles.tabItemActive]}
              onPress={() => setActiveTab(t.key)}
              activeOpacity={0.75}
            >
              <Text style={styles.tabIcon}>{t.icon}</Text>
              <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>{t.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Admin Modals: Add Employee & Daily Task */}
      <AddEmployeeModal visible={showAddEmployee} onClose={() => setShowAddEmployee(false)} />
      <AddDailyTaskModal visible={showAddDailyTask} onClose={() => setShowAddDailyTask(false)} />

      {/* Global 16-Bit Chrono Trigger Hero-Slashing-Quest Battle Overlay */}
      <BattleSlashModal
        battle={activeSlashBattle}
        hapticsEnabled={settings.hapticsEnabled}
        onClose={dismissSlashBattle}
      />
    </SafeAreaView>
  );
};

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <MainShell />
      </AppProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeRoot: {
    flex: 1,
    backgroundColor: COLORS.bgDeep,
  },
  loadingRoot: {
    flex: 1,
    backgroundColor: COLORS.bgDeep,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: {
    fontFamily: FONT_PIXEL,
    fontSize: 11,
    color: COLORS.gold,
  },
  screenBody: {
    flex: 1,
  },
  toastBanner: {
    backgroundColor: COLORS.ctBlueMid,
    borderBottomWidth: 2,
    borderColor: COLORS.gold,
    paddingVertical: 9,
    paddingHorizontal: 14,
  },
  toastText: {
    fontFamily: FONT_PIXEL,
    fontSize: 10,
    color: '#fffef5',
    textAlign: 'center',
    fontWeight: '700',
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#070b18',
    borderTopWidth: 2,
    borderTopColor: COLORS.goldMid,
    paddingVertical: 6,
    paddingHorizontal: 4,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    borderRadius: 8,
  },
  tabItemActive: {
    backgroundColor: 'rgba(255, 215, 0, 0.14)',
  },
  tabIcon: {
    fontSize: 18,
  },
  tabLabel: {
    fontFamily: FONT_PIXEL,
    fontSize: 8,
    color: COLORS.textMuted,
    marginTop: 2,
    fontWeight: '700',
  },
  tabLabelActive: {
    color: COLORS.gold,
  },
});
