import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Svg, { G, Rect } from 'react-native-svg';
import {
  CLASS_TECH_DEFS,
  PORTRAIT_DEFS,
  PixelIconDef,
  QUEST_ICON_DEFS,
  SLASH_ARC_1,
  SLASH_ARC_2,
  SPRITE_DEFS,
} from '../data/pixelData';
import { COLORS, FONT_PIXEL } from '../theme';
import { AvatarKey, PortraitKey, QuestIconKey, RpgClass } from '../types';

interface RleRect {
  x: number;
  y: number;
  w: number;
  fill: string;
}

function rowsToRleRects(
  rows: string[],
  palette: Record<string, string>,
  ox = 0,
  oy = 0
): RleRect[] {
  const rects: RleRect[] = [];
  for (let y = 0; y < rows.length; y++) {
    const row = rows[y];
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      const fill = palette[ch];
      if (!fill || ch === '.' || ch === ' ') {
        x++;
        continue;
      }
      let run = 1;
      while (x + run < row.length && row[x + run] === ch) {
        run++;
      }
      rects.push({ x: x + ox, y: y + oy, w: run, fill });
      x += run;
    }
  }
  return rects;
}

function getFramedDef(key: AvatarKey): PixelIconDef {
  if (key in PORTRAIT_DEFS) {
    return PORTRAIT_DEFS[key as PortraitKey];
  }
  if (key in QUEST_ICON_DEFS) {
    return QUEST_ICON_DEFS[key as QuestIconKey];
  }
  return PORTRAIT_DEFS.crono;
}

interface FramedIconProps {
  iconKey: AvatarKey;
  size?: number;
}

export const PixelPortrait: React.FC<FramedIconProps> = React.memo(({ iconKey, size = 44 }) => {
  const def = getFramedDef(iconKey);
  const rects = useMemo(() => rowsToRleRects(def.rows, def.palette, 1, 1), [def]);

  return (
    <Svg width={size} height={size} viewBox="0 0 18 18">
      <Rect x={1} y={1} width={16} height={16} fill={def.bg1} />
      <Rect x={1} y={9} width={16} height={8} fill={def.bg2} />
      <Rect x={2} y={8} width={2} height={1} fill={def.bg2} />
      <Rect x={6} y={8} width={2} height={1} fill={def.bg2} />
      <Rect x={10} y={8} width={2} height={1} fill={def.bg2} />
      <Rect x={14} y={8} width={2} height={1} fill={def.bg2} />
      <Rect x={2} y={2} width={1} height={1} fill="#ffffff" fillOpacity={0.22} />
      <Rect x={15} y={2} width={1} height={1} fill="#ffffff" fillOpacity={0.16} />
      {rects.map((r, i) => (
        <Rect key={i} x={r.x} y={r.y} width={r.w} height={1} fill={r.fill} />
      ))}
      <Rect x={1} y={0} width={16} height={1} fill={def.border} />
      <Rect x={1} y={17} width={16} height={1} fill={def.border} />
      <Rect x={0} y={1} width={1} height={16} fill={def.border} />
      <Rect x={17} y={1} width={1} height={16} fill={def.border} />
      <Rect x={0} y={0} width={1} height={1} fill="#181224" />
      <Rect x={17} y={0} width={1} height={1} fill="#181224" />
      <Rect x={0} y={17} width={1} height={1} fill="#181224" />
      <Rect x={17} y={17} width={1} height={1} fill="#181224" />
    </Svg>
  );
});

export const PixelQuestIcon: React.FC<{ iconKey: QuestIconKey; size?: number }> = React.memo(
  ({ iconKey, size = 40 }) => <PixelPortrait iconKey={iconKey} size={size} />
);

interface PixelHeroSpriteProps {
  rpgClass: RpgClass;
  size?: number;
  showPedestal?: boolean;
  showAura?: boolean;
  flipped?: boolean;
  hopOffset?: number;
}

