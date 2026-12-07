import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { AvatarPicker, PixelHeroSprite } from '../components/PixelArt';
import { useApp } from '../context/AppContext';
import { RPG_CLASS_META } from '../data/pixelData';
import { COLORS, FONT_PIXEL, FONT_TITLE } from '../theme';
import { AvatarKey, RpgClass } from '../types';

const CLASSES: RpgClass[] = ['paladin', 'warrior', 'mage', 'hunter', 'shaman'];

export const AuthScreen: React.FC = () => {
  const { login, registerAdmin, settings } = useApp();
  const [mode, setMode] = useState<'login' | 'register'>('login');

  // Login form state
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  // Admin / Boss Registration state
  const [guildName, setGuildName] = useState(settings.guildName || 'SGD Guild');
  const [bossName, setBossName] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regAvatar, setRegAvatar] = useState<AvatarKey>('marshal');
  const [regClass, setRegClass] = useState<RpgClass>('paladin');

  const [error, setError] = useState<string | null>(null);

  const handleLogin = () => {
    setError(null);
    const res = login(username, password);
    if (!res.ok) {
      setError(res.error || 'Login failed.');
    }
  };

  const handleRegisterAdmin = () => {
    setError(null);
    const res = registerAdmin({
      guildName,
      displayName: bossName,
      username: regUsername,
      password: regPassword,
      avatar: regAvatar,
      rpgClass: regClass,
    });
    if (!res.ok) {
      setError(res.error || 'Registration failed.');
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* 16-Bit Chrono Trigger Hero Banner */}
        <View style={styles.heroHeader}>
          <PixelHeroSprite
            rpgClass={mode === 'register' ? regClass : 'warrior'}
            size={128}
            showPedestal
            showAura
          />
          <Text style={styles.kicker}>⚔️ 16-BIT EMPLOYEE MANAGEMENT RPG ⚔️</Text>
          <Text style={styles.appTitle}>{settings.guildName || 'SGD Guild'}</Text>
          <Text style={styles.subtitle}>
            Manage your squad, dispatch 16-bit daily quests, and slash tasks to level up!
          </Text>
        </View>

        {/* Start Mode Switcher: Sign In vs Register Admin/Boss */}
        <View style={styles.modeTabs}>
          <TouchableOpacity
            style={[styles.modeTab, mode === 'login' && styles.modeTabActive]}
            onPress={() => {
              setError(null);
              setMode('login');
            }}
          >
            <Text style={[styles.modeTabText, mode === 'login' && styles.modeTabTextActive]}>
              🔑 Login
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.modeTab, mode === 'register' && styles.modeTabRegisterActive]}
            onPress={() => {
              setError(null);
              setMode('register');
            }}
          >
            <Text
              style={[
                styles.modeTabText,
                mode === 'register' && styles.modeTabRegisterTextActive,
              ]}
            >
              👑 Register Admin / Boss
            </Text>
          </TouchableOpacity>
        </View>

        {error && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>⚠️ {error}</Text>
          </View>
        )}

        {mode === 'login' ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Hero & Boss Portal Login</Text>
            <Text style={styles.cardDesc}>
              Sign in with your Admin/Boss account or an Employee login created by your Boss.
            </Text>

            <Text style={styles.label}>Username</Text>
            <TextInput
              style={styles.input}
              value={username}
              onChangeText={setUsername}
              placeholder="e.g. admin or employee"
              placeholderTextColor="#64748b"
              autoCapitalize="none"
              autoCorrect={false}
            />

            <Text style={styles.label}>Password</Text>
            <TextInput
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              placeholder="Enter password"
              placeholderTextColor="#64748b"
              secureTextEntry
            />

            <TouchableOpacity style={styles.primaryBtn} onPress={handleLogin} activeOpacity={0.85}>
              <Text style={styles.primaryBtnText}>⚔️ Enter the Guild</Text>
            </TouchableOpacity>

            {/* Prominent Register Admin/Boss CTA right at the start */}
            <TouchableOpacity
              style={styles.registerCtaBtn}
              onPress={() => {
                setError(null);
                setMode('register');
              }}
              activeOpacity={0.85}
            >
              <Text style={styles.registerCtaText}>👑 New Boss / Admin? Register Here ➔</Text>
            </TouchableOpacity>

            {/* Quick Demo Sign-In */}
            <View style={styles.demoSection}>
              <Text style={styles.demoHeader}>QUICK DEMO LOGIN</Text>
              <View style={styles.demoRow}>
                <TouchableOpacity
                  style={styles.demoBtn}
                  onPress={() => login('admin', 'password')}
                >
                  <Text style={styles.demoBtnText}>👑 Demo Admin</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.demoBtn, styles.demoBtnEmp]}
                  onPress={() => login('employee', 'password')}
                >
                  <Text style={styles.demoBtnText}>⚔️ Demo Employee</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ) : (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>👑 Register Admin / Boss Account</Text>
            <Text style={styles.cardDesc}>
              Create your Guild Boss account. Once logged in, you can register employees and assign
              their Daily Tasks.
            </Text>

            <Text style={styles.label}>Company / Guild Name</Text>
            <TextInput
              style={styles.input}
              value={guildName}
              onChangeText={setGuildName}
              placeholder="e.g. Sinar Graha Mandiri"
              placeholderTextColor="#64748b"
            />

            <Text style={styles.label}>Boss Display Name *</Text>
            <TextInput
              style={styles.input}
              value={bossName}
              onChangeText={setBossName}
              placeholder="e.g. Jacob Lawardi"
              placeholderTextColor="#64748b"
            />

            <Text style={styles.label}>Admin Username *</Text>
            <TextInput
              style={styles.input}
              value={regUsername}
              onChangeText={setRegUsername}
              placeholder="e.g. boss"
              placeholderTextColor="#64748b"
              autoCapitalize="none"
              autoCorrect={false}
            />

            <Text style={styles.label}>Password *</Text>
            <TextInput
              style={styles.input}
              value={regPassword}
              onChangeText={setRegPassword}
              placeholder="Choose a strong password"
              placeholderTextColor="#64748b"
              secureTextEntry
            />

            <Text style={styles.label}>Choose Your 16-Bit Hero Class</Text>
            <View style={styles.classRow}>
              {CLASSES.map((c) => {
                const active = regClass === c;
                return (
                  <TouchableOpacity
                    key={c}
                    style={[styles.classPill, active && styles.classPillActive]}
                    onPress={() => setRegClass(c)}
                  >
                    <Text style={[styles.classPillText, active && styles.classPillTextActive]}>
                      {RPG_CLASS_META[c].label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.label}>Choose Your 16-Bit Chrono Portrait</Text>
            <AvatarPicker value={regAvatar} onChange={setRegAvatar} />

            <TouchableOpacity
              style={[styles.primaryBtn, { marginTop: 16 }]}
              onPress={handleRegisterAdmin}
              activeOpacity={0.85}
            >
              <Text style={styles.primaryBtnText}>👑 Register Boss & Enter Guild</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 48,
    maxWidth: 540,
    width: '100%',
    alignSelf: 'center',
  },
  heroHeader: {
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 18,
  },
  kicker: {
    fontFamily: FONT_PIXEL,
    fontSize: 9,
    color: COLORS.cyan,
    letterSpacing: 1,
    marginTop: 8,
  },
  appTitle: {
    fontFamily: FONT_TITLE,
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.gold,
    marginTop: 4,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 19,
  },
  modeTabs: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  modeTab: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  modeTabActive: {
    borderColor: COLORS.cyan,
    backgroundColor: 'rgba(56, 189, 248, 0.14)',
  },
  modeTabRegisterActive: {
    borderColor: COLORS.gold,
    backgroundColor: 'rgba(255, 215, 0, 0.16)',
  },
  modeTabText: {
    fontFamily: FONT_PIXEL,
    fontSize: 10,
    color: COLORS.textMuted,
    fontWeight: '700',
  },
  modeTabTextActive: {
    color: '#e0f2fe',
  },
  modeTabRegisterTextActive: {
    color: COLORS.gold,
  },
  errorBox: {
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    borderWidth: 1.5,
    borderColor: COLORS.crimson,
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
  },
  errorText: {
    color: '#fecaca',
    fontSize: 12,
    fontWeight: '600',
  },
  card: {
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: COLORS.goldMid,
    borderRadius: 12,
    padding: 18,
  },
  cardTitle: {
    fontFamily: FONT_TITLE,
    fontSize: 19,
    color: COLORS.gold,
    fontWeight: '700',
  },
  cardDesc: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 4,
    marginBottom: 14,
    lineHeight: 18,
  },
  label: {
    fontFamily: FONT_PIXEL,
    fontSize: 9,
    color: '#cbd5e1',
    marginBottom: 6,
    marginTop: 10,
  },
  input: {
    backgroundColor: '#090e1c',
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 11,
    color: COLORS.text,
    fontSize: 14,
  },
  primaryBtn: {
    backgroundColor: '#b47d12',
    borderWidth: 2,
    borderColor: COLORS.gold,
    borderRadius: 10,
    paddingVertical: 13,
    alignItems: 'center',
    marginTop: 18,
  },
  primaryBtnText: {
    fontFamily: FONT_PIXEL,
    fontSize: 12,
    color: '#ffffff',
    fontWeight: '700',
  },
  registerCtaBtn: {
    marginTop: 12,
    backgroundColor: 'rgba(255, 215, 0, 0.10)',
    borderWidth: 1.5,
    borderColor: COLORS.goldMid,
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: 'center',
  },
  registerCtaText: {
    fontFamily: FONT_PIXEL,
    fontSize: 10,
    color: COLORS.gold,
    fontWeight: '700',
  },
  demoSection: {
    marginTop: 18,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  demoHeader: {
    fontFamily: FONT_PIXEL,
    fontSize: 8,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginBottom: 8,
  },
  demoRow: {
    flexDirection: 'row',
    gap: 10,
  },
  demoBtn: {
    flex: 1,
    backgroundColor: '#1e293b',
    borderWidth: 1.5,
    borderColor: COLORS.goldMid,
    borderRadius: 8,
    paddingVertical: 9,
    alignItems: 'center',
  },
  demoBtnEmp: {
    borderColor: COLORS.cyan,
  },
  demoBtnText: {
    fontFamily: FONT_PIXEL,
    fontSize: 9,
    color: '#f8fafc',
    fontWeight: '700',
  },
  classRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 4,
  },
  classPill: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 16,
    backgroundColor: '#0e1529',
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  classPillActive: {
    borderColor: COLORS.gold,
    backgroundColor: 'rgba(255, 215, 0, 0.2)',
  },
  classPillText: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '700',
  },
  classPillTextActive: {
    color: COLORS.gold,
  },
});
