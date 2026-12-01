import {
  HELPER_COST,
  STARTING_COINS,
  coinsForWin,
  highestUnlocked,
  initialProgress,
  isUnlocked,
  recordWin,
  spendCoins,
  totalStars,
} from '../progress';

describe('progress', () => {
  it('starts with level 1 open and some coins', () => {
    const s = initialProgress();
    expect(s.coins).toBe(STARTING_COINS);
    expect(highestUnlocked(s, 30)).toBe(1);
    expect(isUnlocked(s, 2, 30)).toBe(false);
  });

  it('unlocks the next level after a win and keeps the best result', () => {
    let s = recordWin(initialProgress(), 1, 2, 700).state;
    expect(highestUnlocked(s, 30)).toBe(2);
    s = recordWin(s, 1, 1, 900).state; // worse stars, better score
    expect(s.levels[1]).toEqual({ stars: 2, bestScore: 900 });
    s = recordWin(s, 2, 3, 1000).state;
    expect(highestUnlocked(s, 30)).toBe(3);
    expect(totalStars(s)).toBe(5);
  });

  it('never unlocks past the last level', () => {
    let s = initialProgress();
    for (let i = 1; i <= 3; i++) s = recordWin(s, i, 1, 1).state;
    expect(highestUnlocked(s, 3)).toBe(3);
  });

  it('pays coins for every win and extra for new stars only', () => {
    expect(coinsForWin(undefined, 2)).toBe(25);
    expect(coinsForWin({ stars: 2, bestScore: 0 }, 3)).toBe(15);
    expect(coinsForWin({ stars: 3, bestScore: 0 }, 1)).toBe(5);
    const { state, coinsEarned } = recordWin(initialProgress(), 1, 3, 500);
    expect(coinsEarned).toBe(35);
    expect(state.coins).toBe(STARTING_COINS + 35);
  });

  it('spends coins on helpers only when there are enough', () => {
    const s = initialProgress();
    expect(spendCoins(s, 'hint')!.coins).toBe(STARTING_COINS - HELPER_COST.hint);
    expect(spendCoins({ ...s, coins: 10 }, 'shuffle')).toBeNull();
  });
});
