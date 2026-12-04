import { router } from 'expo-router';
import { type ComponentRef, useRef } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CHAPTER_SIZE, chapterName } from '@/levels/chapters';
import { LEVELS } from '@/levels/levels';
import { highestUnlocked, totalStars } from '@/progress/progress';
import { useProgress } from '@/progress/store';
import { CoinBadge } from '@/ui/CoinBadge';
import { colors } from '@/ui/theme';

const NODE = 64;
const STEP = 96; // vertical distance between levels
const CHAPTER_GAP = 56; // extra space above each group of ten, for its name

/** Winding path of level nodes. Won levels show their stars; the next level is highlighted. */
export default function MapScreen() {
  const progress = useProgress();
  const { width } = useWindowDimensions();
  const current = highestUnlocked(progress, LEVELS.length);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);

  const mapWidth = Math.min(width, 460);
  const amp = (mapWidth - NODE) / 2 - 36;
  const pos = (i: number) => ({ x: mapWidth / 2 + amp * Math.sin(i * 0.9) - NODE / 2, y: 40 + i * STEP + Math.floor(i / CHAPTER_SIZE) * CHAPTER_GAP + CHAPTER_GAP });

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={12} accessibilityLabel="Geri">
          <Text style={styles.back}>‹</Text>
        </Pressable>
        <Text style={styles.title}>Bölümler</Text>
        <CoinBadge coins={progress.coins} />
      </View>
      <Text style={styles.stars}>
        ★ {totalStars(progress)} / {LEVELS.length * 3}
      </Text>

      <ScrollView
        ref={scroll}
        contentContainerStyle={{ width: mapWidth, height: 80 + LEVELS.length * STEP + Math.ceil(LEVELS.length / CHAPTER_SIZE) * CHAPTER_GAP, alignSelf: 'center' }}
        onContentSizeChange={() => scroll.current?.scrollTo({ y: Math.max(0, pos(current - 1).y - 200), animated: false })}>
        {LEVELS.slice(1).map((l, i) => {
          const a = pos(i);
          const b = pos(i + 1);
          const len = Math.hypot(b.x - a.x, b.y - a.y);
          return (
            <View
              key={`link-${l.id}`}
              style={[
                styles.link,
                {
                  left: (a.x + b.x) / 2 + NODE / 2 - len / 2,
                  top: (a.y + b.y) / 2 + NODE / 2 - 3,
                  width: len,
                  transform: [{ rotate: `${Math.atan2(b.y - a.y, b.x - a.x)}rad` }],
                  opacity: l.id <= current ? 1 : 0.35,
                },
              ]}
            />
          );
        })}
        {LEVELS.filter((_, i) => i % CHAPTER_SIZE === 0).map((l, ch) => (
          <View key={`chapter-${ch}`} style={[styles.chapter, { top: pos(ch * CHAPTER_SIZE).y - CHAPTER_GAP + 4 }]}>
            <Text style={styles.chapterText}>
              {chapterName(ch)} · {l.id}–{Math.min(l.id + CHAPTER_SIZE - 1, LEVELS.length)}
            </Text>
          </View>
        ))}
        {LEVELS.map((l, i) => {
          const p = pos(i);
          const rec = progress.levels[l.id];
          const locked = l.id > current;
          const isCurrent = l.id === current;
          return (
            <Pressable
              key={l.id}
              disabled={locked}
              onPress={() => router.push({ pathname: '/game/[level]', params: { level: String(l.id) } })}
              accessibilityRole="button"
              accessibilityLabel={locked ? `Bölüm ${l.id}, kilitli` : `Bölüm ${l.id}${rec ? `, ${rec.stars} yıldız` : ''}`}
              style={[styles.nodeWrap, { left: p.x, top: p.y }]}>
              <View style={[styles.node, rec && styles.nodeDone, isCurrent && styles.nodeCurrent, locked && styles.nodeLocked]}>
                <Text style={[styles.nodeText, locked && { color: colors.muted }]}>{locked ? '🔒' : l.id}</Text>
              </View>
              <Text style={styles.nodeStars}>{rec ? '★'.repeat(rec.stars) + '☆'.repeat(3 - rec.stars) : ' '}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 4,
    width: '100%',
    maxWidth: 460,
    alignSelf: 'center',
  },
  back: { fontSize: 40, color: colors.text, lineHeight: 42, width: 40 },
  title: { fontSize: 22, fontWeight: '800', color: colors.text },
  stars: { color: colors.accent, fontSize: 16, fontWeight: '700', textAlign: 'center', marginVertical: 6 },
  chapter: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  chapterText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '800',
    backgroundColor: colors.panel,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 14,
    overflow: 'hidden',
  },
  link: { position: 'absolute', height: 6, borderRadius: 3, backgroundColor: colors.panel },
  nodeWrap: { position: 'absolute', width: NODE, alignItems: 'center' },
  node: {
    width: NODE,
    height: NODE,
    borderRadius: NODE / 2,
    backgroundColor: colors.panel,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: colors.panel,
  },
  nodeDone: { backgroundColor: colors.tile, borderColor: colors.tileShadow },
  nodeCurrent: { backgroundColor: colors.accent, borderColor: '#fff3d6', transform: [{ scale: 1.12 }] },
  nodeLocked: { backgroundColor: colors.locked, borderColor: colors.locked },
  nodeText: { fontSize: 22, fontWeight: '800', color: colors.tileText },
  nodeStars: { color: colors.accent, fontSize: 14, marginTop: 2, letterSpacing: 1 },
});
