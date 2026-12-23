import type { ExamQuestion } from '@/data/exam';
import type { GrammarPoint } from '@/data/grammar';
import type { VocabWord } from '@/data/vocab';

export type QuizQuestion = {
  word: VocabWord;
  /** 四個中文選項（已打亂），其中一個是 word.meaning */
  options: string[];
};

/** 每一輪的題數 */
export const QUESTIONS_PER_ROUND = 10;

export function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** 把中文意思拆成一個個詞：去掉括號裡的補充說明和詞尾的「的、地」 */
function meaningParts(meaning: string): string[] {
  return meaning
    .replace(/（[^（）]*）|\([^()]*\)/g, '')
    .split(/[；;、，,／/]/)
    .map((part) => part.replace(/[\s〜～…]/g, '').replace(/(.)[的地]$/, '$1'))
    .filter(Boolean);
}

/** 兩個意思有沒有重疊（例如「準備」和「預備、準備好」），重疊的話不能同時當選項 */
export function meaningsOverlap(a: string, b: string): boolean {
  const others = meaningParts(b);
  return meaningParts(a).some((x) =>
    others.some(
      (y) => x === y || (x.length >= 2 && y.includes(x)) || (y.length >= 2 && x.includes(y)),
    ),
  );
}

/** 標成近義詞的兩個字不能同時當選項（反義詞可以，是很好的干擾選項） */
function areSynonyms(a: VocabWord, b: VocabWord): boolean {
  const links = (from: VocabWord, to: VocabWord) =>
    from.related?.some((r) => r.kind === 'synonym' && r.word === to.word) ?? false;
  return links(a, b) || links(b, a);
}

/** 依序挑出三個不重複、通過檢查的選項 */
function pickThree(values: Iterable<string>, isAllowed: (value: string) => boolean): string[] {
  const picked = new Set<string>();
  for (const value of values) {
    if (picked.size === 3) break;
    if (!picked.has(value) && isAllowed(value)) picked.add(value);
  }
  return [...picked];
}

/**
 * 從同一個等級的單字出一輪題目：看日文選中文。
 * 錯誤選項取自同等級的其他單字；近義詞、意思和正確答案重疊的都不放，確保只有一個正解。
 */
export function buildRound(
  words: VocabWord[],
  count = QUESTIONS_PER_ROUND,
  /** 只從這些單字出題（例如錯題）；錯誤選項仍取自整個 words */
  candidates: VocabWord[] = words,
): QuizQuestion[] {
  const targets = shuffle(candidates).slice(0, Math.min(count, candidates.length));

  return targets.map((word) => {
    // 同一個寫法的其他意思也算正解，一起排除
    const sameWord = words.filter((w) => w.word === word.word).map((w) => w.meaning);
    const others = shuffle(words).filter((w) => !areSynonyms(w, word));
    const distractors = pickThree(
      others.map((w) => w.meaning),
      (meaning) => ![word.meaning, ...sameWord].some((right) => meaningsOverlap(right, meaning)),
    );

    return { word, options: shuffle([word.meaning, ...distractors]) };
  });
}

export type ExamRoundQuestion = {
  question: ExamQuestion;
  /** 打亂後的選項 */
  options: string[];
  answer: string;
};

/** 模擬試題：打亂題目順序和每題的選項順序 */
export function buildExamRound(
  questions: ExamQuestion[],
  count = QUESTIONS_PER_ROUND,
): ExamRoundQuestion[] {
  return shuffle(questions)
    .slice(0, Math.min(count, questions.length))
    .map((question) => ({
      question,
      options: shuffle([...question.options]),
      answer: question.options[0],
    }));
}

export type ListeningQuestion = {
  word: VocabWord;
  /** 四個日文單字寫法（已打亂），其中一個是 word.word */
  options: string[];
};

/** 聽力測驗：聽日文發音，從同等級的四個單字中選出聽到的那一個（不放同音字，例如 橋／箸） */
export function buildListeningRound(
  words: VocabWord[],
  count = QUESTIONS_PER_ROUND,
  /** 只從這些單字出題（例如該複習的）；錯誤選項仍取自整個 words */
  candidates: VocabWord[] = words,
): ListeningQuestion[] {
  const targets = shuffle(candidates).slice(0, Math.min(count, candidates.length));

  return targets.map((word) => {
    const homophones = new Set(words.filter((w) => w.reading === word.reading).map((w) => w.word));
    const distractors = pickThree(
      shuffle(words).map((w) => w.word),
      (option) => option !== word.word && !homophones.has(option),
    );

    return { word, options: shuffle([word.word, ...distractors]) };
  });
}

export type ReadingQuestion = {
  word: VocabWord;
  /** 四個假名讀音（已打亂），其中一個是 word.reading */
  options: string[];
};

/** 含漢字的單字才適合考讀音 */
export const HAS_KANJI = /[一-鿿々]/;

/**
 * 漢字讀音測驗：看漢字選假名讀音。
 * 錯誤選項優先選長度相近的讀音，避免一眼就看出答案；同一個寫法的其他讀音（例如 日本）不放。
 */
export function buildReadingRound(
  words: VocabWord[],
  count = QUESTIONS_PER_ROUND,
  /** 只從這些單字出題（例如該複習的）；錯誤選項仍取自整個 words */
  candidates: VocabWord[] = words,
): ReadingQuestion[] {
  const kanjiWords = words.filter((word) => HAS_KANJI.test(word.word));
  const readings = [...new Set(kanjiWords.map((word) => word.reading))];
  const pool = candidates.filter((word) => HAS_KANJI.test(word.word));
  const targets = shuffle(pool).slice(0, Math.min(count, pool.length));

  return targets.map((word) => {
    const valid = new Set(words.filter((w) => w.word === word.word).map((w) => w.reading));
    const others = shuffle(readings.filter((r) => r !== word.reading && !valid.has(r)));
    const similar = others.filter((reading) => Math.abs(reading.length - word.reading.length) <= 1);
    const distractors = [...similar, ...others.filter((r) => !similar.includes(r))].slice(0, 3);

    return { word, options: shuffle([word.reading, ...distractors]) };
  });
}

export type GrammarQuestion = {
  point: GrammarPoint;
  /** 例句中挖空的部分（正確答案） */
  answer: string;
  /** 四個選項（已打亂），其中一個是 answer */
  options: string[];
};

/**
 * 文法測驗：例句挖空，選出正確的文法部分。
 * 有 quiz 資料的文法用校對過的題目；沒有的話，錯誤選項取自同等級其他文法的標示部分，優先選長度相近的。
 */
export function buildGrammarRound(
  points: GrammarPoint[],
  count = QUESTIONS_PER_ROUND,
): GrammarQuestion[] {
  const highlights = [...new Set(points.map((point) => point.example.highlight))];
  const targets = shuffle(points).slice(0, Math.min(count, points.length));

  return targets.map((point) => {
    // 有校對過的測驗題就用它：只挖空文法部分，錯誤選項是容易混淆的文法
    if (point.quiz) {
      const { blank, distractors } = point.quiz;
      return { point, answer: blank, options: shuffle([blank, ...distractors]) };
    }
    const answer = point.example.highlight;
    // 和答案互相包含的選項會讓題目有兩個答案，排除
    const others = shuffle(
      highlights.filter((h) => h !== answer && !h.includes(answer) && !answer.includes(h)),
    );
    const similar = others.filter((h) => Math.abs(h.length - answer.length) <= 3);
    const distractors = [...similar, ...others.filter((h) => !similar.includes(h))].slice(0, 3);

    return { point, answer, options: shuffle([answer, ...distractors]) };
  });
}
