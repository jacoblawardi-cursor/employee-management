import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useApp } from '../context/AppContext';
import { COLORS, FONT_PIXEL, FONT_TITLE } from '../theme';
import { QuestIconKey } from '../types';
import { PixelPortrait, QuestIconPicker } from './PixelArt';

interface Props {
  visible: boolean;
  onClose: () => void;
}

export const AddDailyTaskModal: React.FC<Props> = ({ visible, onClose }) => {
  const { users, addDailyTask } = useApp();
  const employees = users.filter((u) => u.role === 'employee');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Daily Operations');
  const [type, setType] = useState<'daily' | 'urgent'>('daily');
  const [icon, setIcon] = useState<QuestIconKey | ''>('masamune');
  const [rewardXp, setRewardXp] = useState('200');
  const [rewardDiamonds, setRewardDiamonds] = useState('100');
  const [assignedToId, setAssignedToId] = useState<string>('all');
  const [isRecurring, setIsRecurring] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = () => {
    setError(null);
    const res = addDailyTask({
      title,
      description,
      category,
      type,
      icon,
      rewardXp: parseInt(rewardXp, 10) || 200,
      rewardDiamonds: parseInt(rewardDiamonds, 10) || 100,
      assignedToId,
      isRecurring,
    });
    if (!res.ok) {
      setError(res.error || 'Failed to add daily task.');
      return;
    }
    setTitle('');
    setDescription('');
    setIcon('masamune');
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View>
              <Text style={styles.kicker}>📜 ADMIN DAILY TASK DISPATCH</Text>
              <Text style={styles.title}>Assign Task of the Day</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Text style={styles.closeText}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
            {error && (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>⚠️ {error}</Text>
              </View>
            )}

            <Text style={styles.label}>Quest Type</Text>
            <View style={styles.row}>
              <TouchableOpacity
                style={[styles.typeBtn, type === 'daily' && styles.typeBtnDaily]}
                onPress={() => {
                  setType('daily');
                  setRewardXp('200');
                  setRewardDiamonds('100');
                }}
              >
                <Text style={styles.typeBtnText}>📜 Daily Task</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.typeBtn, type === 'urgent' && styles.typeBtnUrgent]}
                onPress={() => {
                  setType('urgent');
                  setRewardXp('500');
                  setRewardDiamonds('500');
                }}
              >
                <Text style={styles.typeBtnText}>⚡ Urgent Bounty</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.label}>Assign To Employee</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.empScroll}>
              <TouchableOpacity
                style={[styles.empChip, assignedToId === 'all' && styles.empChipActive]}
                onPress={() => setAssignedToId('all')}
              >
                <Text style={styles.empChipText}>🌐 All Employees</Text>
              </TouchableOpacity>
              {employees.map((emp) => (
                <TouchableOpacity
                  key={emp.id}
                  style={[styles.empChip, assignedToId === emp.id && styles.empChipActive]}
                  onPress={() => setAssignedToId(emp.id)}
                >
                  <PixelPortrait iconKey={emp.avatar} size={22} />
                  <Text style={styles.empChipText}>{emp.displayName}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={styles.label}>Quest Title *</Text>
            <TextInput
              style={styles.input}
              value={title}
              onChangeText={setTitle}
              placeholder="e.g. Morning Inventory Audit & Photo Check"
              placeholderTextColor="#64748b"
            />

            <Text style={styles.label}>🎨 16-Bit Chrono Trigger Quest Icon</Text>
            <QuestIconPicker value={icon} onChange={setIcon} />

            <Text style={styles.label}>Instructions & Acceptance Criteria</Text>
            <TextInput
              style={[styles.input, { minHeight: 72, textAlignVertical: 'top' }]}
              value={description}
              onChangeText={setDescription}
              placeholder="Describe the steps employees must complete today..."
              placeholderTextColor="#64748b"
              multiline
            />

            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Category</Text>
                <TextInput
                  style={styles.input}
                  value={category}
                  onChangeText={setCategory}
                  placeholder="Operations"
                  placeholderTextColor="#64748b"
                />
              </View>
              <View style={{ width: 90 }}>
                <Text style={styles.label}>XP ⭐</Text>
                <TextInput
                  style={styles.input}
                  value={rewardXp}
                  onChangeText={setRewardXp}
                  keyboardType="numeric"
                />
              </View>
              <View style={{ width: 90 }}>
                <Text style={styles.label}>Gems 💎</Text>
                <TextInput
                  style={styles.input}
                  value={rewardDiamonds}
                  onChangeText={setRewardDiamonds}
                  keyboardType="numeric"
                />
              </View>
            </View>

            <View style={styles.switchRow}>
              <Switch
                value={isRecurring}
                onValueChange={setIsRecurring}
                trackColor={{ false: '#334155', true: '#b47d12' }}
                thumbColor={isRecurring ? COLORS.gold : '#cbd5e1'}
              />
              <Text style={styles.switchLabel}>🔄 Recurring Daily Quest</Text>
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit}>
              <Text style={styles.submitBtnText}>📜 Dispatch Daily Task</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(4, 7, 18, 0.85)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    borderTopWidth: 2.5,
    borderColor: COLORS.gold,
    maxHeight: '92%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  kicker: {
    fontFamily: FONT_PIXEL,
    fontSize: 8,
    color: COLORS.gold,
  },
  title: {
    fontFamily: FONT_TITLE,
    fontSize: 19,
    color: COLORS.text,
    fontWeight: '700',
    marginTop: 2,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#1e293b',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    color: '#cbd5e1',
    fontSize: 16,
    fontWeight: '700',
  },
  body: {
    padding: 16,
    paddingBottom: 24,
  },
  errorBox: {
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    borderWidth: 1,
    borderColor: COLORS.crimson,
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
  },
  errorText: {
    color: '#fecaca',
    fontSize: 12,
  },
  label: {
    fontFamily: FONT_PIXEL,
    fontSize: 9,
    color: '#cbd5e1',
    marginTop: 10,
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#090e1c',
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: COLORS.text,
    fontSize: 14,
  },
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  typeBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#0e1529',
    borderWidth: 1.5,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  typeBtnDaily: {
    borderColor: COLORS.gold,
    backgroundColor: 'rgba(255, 215, 0, 0.16)',
  },
  typeBtnUrgent: {
    borderColor: COLORS.crimson,
    backgroundColor: 'rgba(239, 68, 68, 0.18)',
  },
  typeBtnText: {
    fontFamily: FONT_PIXEL,
    fontSize: 10,
    color: '#f8fafc',
    fontWeight: '700',
  },
  empScroll: {
    gap: 8,
    paddingVertical: 2,
  },
  empChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: '#0e1529',
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  empChipActive: {
    borderColor: COLORS.cyan,
    backgroundColor: 'rgba(56, 189, 248, 0.18)',
  },
  empChipText: {
    color: '#f8fafc',
    fontSize: 12,
    fontWeight: '700',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 14,
  },
  switchLabel: {
    color: COLORS.gold,
    fontSize: 12,
    fontWeight: '700',
  },
  footer: {
    flexDirection: 'row',
    gap: 10,
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  cancelBtn: {
    flex: 1,
    backgroundColor: '#1e293b',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  cancelBtnText: {
    fontFamily: FONT_PIXEL,
    fontSize: 10,
    color: '#cbd5e1',
    fontWeight: '700',
  },
  submitBtn: {
    flex: 1.6,
    backgroundColor: '#b47d12',
    borderWidth: 2,
    borderColor: COLORS.gold,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  submitBtnText: {
    fontFamily: FONT_PIXEL,
    fontSize: 10,
    color: '#ffffff',
    fontWeight: '700',
  },
});