export const PixelHeroSprite: React.FC<PixelHeroSpriteProps> = React.memo(
  ({
    rpgClass,
    size = 180,
    showPedestal = true,
    showAura = true,
    flipped = false,
    hopOffset = 0,
  }) => {
    const [frame, setFrame] = useState<0 | 1>(0);

    useEffect(() => {
      const id = setInterval(() => {
        setFrame((f) => (f === 0 ? 1 : 0));
      }, 420);
      return () => clearInterval(id);
    }, []);

    const def = SPRITE_DEFS[rpgClass] || SPRITE_DEFS.warrior;
    const ox = showPedestal ? 6 : 0;
    const oy = showPedestal ? 4 : 0;
    const f1 = useMemo(() => rowsToRleRects(def.frame1, def.palette, ox, oy), [def, ox, oy]);
    const f2 = useMemo(() => rowsToRleRects(def.frame2, def.palette, ox, oy), [def, ox, oy]);
    const activeRects = frame === 0 ? f1 : f2;

    const vbW = showPedestal ? 44 : 32;
    const vbH = showPedestal ? 50 : 38;
    const height = Math.round(size * (vbH / vbW));

    const spriteTransform = flipped
      ? `translate(${vbW}, ${-hopOffset}) scale(-1, 1)`
      : `translate(0, ${-hopOffset})`;

    return (
      <Svg width={size} height={height} viewBox={`0 0 ${vbW} ${vbH}`}>
        {showPedestal && (
          <G>
            <Rect x={6} y={42} width={32} height={4} fill="#0d111a" />
            <Rect x={9} y={46} width={26} height={2} fill="#07090f" />
            <Rect x={7} y={40} width={30} height={3} fill="#1e293b" />
            <Rect x={10} y={38} width={24} height={3} fill="#283548" />
            <Rect x={13} y={37} width={18} height={2} fill="#334155" />
            <Rect x={10} y={38} width={24} height={1} fill="#475569" />
            <Rect x={14} y={39} width={16} height={2} fill="#0b0f19" fillOpacity={0.82} />
            {showAura && (
              <G opacity={frame === 0 ? 1 : 0.55}>
                <Rect x={8} y={41} width={2} height={1} fill={def.rune_color} />
                <Rect x={12} y={42} width={2} height={1} fill={def.aura_secondary} />
                <Rect x={17} y={43} width={3} height={1} fill={def.rune_color} />
                <Rect x={24} y={43} width={3} height={1} fill={def.rune_color} />
                <Rect x={30} y={42} width={2} height={1} fill={def.aura_secondary} />
                <Rect x={34} y={41} width={2} height={1} fill={def.rune_color} />
                <Rect x={11} y={39} width={1} height={1} fill={def.aura_primary} />
                <Rect x={32} y={39} width={1} height={1} fill={def.aura_primary} />
              </G>
            )}
          </G>
        )}

        {showPedestal && showAura && (
          <G>
            <Rect x={4} y={frame === 0 ? 16 : 14} width={1} height={3} fill={def.aura_primary} />
            <Rect x={3} y={frame === 0 ? 17 : 15} width={3} height={1} fill={def.aura_primary} />
            <Rect x={4} y={frame === 0 ? 17 : 15} width={1} height={1} fill="#ffffff" />

            <Rect x={38} y={frame === 0 ? 11 : 13} width={1} height={3} fill={def.aura_secondary} />
            <Rect x={37} y={frame === 0 ? 12 : 14} width={3} height={1} fill={def.aura_secondary} />
            <Rect x={38} y={frame === 0 ? 12 : 14} width={1} height={1} fill="#ffffff" />

            <Rect x={8} y={frame === 0 ? 31 : 28} width={1} height={1} fill={def.aura_primary} />
            <Rect x={35} y={frame === 0 ? 27 : 24} width={1} height={1} fill={def.aura_secondary} />
            <Rect x={11} y={frame === 0 ? 9 : 7} width={1} height={1} fill="#ffffff" />
          </G>
        )}

        <G transform={spriteTransform}>
          {activeRects.map((r, i) => (
            <Rect key={i} x={r.x} y={r.y} width={r.w} height={1} fill={r.fill} />
          ))}
        </G>
      </Svg>
    );
  }
);

export const PixelSlashArc: React.FC<{
  rpgClass: RpgClass;
  size?: number;
  arc?: 1 | 2;
}> = React.memo(({ rpgClass, size = 140, arc = 1 }) => {
  const tech = CLASS_TECH_DEFS[rpgClass] || CLASS_TECH_DEFS.warrior;
  const pal = useMemo(
    () => ({ w: tech.primary, c: tech.trail, b: tech.edge }),
    [tech]
  );
  const rects = useMemo(
    () => rowsToRleRects(arc === 1 ? SLASH_ARC_1 : SLASH_ARC_2, pal),
    [arc, pal]
  );

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {rects.map((r, i) => (
        <Rect key={i} x={r.x} y={r.y} width={r.w} height={1} fill={r.fill} />
      ))}
    </Svg>
  );
});

