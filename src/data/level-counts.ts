import type { JlptLevel } from '@/data/vocab';

/**
 * 各等級的單字、文法、文章數量：首頁和進度總覽只需要數量，不必為了算百分比下載整個等級的資料。
 * 資料增減時要一起更新（npm run check:data 會檢查數量是否一致）。
 */
export const LEVEL_COUNTS: Record<JlptLevel, { words: number; grammar: number; reading: number }> =
  {
    N5: { words: 1032, grammar: 122, reading: 70 },
    N4: { words: 1594, grammar: 192, reading: 70 },
    N3: { words: 2389, grammar: 224, reading: 70 },
    N2: { words: 2353, grammar: 227, reading: 20 },
    N1: { words: 2345, grammar: 263, reading: 20 },
  };
