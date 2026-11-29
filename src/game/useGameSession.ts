import * as Haptics from 'expo-haptics';
import { useCallback, useMemo, useRef, useState } from 'react';

import type { LevelDef, Pos } from '@/engine';
import { getTrie } from './dictionary';
import { type Session, currentWord, dragTo, isCurrentWordValid, newSession, release } from './session';

/** React wrapper around the pure session functions, with haptic feedback. */
export function useGameSession(level: LevelDef) {
  const trie = useMemo(() => getTrie(), []);
  const [session, setSession] = useState<Session>(() => newSession(level, trie));
  // Gesture callbacks fire faster than React re-renders, so keep the latest session in a ref.
  const ref = useRef(session);
  const commit = (next: Session) => {
    ref.current = next;
    setSession(next);
  };

  const onDragTo = useCallback((pos: Pos) => {
    const next = dragTo(ref.current, pos);
    if (next === ref.current) return;
    if (next.path.length > ref.current.path.length) Haptics.selectionAsync().catch(() => {});
    commit(next);
  }, []);

  const onRelease = useCallback(() => {
    const next = release(ref.current, trie);
    if (next === ref.current) return;
    if (next.feedback && next.feedbackId !== ref.current.feedbackId) {
      const type =
        next.status === 'lost' || next.feedback.kind === 'rejected'
          ? Haptics.NotificationFeedbackType.Error
          : Haptics.NotificationFeedbackType.Success;
      Haptics.notificationAsync(type).catch(() => {});
    }
    commit(next);
  }, [trie]);

  const restart = useCallback(() => commit(newSession(level, trie)), [level, trie]);

  return {
    session,
    word: currentWord(session),
    wordValid: isCurrentWordValid(session, trie),
    onDragTo,
    onRelease,
    restart,
  };
}
