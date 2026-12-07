import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { PixelPortrait } from '../components/PixelArt';
import { useApp } from '../context/AppContext';
import { COLORS, FONT_PIXEL, FONT_TITLE } from '../theme';
import { computeLevelFromXp } from '../types';

interface Props {
  onOpenAddEmployee: () => void;
  onOpenAddDailyTask: () => void;
}

export const AdminRosterScreen: React.FC<Props> = ({
  onOpenAddEmployee,
  onOpenAddDailyTask,
}) => {
  const {
    currentUser,
    users,
    settings,
    deleteEmployee,
    updateSettings,
    resetDemoData,
    logout,
  } = useApp();

  const [guildName, setGuildName] = useState(settings.guildName);
  const [wpUrl, setWpUrl] = useState(settings.wordpressApiUrl);

  if (!currentUser) return null;
  const isAdmin = currentUser.role === 'admin';
  const employees = users.filter((u) => u.role === 'employee');

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <Text style={styles.title}>{isAdmin ? '👑 Boss Command & Roster' : '⚙️ Hero Settings'}</Text>

      {/* Admin Primary Buttons: Add Employee + Daily Task */}
      {isAdmin && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Quick Admin Dispatch</Text>
          <View style={styles.btnRow}>
            <TouchableOpacity
              style={[styles.actionBtn, { borderColor: COLORS.cyan, backgroundColor: '#12264f' }]}
              onPress={onOpenAddEmployee}
            >
              <Text style={styles.actionBtnText}>🛡️ Add Employee</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionBtn, { borderColor: COLORS.gold, backgroundColor: '#422806' }]}
              onPress={onOpenAddDailyTask}
            >
              <Text style={styles.actionBtnText}>📜 Daily Task</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Registered Employee Directory (Admin) */}
      {isAdmin && (
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardTitle}>👥 Registered Employees ({employees.length})</Text>
            <TouchableOpacity onPress={onOpenAddEmployee}>
              <Text style={styles.addLink}>+ Register</Text>
            </TouchableOpacity>
          </View>
          {employees.length === 0 ? (
            <Text style={styles.mutedText}>
              No employees yet. Tap "Add Employee" to register an employee login.
            </Text>
          ) : (
            employees.map((emp) => {
              const lvl = computeLevelFromXp(emp.xp);
              return (
                <View key={emp.id} style={styles.empRow}>
                  <PixelPortrait iconKey={emp.avatar} size={38} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.empName}>{emp.displayName}</Text>
                    <Text style={styles.empMeta}>
                      Login: @{emp.username} • {emp.jobClass} • Lv.{lvl.level}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={styles.removeBtn}
                    onPress={() => deleteEmployee(emp.id)}
                  >
                    <Text style={styles.removeBtnText}>🗑️</Text>
                  </TouchableOpacity>
                </View>
              );
            })
          )}
        </View>
      )}

      {/* Guild & Optional WordPress Sync Settings */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>⚙️ Guild & Sync Settings</Text>

        {isAdmin && (
          <>
            <Text style={styles.label}>Company / Guild Name</Text>
            <TextInput
              style={styles.input}
              value={guildName}
              onChangeText={setGuildName}
              placeholder="SGD Guild"
              placeholderTextColor="#64748b"
            />
          </>
        )}

        <Text style={styles.label}>Optional WordPress Portal URL</Text>
        <TextInput
          style={styles.input}
          value={wpUrl}
          onChangeText={setWpUrl}
          placeholder="e.g. https://your-domain.com/sgd (optional)"
          placeholderTextColor="#64748b"
          autoCapitalize="none"
          autoCorrect={false}
        />

        <View style={styles.switchRow}>
          <Switch
            value={settings.hapticsEnabled}
            onValueChange={(v) => updateSettings({ hapticsEnabled: v })}
            trackColor={{ false: '#334155', true: '#b47d12' }}
            thumbColor={settings.hapticsEnabled ? COLORS.gold : '#cbd5e1'}
          />
          <Text style={styles.switchLabel}>📳 iOS Haptic Feedback on Slash Hits</Text>
        </View>

        <TouchableOpacity
          style={styles.saveBtn}
          onPress={() =>
            updateSettings({
              guildName: guildName.trim() || 'SGD Guild',
              wordpressApiUrl: wpUrl.trim(),
            })
          }
        >
          <Text style={styles.saveBtnText}>💾 Save Settings</Text>
        </TouchableOpacity>
      </View>

      {/* Account Actions */}
      <View style={styles.card}>
        <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
          <Text style={styles.logoutBtnText}>🚪 Log Out ({currentUser.displayName})</Text>
        </TouchableOpacity>

        {isAdmin && (
          <TouchableOpacity style={styles.resetDemoBtn} onPress={resetDemoData}>
            <Text style={styles.resetDemoText}>🔄 Reset Demo Guild Data</Text>
          </TouchableOpacity>
        )}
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
  title: {
    fontFamily: FONT_TITLE,
    fontSize: 22,
    color: COLORS.gold,
    fontWeight: '800',
  },
  card: {
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 14,
    gap: 10,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardTitle: {
    fontFamily: FONT_TITLE,
    fontSize: 16,
    color: COLORS.gold,
    fontWeight: '700',
  },
  addLink: {
    fontFamily: FONT_PIXEL,
    fontSize: 9,
    color: COLORS.cyan,
    fontWeight: '700',
  },
  btnRow: {
    flexDirection: 'row',
    gap: 10,
  },
  actionBtn: {
    flex: 1,
    borderWidth: 2,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  actionBtnText: {
    fontFamily: FONT_PIXEL,
    fontSize: 10,
    color: '#ffffff',
    fontWeight: '700',
  },
  mutedText: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  empRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: '#1b243f',
  },
  empName: {
    fontSize: 14,
    color: COLORS.text,
    fontWeight: '700',
  },
  empMeta: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  removeBtn: {
    backgroundColor: '#7f1d1d',
    borderRadius: 6,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  removeBtnText: {
    fontSize: 12,
  },
  label: {
    fontFamily: FONT_PIXEL,
    fontSize: 9,
    color: '#cbd5e1',
    marginTop: 4,
  },
  input: {
    backgroundColor: '#090e1c',
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: COLORS.text,
    fontSize: 13,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 4,
  },
  switchLabel: {
    color: '#cbd5e1',
    fontSize: 12,
    fontWeight: '600',
  },
  saveBtn: {
    backgroundColor: '#1e3a8a',
    borderWidth: 1.5,
    borderColor: COLORS.cyan,
    borderRadius: 8,
    paddingVertical: 11,
    alignItems: 'center',
    marginTop: 4,
  },
  saveBtnText: {
    fontFamily: FONT_PIXEL,
    fontSize: 10,
    color: '#e0f2fe',
    fontWeight: '700',
  },
  logoutBtn: {
    backgroundColor: '#7f1d1d',
    borderWidth: 2,
    borderColor: COLORS.crimson,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  logoutBtnText: {
    fontFamily: FONT_PIXEL,
    fontSize: 10,
    color: '#ffffff',
    fontWeight: '700',
  },
  resetDemoBtn: {
    backgroundColor: '#1e293b',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  resetDemoText: {
    fontFamily: FONT_PIXEL,
    fontSize: 9,
    color: COLORS.textMuted,
    fontWeight: '700',
  },
});
