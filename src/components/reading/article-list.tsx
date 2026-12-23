import { StyleSheet, View } from 'react-native';

import { PressableScale } from '@/components/ui/pressable-scale';
import { ArticleCover } from './article-cover';
import { DifficultyTag } from './difficulty-tag';

import { ThemedText } from '@/components/themed-text';
import { elevation, Spacing } from '@/constants/theme';
import { DIFFICULTY_LABELS, type ReadingArticle } from '@/data/reading/types';
import { useTheme } from '@/hooks/use-theme';
import { useReadArticles } from '@/stores/reading-store';

type ArticleListProps = {
  articles: ReadingArticle[];
  onOpen: (article: ReadingArticle) => void;
};

/** 文章列表：標題、中文標題、主題；做完閱讀理解題的會打勾 */
export function ArticleList({ articles, onOpen }: ArticleListProps) {
  const theme = useTheme();
  const read = useReadArticles();

  return (
    <View style={styles.list}>
      {articles.map((article) => {
        const done = read.has(article.id);
        return (
          <PressableScale
            scaleTo={0.985}
            key={article.id}
            accessibilityRole="button"
            accessibilityLabel={`${article.title}，難度${DIFFICULTY_LABELS[article.difficulty]}${done ? '，已讀' : ''}`}
            onPress={() => onOpen(article)}
            style={({ pressed }) => [
              styles.card,
              {
                backgroundColor: theme.backgroundElement,
                borderColor: theme.border,
                boxShadow: elevation(theme, 1),
              },
              pressed && styles.pressed,
            ]}>
            <View style={styles.cover}>
              <ArticleCover id={article.id} topic={article.topic} size="thumb" />
            </View>
            <View style={styles.text}>
              <View style={styles.meta}>
                <ThemedText type="small" themeColor="textSecondary">
                  {article.topic === '推理' ? '🔍 推理' : article.topic}
                </ThemedText>
                <DifficultyTag difficulty={article.difficulty} />
              </View>
              <ThemedText style={styles.title}>{article.title}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {article.titleZh}
              </ThemedText>
            </View>
            {done && (
              <ThemedText
                style={[styles.check, { color: theme.success }]}
                accessibilityLabel="已讀">
                ✓
              </ThemedText>
            )}
          </PressableScale>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: Spacing.two,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: Spacing.three,
    overflow: 'hidden',
    minHeight: 64,
  },
  pressed: {
    opacity: 0.7,
  },
  cover: {
    paddingLeft: Spacing.two,
  },
  text: {
    flex: 1,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
    gap: Spacing.half,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  title: {
    fontSize: 18,
    lineHeight: 26,
    fontWeight: 700,
  },
  check: {
    fontSize: 22,
    fontWeight: 700,
    paddingHorizontal: Spacing.three,
  },
});
