import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { DIFFICULTIES, DIFFICULTY_LABELS, type ReadingDifficulty } from '@/data/reading/types';
import { useTheme } from '@/hooks/use-theme';

type DifficultyTagProps = {
  difficulty: ReadingDifficulty;
};

/** 文章難度：基礎、標準、挑戰，旁邊用一到三個圓點表示（不只靠顏色分辨） */
export function DifficultyTag({ difficulty }: DifficultyTagProps) {
  const theme = useTheme();
  const level = DIFFICULTIES.indexOf(difficulty) + 1;
  const color = { easy: theme.success, normal: theme.primary, hard: theme.accent }[difficulty];

  return (
    <View
      accessible
      accessibilityLabel={`難度：${DIFFICULTY_LABELS[difficulty]}`}
      style={[styles.tag, { borderColor: color }]}>
      <ThemedText type="smallBold" style={[styles.label, { color }]}>
        {DIFFICULTY_LABELS[difficulty]}
      </ThemedText>
      {DIFFICULTIES.map((key, i) => (
        <View
          key={key}
          style={[styles.dot, { borderColor: color }, i < level && { backgroundColor: color }]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    borderWidth: 1,
    borderRadius: Spacing.two,
    paddingHorizontal: Spacing.two,
    paddingVertical: 1,
  },
  label: {
    fontSize: 12,
    lineHeight: 18,
    marginRight: 2,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    borderWidth: 1,
  },
});
