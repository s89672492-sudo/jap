export type ReadingTopic = '生活' | '文化' | '社會' | '自然' | '科學' | '推理';

/** 同一個等級裡的難度：基礎（短文）、標準（中篇）、挑戰（長文、要推理或綜合判斷） */
export type ReadingDifficulty = 'easy' | 'normal' | 'hard';

export const DIFFICULTY_LABELS: Record<ReadingDifficulty, string> = {
  easy: '基礎',
  normal: '標準',
  hard: '挑戰',
};

/** 由淺到深的順序，列表排序和篩選按鈕都照這個順序 */
export const DIFFICULTIES: ReadingDifficulty[] = ['easy', 'normal', 'hard'];

export type ReadingParagraph = {
  ja: string;
  zh: string;
};

export type ReadingVocab = {
  word: string;
  reading: string;
  meaning: string;
};

export type ReadingQuestion = {
  question: string;
  questionZh: string;
  /** 四個選項，第一個是正確答案（顯示時會打亂） */
  options: string[];
  /** 答完後顯示的解說 */
  note?: string;
};

/** 一篇原創的分級閱讀文章 */
export type ReadingArticle = {
  id: string;
  title: string;
  titleZh: string;
  topic: ReadingTopic;
  difficulty: ReadingDifficulty;
  paragraphs: ReadingParagraph[];
  vocab: ReadingVocab[];
  questions: ReadingQuestion[];
};
