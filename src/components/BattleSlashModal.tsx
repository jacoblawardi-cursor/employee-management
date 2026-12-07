import * as Haptics from 'expo-haptics';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { CLASS_TECH_DEFS } from '../data/pixelData';
import { COLORS, FONT_PIXEL } from '../theme';
import { SlashBattlePayload } from '../types';
import { PixelHeroSprite, PixelPortrait, PixelQuestIcon, PixelSlashArc } from './PixelArt';

interface Props {
  battle: SlashBattlePayload | null;
  hapticsEnabled?: boolean;
  onClose: () => void;
}

export const BattleSlashModal: React.FC<Props> = ({
  battle,
  hapticsEnabled = true,
  onClose,
}) => {
  const [playCount, setPlayCount] = useState(0);
  const [hpPct, setHpPct] = useState(100);
  const [showVictory, setShowVictory] = useState(false);

  const heroX = useRef(new Animated.Value(0)).current;
  const heroY = useRef(new Animated.Value(0)).current;
  const arenaShake = useRef(new Animated.Value(0)).current;
  const flashOpacity = useRef(new Animated.Value(0)).current;
  const slash1Opacity = useRef(new Animated.Value(0)).current;
  const slash1Scale = useRef(new Animated.Value(0.6)).current;
  const slash2Opacity = useRef(new Animated.Value(0)).current;
  const targetOpacity = useRef(new Animated.Value(1)).current;
  const targetShake = useRef(new Animated.Value(0)).current;
  const dmgOpacity = useRef(new Animated.Value(0)).current;
  const dmgY = useRef(new Animated.Value(16)).current;
  const victoryScale = useRef(new Animated.Value(1.4)).current;
  const victoryOpacity = useRef(new Animated.Value(0)).current;

  const stageW = Math.min(Dimensions.get('window').width - 36, 480);
  const dashDist = Math.max(95, Math.round(stageW * 0.36));

  useEffect(() => {
    if (!battle) return;

    // Reset all animated values
    heroX.setValue(0);
    heroY.setValue(0);
    arenaShake.setValue(0);
    flashOpacity.setValue(0);
    slash1Opacity.setValue(0);
    slash1Scale.setValue(0.6);
    slash2Opacity.setValue(0);
    targetOpacity.setValue(1);
    targetShake.setValue(0);
    dmgOpacity.setValue(0);
    dmgY.setValue(16);
    victoryScale.setValue(1.4);
    victoryOpacity.setValue(0);
    setHpPct(100);
    setShowVictory(false);

    const timers: ReturnType<typeof setTimeout>[] = [];

    const pulseHaptic = (heavy = false) => {
      if (!hapticsEnabled || Platform.OS === 'web') return;
      try {
        Haptics.impactAsync(
          heavy ? Haptics.ImpactFeedbackStyle.Heavy : Haptics.ImpactFeedbackStyle.Medium
        );
      } catch {
        // ignore
      }
    };

    // Choreographed 16-bit Chrono Trigger Slash Timeline
    Animated.sequence([
      // 1. Wind-up step back
      Animated.timing(heroX, {
        toValue: -16,
        duration: 240,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      // 2. High-speed Chrono Trigger dash toward quest avatar
      Animated.parallel([
        Animated.timing(heroX, {
          toValue: dashDist,
          duration: 260,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.timing(heroY, { toValue: -14, duration: 130, useNativeDriver: true }),
          Animated.timing(heroY, { toValue: 0, duration: 130, useNativeDriver: true }),
        ]),
      ]),
      // 3. Dual slash impact pause + lunge
      Animated.parallel([
        // Slash Arc 1
        Animated.sequence([
          Animated.parallel([
            Animated.timing(slash1Opacity, { toValue: 1, duration: 60, useNativeDriver: true }),
            Animated.timing(slash1Scale, { toValue: 1.12, duration: 160, useNativeDriver: true }),
          ]),
          Animated.timing(slash1Opacity, { toValue: 0, duration: 140, useNativeDriver: true }),
        ]),
        // Slash Arc 2 (counter X-slash)
        Animated.sequence([
          Animated.delay(140),
          Animated.timing(slash2Opacity, { toValue: 1, duration: 70, useNativeDriver: true }),
          Animated.delay(130),
          Animated.timing(slash2Opacity, { toValue: 0, duration: 130, useNativeDriver: true }),
        ]),
        // White Impact Flash
        Animated.sequence([
          Animated.timing(flashOpacity, { toValue: 0.85, duration: 45, useNativeDriver: true }),
          Animated.timing(flashOpacity, { toValue: 0, duration: 95, useNativeDriver: true }),
          Animated.delay(40),
          Animated.timing(flashOpacity, { toValue: 0.65, duration: 45, useNativeDriver: true }),
          Animated.timing(flashOpacity, { toValue: 0, duration: 110, useNativeDriver: true }),
        ]),
        // Arena & Target Shake
        Animated.sequence([
          Animated.timing(arenaShake, { toValue: -7, duration: 40, useNativeDriver: true }),
          Animated.timing(arenaShake, { toValue: 8, duration: 40, useNativeDriver: true }),
          Animated.timing(arenaShake, { toValue: -6, duration: 40, useNativeDriver: true }),
          Animated.timing(arenaShake, { toValue: 6, duration: 40, useNativeDriver: true }),
          Animated.timing(arenaShake, { toValue: 0, duration: 50, useNativeDriver: true }),
        ]),
        Animated.sequence([
          Animated.timing(targetShake, { toValue: 12, duration: 45, useNativeDriver: true }),
          Animated.timing(targetShake, { toValue: -10, duration: 45, useNativeDriver: true }),
          Animated.timing(targetShake, { toValue: 12, duration: 45, useNativeDriver: true }),
          Animated.timing(targetShake, { toValue: 0, duration: 55, useNativeDriver: true }),
          Animated.timing(targetOpacity, { toValue: 0, duration: 260, useNativeDriver: true }),
        ]),
        // Bouncing CRITICAL! Damage Popup
        Animated.sequence([
          Animated.delay(60),
          Animated.parallel([
            Animated.timing(dmgOpacity, { toValue: 1, duration: 80, useNativeDriver: true }),
            Animated.timing(dmgY, {
              toValue: -30,
              duration: 240,
              easing: Easing.out(Easing.back(1.8)),
              useNativeDriver: true,
            }),
          ]),
          Animated.delay(450),
          Animated.timing(dmgOpacity, { toValue: 0, duration: 220, useNativeDriver: true }),
        ]),
      ]),
      // 4. Leap back to starting spot
      Animated.parallel([
        Animated.timing(heroX, {
          toValue: 0,
          duration: 300,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.timing(heroY, { toValue: -26, duration: 150, useNativeDriver: true }),
          Animated.timing(heroY, { toValue: 0, duration: 150, useNativeDriver: true }),
        ]),
      ]),
      // 5. Chrono Trigger Double Victory Hop!
      Animated.sequence([
        Animated.timing(heroY, { toValue: -16, duration: 110, useNativeDriver: true }),
        Animated.timing(heroY, { toValue: 0, duration: 110, useNativeDriver: true }),
        Animated.timing(heroY, { toValue: -12, duration: 100, useNativeDriver: true }),
        Animated.timing(heroY, { toValue: 0, duration: 100, useNativeDriver: true }),
      ]),
    ]).start();

    timers.push(
      setTimeout(() => {
        pulseHaptic(true);
        setHpPct(42);
      }, 520)
    );
    timers.push(
      setTimeout(() => {
        pulseHaptic(true);
        setHpPct(0);
      }, 690)
    );
    timers.push(
      setTimeout(() => {
        setShowVictory(true);
        pulseHaptic(false);
        Animated.parallel([
          Animated.timing(victoryOpacity, { toValue: 1, duration: 160, useNativeDriver: true }),
          Animated.spring(victoryScale, { toValue: 1, friction: 6, useNativeDriver: true }),
        ]).start();
      }, 1180)
    );

    return () => {
      timers.forEach(clearTimeout);
    };
  }, [battle, playCount, dashDist]);

  if (!battle) return null;

  const tech = CLASS_TECH_DEFS[battle.heroClass] || CLASS_TECH_DEFS.warrior;

  return (
    <Modal visible={Boolean(battle)} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.window}>
          {/* Top Chrono Trigger SNES Blue-Silver Tech Header */}
          <View style={styles.ctDialog}>
            <Text style={styles.techKicker}>⚔️ TECH ACTIVATED • 16-BIT VICTORY</Text>
            <Text style={[styles.techTitle, { color: tech.primary }]}>
              {battle.heroName} uses <Text style={styles.techHighlight}>« {tech.tech} »</Text>!
            </Text>
          </View>

          {/* 16-Bit Battle Arena Stage */}
          <Animated.View
            style={[styles.arena, { transform: [{ translateX: arenaShake }] }]}
          >
            {/* Starry Sky Dots */}
            <View style={styles.starDot1} />
            <View style={styles.starDot2} />
            <View style={styles.starDot3} />
            <View style={styles.starDot4} />

            {/* Perspective Pixel Battle Floor */}
            <View style={styles.battleFloor}>
              <View style={styles.floorHorizonLine} />
              <View style={styles.floorGridRow} />
              <View style={styles.floorGridRow} />
              <View style={styles.floorGridRow} />
            </View>

            {/* White Impact Flash */}
            <Animated.View
              pointerEvents="none"
              style={[styles.impactFlash, { opacity: flashOpacity }]}
            />

            {/* LEFT: USER 16-BIT HERO AVATAR */}
            <Animated.View
              style={[
                styles.heroFighter,
                { transform: [{ translateX: heroX }, { translateY: heroY }] },
              ]}
            >
              <PixelHeroSprite
                rpgClass={battle.heroClass}
                size={104}
                showPedestal={false}
                showAura={false}
              />
              <View style={styles.groundShadow} />
            </Animated.View>

            {/* RIGHT: QUEST 16-BIT AVATAR TARGET */}
            <View style={styles.targetContainer}>
              <View style={styles.targetHud}>
                <Text style={styles.targetName} numberOfLines={1}>
                  {battle.taskTitle}
                </Text>
                <View style={styles.hpTrack}>
                  <View style={[styles.hpFill, { width: `${hpPct}%` }]} />
                </View>
              </View>

              <View style={styles.targetBody}>
                <Animated.View
                  style={{
                    opacity: targetOpacity,
                    transform: [{ translateX: targetShake }],
                  }}
                >
                  <PixelQuestIcon iconKey={battle.taskIcon} size={88} />
                </Animated.View>

                {/* Diagonal Pixel Sword Slash Arcs */}
                <Animated.View
                  pointerEvents="none"
                  style={[
                    styles.slashLayer,
                    { opacity: slash1Opacity, transform: [{ scale: slash1Scale }] },
                  ]}
                >
                  <PixelSlashArc rpgClass={battle.heroClass} size={126} arc={1} />
                </Animated.View>
                <Animated.View
                  pointerEvents="none"
                  style={[styles.slashLayer, { opacity: slash2Opacity }]}
                >
                  <PixelSlashArc rpgClass={battle.heroClass} size={126} arc={2} />
                </Animated.View>

                {/* Bouncing SNES Damage Popup */}
                <Animated.View
                  pointerEvents="none"
                  style={[
                    styles.dmgPopup,
                    { opacity: dmgOpacity, transform: [{ translateY: dmgY }] },
                  ]}
                >
                  <Text style={styles.dmgCrit}>CRITICAL!</Text>
                  <Text style={styles.dmgNum}>{battle.damage.toLocaleString()}!</Text>
                </Animated.View>
              </View>

              <Animated.View
                style={[styles.groundShadow, { opacity: targetOpacity, width: 72 }]}
              />
            </View>

            {/* Victory Stamp */}
            {showVictory && (
              <Animated.View
                pointerEvents="none"
                style={[
                  styles.victoryBanner,
                  { opacity: victoryOpacity, transform: [{ scale: victoryScale }] },
                ]}
              >
                <Text style={styles.victoryStamp}>★ QUEST VANQUISHED! ★</Text>
              </Animated.View>
            )}
          </Animated.View>

          {/* Bottom Chrono Trigger ATB Party Bar + Rewards */}
          <View style={styles.ctDialog}>
            <View style={styles.bottomTopRow}>
              <View style={styles.partySlot}>
                <PixelPortrait iconKey={battle.heroAvatar} size={42} />
                <View>
                  <Text style={styles.partyName}>
                    {battle.heroName}{' '}
                    <Text style={styles.partyLv}>LV.{battle.heroLevel}</Text>
                  </Text>
                  <View style={styles.atbRow}>
                    <Text style={styles.atbLabel}>ATB</Text>
                    <View style={styles.atbTrack}>
                      <View style={styles.atbFill} />
                    </View>
                    <Text style={styles.atbMax}>MAX</Text>
                  </View>
                </View>
              </View>

              <View style={styles.rewardsRow}>
                {battle.rewardXp > 0 && (
                  <View style={[styles.rewardChip, styles.xpChip]}>
                    <Text style={styles.xpChipText}>+{battle.rewardXp} XP ⭐</Text>
                  </View>
                )}
                {battle.rewardDiamonds > 0 && (
                  <View style={[styles.rewardChip, styles.gemChip]}>
                    <Text style={styles.gemChipText}>+{battle.rewardDiamonds} 💎</Text>
                  </View>
                )}
                {battle.streakCount > 0 && (
                  <View style={[styles.rewardChip, styles.streakChip]}>
                    <Text style={styles.streakChipText}>🔥 {battle.streakCount}d</Text>
                  </View>
                )}
              </View>
            </View>

            <View style={styles.actionRow}>
              <TouchableOpacity
                style={styles.replayBtn}
                onPress={() => setPlayCount((c) => c + 1)}
                activeOpacity={0.8}
              >
                <Text style={styles.replayBtnText}>🔁 Replay Slash</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.claimBtn}
                onPress={onClose}
                activeOpacity={0.8}
              >
                <Text style={styles.claimBtnText}>⚔️ Claim Victory</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(4, 7, 18, 0.90)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  window: {
    width: '100%',
    maxWidth: 520,
    gap: 10,
  },
  ctDialog: {
    backgroundColor: COLORS.ctBlueMid,
    borderWidth: 3,
    borderColor: COLORS.ctBorder,
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  techKicker: {
    fontFamily: FONT_PIXEL,
    fontSize: 9,
    color: '#93c5fd',
    textAlign: 'center',
    letterSpacing: 1,
    marginBottom: 4,
  },
  techTitle: {
    fontFamily: FONT_PIXEL,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
    color: '#ffffff',
  },
  techHighlight: {
    color: COLORS.gold,
  },
  arena: {
    height: 260,
    borderWidth: 3,
    borderColor: '#cbd5e1',
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: '#0c1330',
    position: 'relative',
  },
  starDot1: {
    position: 'absolute',
    top: 22,
    left: '18%',
    width: 3,
    height: 3,
    backgroundColor: '#fff',
  },
  starDot2: {
    position: 'absolute',
    top: 44,
    left: '48%',
    width: 3,
    height: 3,
    backgroundColor: '#fde047',
  },
  starDot3: {
    position: 'absolute',
    top: 26,
    right: '22%',
    width: 3,
    height: 3,
    backgroundColor: '#67e8f9',
  },
  starDot4: {
    position: 'absolute',
    top: 62,
    right: '36%',
    width: 2,
    height: 2,
    backgroundColor: '#93c5fd',
  },
  battleFloor: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '45%',
    backgroundColor: '#131d40',
    justifyContent: 'space-between',
  },
  floorHorizonLine: {
    height: 2,
    backgroundColor: '#60a5fa',
  },
  floorGridRow: {
    height: 1,
    backgroundColor: 'rgba(96, 165, 250, 0.22)',
  },
  impactFlash: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#ffffff',
    zIndex: 25,
  },
  heroFighter: {
    position: 'absolute',
    left: '10%',
    bottom: 24,
    alignItems: 'center',
    zIndex: 12,
  },
  groundShadow: {
    width: 78,
    height: 12,
    borderRadius: 99,
    backgroundColor: 'rgba(2, 4, 14, 0.75)',
    marginTop: -6,
  },
  targetContainer: {
    position: 'absolute',
    right: '8%',
    bottom: 26,
    width: 150,
    alignItems: 'center',
    zIndex: 10,
  },
  targetHud: {
    width: '100%',
    marginBottom: 10,
    alignItems: 'center',
  },
  targetName: {
    fontFamily: FONT_PIXEL,
    fontSize: 9,
    color: '#fde047',
    marginBottom: 4,
  },
  hpTrack: {
    width: '100%',
    height: 10,
    backgroundColor: '#1a0b16',
    borderWidth: 2,
    borderColor: '#e2e8f0',
    borderRadius: 3,
    overflow: 'hidden',
  },
  hpFill: {
    height: '100%',
    backgroundColor: '#ef4444',
  },
  targetBody: {
    width: 112,
    height: 112,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  slashLayer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 18,
  },
  dmgPopup: {
    position: 'absolute',
    top: -10,
    alignItems: 'center',
    zIndex: 20,
  },
  dmgCrit: {
    fontFamily: FONT_PIXEL,
    fontSize: 10,
    color: '#38bdf8',
    fontWeight: '700',
  },
  dmgNum: {
    fontFamily: FONT_PIXEL,
    fontSize: 22,
    color: '#fde047',
    fontWeight: '900',
  },
  victoryBanner: {
    position: 'absolute',
    right: 16,
    top: '44%',
    backgroundColor: 'rgba(9, 19, 54, 0.94)',
    borderWidth: 2,
    borderColor: COLORS.gold,
    borderRadius: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    zIndex: 22,
  },
  victoryStamp: {
    fontFamily: FONT_PIXEL,
    fontSize: 11,
    color: COLORS.gold,
    fontWeight: '700',
  },
  bottomTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 12,
  },
  partySlot: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  partyName: {
    fontFamily: FONT_PIXEL,
    fontSize: 11,
    color: '#ffffff',
    fontWeight: '700',
  },
  partyLv: {
    color: COLORS.gold,
  },
  atbRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  atbLabel: {
    fontFamily: FONT_PIXEL,
    fontSize: 8,
    color: '#93c5fd',
  },
  atbTrack: {
    width: 72,
    height: 7,
    backgroundColor: '#050a1a',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 2,
    overflow: 'hidden',
  },
  atbFill: {
    width: '100%',
    height: '100%',
    backgroundColor: '#4ade80',
  },
  atbMax: {
    fontFamily: FONT_PIXEL,
    fontSize: 8,
    color: '#4ade80',
  },
  rewardsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  rewardChip: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 5,
    borderWidth: 1.5,
  },
  xpChip: {
    backgroundColor: 'rgba(255,215,0,0.16)',
    borderColor: COLORS.gold,
  },
  xpChipText: {
    fontFamily: FONT_PIXEL,
    fontSize: 9,
    color: '#fde047',
    fontWeight: '700',
  },
  gemChip: {
    backgroundColor: 'rgba(0,229,255,0.16)',
    borderColor: COLORS.cyanBright,
  },
  gemChipText: {
    fontFamily: FONT_PIXEL,
    fontSize: 9,
    color: '#67e8f9',
    fontWeight: '700',
  },
  streakChip: {
    backgroundColor: 'rgba(255,107,53,0.18)',
    borderColor: COLORS.orange,
  },
  streakChipText: {
    fontFamily: FONT_PIXEL,
    fontSize: 9,
    color: '#fdba74',
    fontWeight: '700',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  replayBtn: {
    flex: 1,
    backgroundColor: '#1e3a8a',
    borderWidth: 2,
    borderColor: '#60a5fa',
    borderRadius: 8,
    paddingVertical: 11,
    alignItems: 'center',
  },
  replayBtnText: {
    fontFamily: FONT_PIXEL,
    fontSize: 11,
    color: '#e0f2fe',
    fontWeight: '700',
  },
  claimBtn: {
    flex: 1.4,
    backgroundColor: '#b47d12',
    borderWidth: 2,
    borderColor: COLORS.gold,
    borderRadius: 8,
    paddingVertical: 11,
    alignItems: 'center',
  },
  claimBtnText: {
    fontFamily: FONT_PIXEL,
    fontSize: 11,
    color: '#fffef5',
    fontWeight: '700',
  },
});
