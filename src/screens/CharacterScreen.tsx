import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { AvatarPicker, PixelHeroSprite, PixelPortrait } from '../components/PixelArt';
import { useApp } from '../context/AppContext';
import { RPG_CLASS_META } from '../data/pixelData';
import { COLORS, FONT_PIXEL, FONT_TITLE } from '../theme';
import { RpgClass, computeLevelFromXp } from '../types';

const CLASSES: RpgClass[] = ['paladin', 'warrior', 'mage', 'hunter', 'shaman'];

export const CharacterScreen: React.FC = () => {
  const { currentUser, updateCurrentProfile, previewSlashBattle } = useApp();
  const [showAura, setShowAura] = useState(true);
  const [flipped, setFlipped] = useState(false);
  const [hopOffset, setHopOffset] = useState(0);

  if (!currentUser) return null;
  const lvl = computeLevelFromXp(currentUser.xp);
  const meta = RPG_CLASS_META[currentUser.rpgClass];

  const triggerVictoryHop = () => {
    setHopOffset(4);
    setTimeout(() => setHopOffset(6), 90);
    setTimeout(() => setHopOffset(2), 190);
    setTimeout(() => setHopOffset(0), 280);
  };

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      {/* Armory Header */}
      <View style={styles.headerCard}>
        <PixelPortrait iconKey={currentUser.avatar} size={52} />
        <View style={{ flex: 1 }}>
          <Text style={styles.preTitle}>{meta.title.toUpperCase()}</Text>
          <Text style={styles.charName}>{currentUser.displayName}</Text>
          <Text style={styles.subInfo}>
            Level {lvl.level} • {meta.spec} • {currentUser.department}
          </Text>
        </View>
      </View>

      {/* 16-Bit Chrono Trigger Full-Body Sprite Stage */}
      <View style={styles.stageCard}>
        <TouchableOpacity onPress={triggerVictoryHop} activeOpacity={0.9}>
          <PixelHeroSprite
            rpgClass={currentUser.rpgClass}
            size={210}
            showPedestal
            showAura={showAura}
            flipped={flipped}
            hopOffset={hopOffset}
          />
        </TouchableOpacity>
        <Text style={styles.stageHint}>Tap your 16-bit hero for a Victory Hop!</Text>

        {/* Class Switcher */}
        <View style={styles.classRow}>
          {CLASSES.map((c) => {
            const active = currentUser.rpgClass === c;
            return (
              <TouchableOpacity
                key={c}
                style={[styles.classBtn, active && styles.classBtnActive]}
                onPress={() => updateCurrentProfile({ rpgClass: c })}
              >
                <Text style={[styles.classBtnText, active && styles.classBtnTextActive]}>
                  {RPG_CLASS_META[c].label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Stage FX Controls */}
        <View style={styles.fxRow}>
          <TouchableOpacity
            style={[styles.fxBtn, showAura && styles.fxBtnActive]}
            onPress={() => setShowAura((a) => !a)}
          >
            <Text style={[styles.fxBtnText, showAura && styles.fxBtnTextActive]}>
              ✨ Combat Aura
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.fxBtn} onPress={triggerVictoryHop}>
            <Text style={styles.fxBtnText}>⚡ Victory Hop</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.fxBtn, flipped && styles.fxBtnActive]}
            onPress={() => setFlipped((f) => !f)}
          >
            <Text style={[styles.fxBtnText, flipped && styles.fxBtnTextActive]}>🔄 Flip</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.fxBtn} onPress={() => previewSlashBattle()}>
            <Text style={styles.fxBtnText}>⚔️ Slash</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* 16-Bit Hero Avatar Wardrobe (Hero Portraits + Quest Icons!) */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>🎨 16-Bit Avatar Wardrobe</Text>
        <Text style={styles.sectionSub}>
          Equip any 16-bit Chrono Trigger hero portrait OR quest relic icon as your avatar:
        </Text>
        <AvatarPicker
          value={currentUser.avatar}
          onChange={(av) => updateCurrentProfile({ avatar: av })}
          includeQuestIcons
        />
      </View>

      {/* RPG Attributes Panel */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>⚔️ Hero Attributes</Text>
        <View style={styles.statGrid}>
          <View style={styles.statRow}>
            <Text style={styles.statLbl}>{meta.primaryStat}</Text>
            <Text style={styles.statValCyan}>{(8400 + lvl.level * 85).toLocaleString()}</Text>
          </View>
          <View style={styles.statRow}>
            <Text style={styles.statLbl}>Stamina</Text>
            <Text style={styles.statValGreen}>{(12800 + lvl.level * 140).toLocaleString()}</Text>
          </View>
          <View style={styles.statRow}>
            <Text style={styles.statLbl}>Lifetime XP</Text>
            <Text style={styles.statValGold}>{currentUser.xp.toLocaleString()} XP</Text>
          </View>
          <View style={styles.statRow}>
            <Text style={styles.statLbl}>Best Streak</Text>
            <Text style={styles.statValOrange}>{currentUser.bestStreak} Days 🔥</Text>
          </View>
        </View>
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
  headerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: COLORS.gold,
    borderRadius: 12,
    padding: 14,
  },
  preTitle: {
    fontFamily: FONT_PIXEL,
    fontSize: 8,
    color: COLORS.gold,
  },
  charName: {
    fontFamily: FONT_TITLE,
    fontSize: 20,
    color: COLORS.text,
    fontWeight: '800',
  },
  subInfo: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  stageCard: {
    backgroundColor: '#0c1226',
    borderWidth: 2,
    borderColor: COLORS.border,
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
  },
  stageHint: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 4,
    marginBottom: 12,
  },
  classRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 6,
    marginBottom: 10,
  },
  classBtn: {
    paddingVertical: 6,
    paddingHorizontal: 11,
    borderRadius: 18,
    backgroundColor: '#131b33',
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  classBtnActive: {
    borderColor: COLORS.gold,
    backgroundColor: '#8c5e08',
  },
  classBtnText: {
    fontFamily: FONT_PIXEL,
    fontSize: 9,
    color: COLORS.textMuted,
    fontWeight: '700',
  },
  classBtnTextActive: {
    color: '#ffffff',
  },
  fxRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  fxBtn: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 14,
    backgroundColor: '#10172b',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  fxBtnActive: {
    borderColor: COLORS.cyanBright,
  },
  fxBtnText: {
    fontSize: 11,
    color: '#cbd5e1',
    fontWeight: '700',
  },
  fxBtnTextActive: {
    color: COLORS.cyanBright,
  },
  sectionCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 14,
  },
  sectionTitle: {
    fontFamily: FONT_TITLE,
    fontSize: 16,
    color: COLORS.gold,
    fontWeight: '700',
    marginBottom: 4,
  },
  sectionSub: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginBottom: 10,
  },
  statGrid: {
    gap: 8,
    marginTop: 6,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#1b243f',
  },
  statLbl: {
    fontSize: 13,
    color: '#cbd5e1',
  },
  statValCyan: {
    fontFamily: FONT_PIXEL,
    fontSize: 11,
    color: COLORS.cyanBright,
    fontWeight: '700',
  },
  statValGreen: {
    fontFamily: FONT_PIXEL,
    fontSize: 11,
    color: COLORS.emerald,
    fontWeight: '700',
  },
  statValGold: {
    fontFamily: FONT_PIXEL,
    fontSize: 11,
    color: COLORS.gold,
    fontWeight: '700',
  },
  statValOrange: {
    fontFamily: FONT_PIXEL,
    fontSize: 11,
    color: COLORS.orange,
    fontWeight: '700',
  },
});