export const QUEST_ICON_LIST: { key: QuestIconKey; label: string }[] = (
  Object.keys(QUEST_ICON_DEFS) as QuestIconKey[]
).map((key) => ({ key, label: QUEST_ICON_DEFS[key].label }));

export const PORTRAIT_LIST: { key: PortraitKey; label: string }[] = (
  Object.keys(PORTRAIT_DEFS) as PortraitKey[]
).map((key) => ({ key, label: PORTRAIT_DEFS[key].label }));

interface QuestIconPickerProps {
  value: QuestIconKey | '';
  onChange: (val: QuestIconKey | '') => void;
  compact?: boolean;
}

export const QuestIconPicker: React.FC<QuestIconPickerProps> = ({
  value,
  onChange,
  compact = false,
}) => {
  const sz = compact ? 30 : 38;
  return (
    <View style={[styles.pickerGrid, compact && styles.pickerGridCompact]}>
      <TouchableOpacity
        style={[
          styles.pickerItem,
          compact && styles.pickerItemCompact,
          value === '' && styles.pickerItemActive,
        ]}
        onPress={() => onChange('')}
        activeOpacity={0.75}
      >
        <View style={[styles.autoBox, { width: sz, height: sz }]}>
          <Text style={styles.autoText}>AUTO</Text>
        </View>
        {!compact && (
          <Text style={styles.pickerLabel} numberOfLines={1}>
            Default
          </Text>
        )}
      </TouchableOpacity>
      {QUEST_ICON_LIST.map((item) => {
        const active = value === item.key;
        return (
          <TouchableOpacity
            key={item.key}
            style={[
              styles.pickerItem,
              compact && styles.pickerItemCompact,
              active && styles.pickerItemActive,
            ]}
            onPress={() => onChange(item.key)}
            activeOpacity={0.75}
          >
            <PixelQuestIcon iconKey={item.key} size={sz} />
            {!compact && (
              <Text style={styles.pickerLabel} numberOfLines={1}>
                {item.label}
              </Text>
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

interface AvatarPickerProps {
  value: AvatarKey;
  onChange: (val: AvatarKey) => void;
  includeQuestIcons?: boolean;
}

export const AvatarPicker: React.FC<AvatarPickerProps> = ({
  value,
  onChange,
  includeQuestIcons = false,
}) => {
  const list: { key: AvatarKey; label: string }[] = includeQuestIcons
    ? [...PORTRAIT_LIST, ...QUEST_ICON_LIST]
    : PORTRAIT_LIST;

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.avatarScroll}
    >
      {list.map((item) => {
        const active = value === item.key;
        return (
          <TouchableOpacity
            key={item.key}
            style={[styles.avatarCard, active && styles.pickerItemActive]}
            onPress={() => onChange(item.key)}
            activeOpacity={0.75}
          >
            <PixelPortrait iconKey={item.key} size={46} />
            <Text style={styles.avatarLabel} numberOfLines={1}>
              {item.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  pickerGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    backgroundColor: '#090e1c',
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 10,
    padding: 8,
  },
  pickerGridCompact: {
    gap: 6,
    padding: 6,
  },
  pickerItem: {
    width: 72,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    paddingHorizontal: 4,
    borderRadius: 8,
    backgroundColor: '#131a30',
    borderWidth: 2,
    borderColor: '#25314d',
  },
  pickerItemCompact: {
    width: 44,
    paddingVertical: 5,
    paddingHorizontal: 5,
  },
  pickerItemActive: {
    borderColor: COLORS.gold,
    backgroundColor: 'rgba(255, 215, 0, 0.18)',
  },
  pickerLabel: {
    marginTop: 4,
    fontSize: 9,
    color: '#cbd5e1',
    fontWeight: '700',
    textAlign: 'center',
  },
  autoBox: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#64748b',
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0e1424',
  },
  autoText: {
    fontFamily: FONT_PIXEL,
    fontSize: 8,
    color: '#94a3b8',
    fontWeight: '700',
  },
  avatarScroll: {
    gap: 8,
    paddingVertical: 4,
  },
  avatarCard: {
    width: 82,
    alignItems: 'center',
    padding: 8,
    borderRadius: 10,
    backgroundColor: '#131a30',
    borderWidth: 2,
    borderColor: '#25314d',
  },
  avatarLabel: {
    marginTop: 5,
    fontSize: 9,
    color: '#e2e8f0',
    fontWeight: '700',
    textAlign: 'center',
  },
});
