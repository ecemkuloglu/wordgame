/** Levels are grouped in tens on the map; each group has a name. */
export const CHAPTER_SIZE = 10;

export const CHAPTER_NAMES = [
  'İlk Adımlar',
  'Taş Ocağı',
  'Karma',
  'Yükseliş',
  'Buzul',
  'Kayalık',
  'Fırtına',
  'Zirve Yolu',
  'Doruk',
  'Ustalık',
];

/** 0-based chapter index for a level id. */
export const chapterOf = (levelId: number) => Math.floor((levelId - 1) / CHAPTER_SIZE);

export const chapterName = (index: number) => CHAPTER_NAMES[index] ?? `Grup ${index + 1}`;
