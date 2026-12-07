import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useApp } from '../context/AppContext';
import { RPG_CLASS_META } from '../data/pixelData';
import { COLORS, FONT_PIXEL, FONT_TITLE } from '../theme';
import { AvatarKey, RpgClass } from '../types';
import { AvatarPicker } from './PixelArt';

const CLASSES: RpgClass[] = ['warrior', 'paladin', 'mage', 'hunter', 'shaman'];
const JOB_CLASSES = ['Staff', 'Senior Staff', 'Team Lead', 'Assistant Manager', 'Manager'];

interface Props {
  visible: boolean;
  onClose: () => void;
}

export const AddEmployeeModal: React.FC<Props> = ({ visible, onClose }) => {
  const { addEmployee } = useApp();
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [jobClass, setJobClass] = useState('Staff');
  const [department, setDepartment] = useState('Operations');
  const [avatar, setAvatar] = useState<AvatarKey>('crono');
  const [rpgClass, setRpgClass] = useState<RpgClass>('warrior');
  const [error, setError] = useState<string | null>(null);

  const resetForm = () => {
    setDisplayName('');
    setUsername('');
    setPassword('');
    setJobClass('Staff');
    setDepartment('Operations');
    setAvatar('crono');
    setRpgClass('warrior');
    setError(null);
  };

  const handleSubmit = () => {
    setError(null);
    const res = addEmployee({
      displayName,
      username,
      password,
      jobClass,
      department,
      avatar,
      rpgClass,
    });
    if (!res.ok) {
      setError(res.error || 'Could not add employee.');
      return;
    }
    resetForm();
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
              <Text style={styles.kicker}>👑 ADMIN RECRUITMENT</Text>
              <Text style={styles.title}>Register New Employee</Text>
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

            <Text style={styles.label}>Employee Full Name *</Text>
            <TextInput
              style={styles.input}
              value={displayName}
              onChangeText={setDisplayName}
              placeholder="e.g. Budi Santoso"
              placeholderTextColor="#64748b"
            />

            <Text style={styles.label}>Employee Login Username *</Text>
            <TextInput
              style={styles.input}
              value={username}
              onChangeText={setUsername}
              placeholder="e.g. budi"
              placeholderTextColor="#64748b"
              autoCapitalize="none"
              autoCorrect={false}
            />

            <Text style={styles.label}>Employee Login Password *</Text>
            <TextInput
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              placeholder="Set initial password"
              placeholderTextColor="#64748b"
              secureTextEntry
            />

            <Text style={styles.label}>Department / Squad</Text>
            <TextInput
              style={styles.input}
              value={department}
              onChangeText={setDepartment}
              placeholder="e.g. Operations, Engineering, Sales"
              placeholderTextColor="#64748b"
            />

            <Text style={styles.label}>Job Class</Text>
            <View style={styles.pillRow}>
              {JOB_CLASSES.map((jc) => (
                <TouchableOpacity
                  key={jc}
                  style={[styles.pill, jobClass === jc && styles.pillActive]}
                  onPress={() => setJobClass(jc)}
                >
                  <Text style={[styles.pillText, jobClass === jc && styles.pillTextActive]}>
                    {jc}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>16-Bit RPG Class Sprite</Text>
            <View style={styles.pillRow}>
              {CLASSES.map((c) => (
                <TouchableOpacity
                  key={c}
                  style={[styles.pill, rpgClass === c && styles.pillActive]}
                  onPress={() => setRpgClass(c)}
                >
                  <Text style={[styles.pillText, rpgClass === c && styles.pillTextActive]}>
                    {RPG_CLASS_META[c].label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>16-Bit Chrono Avatar Portrait</Text>
            <AvatarPicker value={avatar} onChange={setAvatar} includeQuestIcons />
          </ScrollView>

          <View style={styles.footer}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit}>
              <Text style={styles.submitBtnText}>🛡️ Register Employee</Text>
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
    maxHeight: '90%',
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
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  pill: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 14,
    backgroundColor: '#0e1529',
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  pillActive: {
    borderColor: COLORS.gold,
    backgroundColor: 'rgba(255, 215, 0, 0.18)',
  },
  pillText: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '700',
  },
  pillTextActive: {
    color: COLORS.gold,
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
