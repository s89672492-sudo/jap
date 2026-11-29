import { useEffect, type ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

type FadeSwapProps = {
  /** 換成新的值（例如題號、文章 id）時，內容重新淡入 */
  id: string | number;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
};

const IN = { duration: 260, easing: Easing.out(Easing.cubic) };

/**
 * 內容淡入並往上浮 8px。不會重新掛載子元件（作答狀態、播放中的音檔都不受影響），
 * 只是在 id 改變時重播一次動畫。系統開了「減少動態效果」就直接顯示。
 */
export function FadeSwap({ id, children, style }: FadeSwapProps) {
  const reduceMotion = useReducedMotion();
  const progress = useSharedValue(reduceMotion ? 1 : 0);

  useEffect(() => {
    if (reduceMotion) {
      progress.set(1);
      return;
    }
    progress.set(0);
    progress.set(withTiming(1, IN));
  }, [id, reduceMotion, progress]);

  const animated = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ translateY: (1 - progress.value) * 8 }],
  }));

  return <Animated.View style={[style, animated]}>{children}</Animated.View>;
}
