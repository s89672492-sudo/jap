import { StyleSheet, View } from 'react-native';

import { ArticleList } from './article-list';

import { ThemedText } from '@/components/themed-text';
import { Pager } from '@/components/ui/pager';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Spacing } from '@/constants/theme';
import {
  DIFFICULTIES,
  DIFFICULTY_LABELS,
  type ReadingArticle,
  type ReadingDifficulty,
} from '@/data/reading/types';

export type DifficultyFilter = 'all' | ReadingDifficulty;

const OPTIONS: { value: DifficultyFilter; label: string }[] = [
  { value: 'all', label: '全部' },
  ...DIFFICULTIES.map((value) => ({ value, label: DIFFICULTY_LABELS[value] })),
];

const HINTS: Record<DifficultyFilter, string> = {
  all: '由淺到深排列。',
  easy: '短文，內容直接寫在文章裡。',
  normal: '中篇，要抓住原因和前後關係。',
  hard: '長文，要推理或綜合全文判斷。',
};

/** 一頁顯示幾篇：圖片多，全部一次畫出來在舊手機上會卡 */
const PAGE_SIZE = 10;

type ArticleBrowserProps = {
  articles: ReadingArticle[];
  read: ReadonlySet<string>;
  filter: DifficultyFilter;
  onFilterChange: (filter: DifficultyFilter) => void;
  page: number;
  onPageChange: (page: number) => void;
  onOpen: (article: ReadingArticle) => void;
};

/** 文章列表：難度篩選、每種難度讀了幾篇、分頁 */
export function ArticleBrowser({
  articles,
  read,
  filter,
  onFilterChange,
  page,
  onPageChange,
  onOpen,
}: ArticleBrowserProps) {
  const shown =
    filter === 'all'
      ? DIFFICULTIES.flatMap((d) => articles.filter((a) => a.difficulty === d))
      : articles.filter((a) => a.difficulty === filter);
  const done = shown.filter((a) => read.has(a.id)).length;
  const pageCount = Math.ceil(shown.length / PAGE_SIZE);
  const current = Math.min(page, Math.max(pageCount - 1, 0));
  const pager = <Pager page={current} pageCount={pageCount} onChange={onPageChange} />;

  return (
    <View style={styles.container}>
      <SegmentedControl options={OPTIONS} value={filter} onChange={onFilterChange} />
      <ThemedText type="small" themeColor="textSecondary">
        已讀 {done} / {shown.length} 篇・{HINTS[filter]}
      </ThemedText>
      {pager}
      <ArticleList
        articles={shown.slice(current * PAGE_SIZE, (current + 1) * PAGE_SIZE)}
        onOpen={onOpen}
      />
      {pager}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.three,
  },
});
