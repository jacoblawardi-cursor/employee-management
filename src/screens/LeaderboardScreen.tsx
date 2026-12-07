import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { PixelPortrait } from '../components/PixelArt';
import { useApp } from '../context/AppContext';
import { COLORS, FONT_PIXEL, FONT_TITLE } from '../theme';
import { computeLevelFromXp } from '../types';

export const LeaderboardScreen: React.FC = () => {
  const { users, currentUser } = useApp();
  const sorted = [...users].sort((a, b) => b.xp - a.xp);
  const top3 = [sorted[1], sorted[0], sorted[2]].filter(Boolean);

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <Text style={styles.title}>🏆 Hall of Legends</Text>
      <Text style={styles.sub}>Top guild heroes ranked by total XP earned from Daily Tasks.</Text>

      {/* Top 3 Podium */}
      <View style={styles.podiumRow}>
        {top3.map((hero) => {
          const rankIdx = sorted.findIndex((u) => u.id === hero.id);
          const isFirst = rankIdx === 0;
          const medal = rankIdx === 0 ? '🥇' : rankIdx === 1 ? '🥈' : '🥉';
          const lvl = computeLevelFromXp(hero.xp);

          return (
            <View
              key={hero.id}
              style={[styles.podiumCard, isFirst && styles.podiumCardGold]}
            >
              <Text style={styles.medal}>{medal}</Text>
              <PixelPortrait iconKey={hero.avatar} size={isFirst ? 60 : 48} />
              <Text style={styles.podiumName} numberOfLines={1}>
                {hero.displayName}
              </Text>
              <Text style={styles.podiumLvl}>Lv.{lvl.level}</Text>
              <Text style={styles.podiumXp}>{hero.xp.toLocaleString()} XP</Text>
            </View>
          );
        })}
      </View>

      {/* Full Roster Rankings */}
      <View style={styles.listCard}>
        {sorted.map((hero, idx) => {
          const isMe = currentUser?.id === hero.id;
          const lvl = computeLevelFromXp(hero.xp);
          return (
            <View key={hero.id} style={[styles.row, isMe && styles.rowMe]}>
              <Text style={styles.rankNum}>#{idx + 1}</Text>
              <PixelPortrait iconKey={hero.avatar} size={36} />
              <View style={{ flex: 1 }}>
                <Text style={styles.rowName}>
                  {hero.displayName} {isMe ? '(YOU)' : ''}
                </Text>
                <Text style={styles.rowMeta}>
                  Lv.{lvl.level} • {hero.jobClass} • 🔥 {hero.streak}d
                </Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={styles.rowXp}>{hero.xp.toLocaleString()} XP</Text>
                <Text style={styles.rowGems}>💎 {hero.diamonds.toLocaleString()}</Text>
              </View>
            </View>
          );
        })}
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
  sub: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: -8,
  },
  podiumRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  podiumCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 10,
    alignItems: 'center',
    gap: 4,
  },
  podiumCardGold: {
    borderColor: COLORS.gold,
    backgroundColor: '#1f180b',
    paddingVertical: 16,
  },
  medal: {
    fontSize: 18,
  },
  podiumName: {
    fontSize: 11,
    color: COLORS.text,
    fontWeight: '700',
    marginTop: 4,
  },
  podiumLvl: {
    fontFamily: FONT_PIXEL,
    fontSize: 8,
    color: COLORS.cyan,
  },
  podiumXp: {
    fontFamily: FONT_PIXEL,
    fontSize: 9,
    color: COLORS.gold,
    fontWeight: '700',
  },
  listCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 12,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1b243f',
  },
  rowMe: {
    backgroundColor: 'rgba(56, 189, 248, 0.12)',
  },
  rankNum: {
    fontFamily: FONT_PIXEL,
    fontSize: 11,
    color: COLORS.gold,
    width: 28,
    textAlign: 'center',
  },
  rowName: {
    fontSize: 14,
    color: COLORS.text,
    fontWeight: '700',
  },
  rowMeta: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  rowXp: {
    fontFamily: FONT_PIXEL,
    fontSize: 10,
    color: COLORS.gold,
    fontWeight: '700',
  },
  rowGems: {
    fontSize: 11,
    color: COLORS.cyanBright,
    marginTop: 2,
  },
});
