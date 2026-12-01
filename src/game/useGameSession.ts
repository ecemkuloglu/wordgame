import * as Haptics from 'expo-haptics';
import { useCallback, useMemo, useRef, useState } from 'react';

import type { LevelDef, Pos } from '@/engine';
import { EXTRA_MOVES, type Helper } from '@/progress/progress';
import { useProgress } from '@/progress/store';
import { getCommonWords, getTrie } from './dictionary';
import {
  type Session,
  addMoves,
  currentWord,
  dragTo,
  isCurrentWordValid,
  newSession,
  release,
  shuffleBoard,
  showHint,
} from './session';

const hapticsOn = () => useProgress.getState().settings.haptics;

/** React wrapper around the pure session functions: haptics, saving wins, paying for helpers. */
export function useGameSession(level: LevelDef) {
  const trie = useMemo(() => getTrie(), []);
  const [session, setSession] = useState<Session>(() => newSession(level, trie));
  /** Coins earned by the last win, for the win screen. */
  const [coinsEarned, setCoinsEarned] = useState(0);
  // Gesture callbacks fire faster than React re-renders, so keep the latest session in a ref.
  const ref = useRef(session);
  const commit = (next: Session) => {
    ref.current = next;
    setSession(next);
  };

  const onDragTo = useCallback((pos: Pos) => {
    const next = dragTo(ref.current, pos);
    if (next === ref.current) return;
    if (next.path.length > ref.current.path.length && hapticsOn()) Haptics.selectionAsync().catch(() => {});
    commit(next);
  }, []);

  const onRelease = useCallback(() => {
    const prev = ref.current;
    const next = release(prev, trie);
    if (next === prev) return;
    if (next.feedback && next.feedbackId !== prev.feedbackId && hapticsOn()) {
      const type =
        next.status === 'lost' || next.feedback.kind === 'rejected'
          ? Haptics.NotificationFeedbackType.Error
          : Haptics.NotificationFeedbackType.Success;
      Haptics.notificationAsync(type).catch(() => {});
    }
    if (next.status === 'won' && prev.status !== 'won' && next.result) {
      setCoinsEarned(useProgress.getState().recordWin(next.level.id, next.result.stars, next.result.finalScore));
    }
    commit(next);
  }, [trie]);

  /** Pay for and apply a helper. Returns false if the player can't afford it. */
  const applyHelper = useCallback(
    (helper: Helper): boolean => {
      const s = ref.current;
      if (helper === 'extraMoves' ? s.status === 'won' : s.status !== 'playing') return false;
      if (!useProgress.getState().spend(helper)) return false;
      if (helper === 'shuffle') commit(shuffleBoard(s, trie));
      if (helper === 'hint') commit(showHint(s, trie, getCommonWords()));
      if (helper === 'extraMoves') commit(addMoves(s, EXTRA_MOVES));
      return true;
    },
    [trie],
  );

  const restart = useCallback(() => {
    setCoinsEarned(0);
    commit(newSession(level, trie));
  }, [level, trie]);

  return {
    session,
    word: currentWord(session),
    wordValid: isCurrentWordValid(session, trie),
    coinsEarned,
    onDragTo,
    onRelease,
    applyHelper,
    restart,
  };
}
