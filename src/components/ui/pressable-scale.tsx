import { useState } from 'react';
import {
  Pressable,
  type GestureResponderEvent,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/** 按下去縮一點、放開彈回來的彈簧設定：短而不晃 */
const SPRING = { damping: 18, stiffness: 420, mass: 0.6 } as const;

type PressableScaleProps = Omit<PressableProps, 'style'> & {
  style?: StyleProp<ViewStyle> | ((state: { pressed: boolean }) => StyleProp<ViewStyle>);
  /** 按下時縮到多少（預設 0.97，大卡片可以用 0.985） */
  scaleTo?: number;
};

/**
 * 可以直接取代 Pressable 的按鈕：按下時用彈簧動畫微微縮小，放開再彈回來，
 * 比單純變透明更有「按到東西」的手感。系統開了「減少動態效果」就不縮放。
 */
export function PressableScale({
  style,
  scaleTo = 0.97,
  onPressIn,
  onPressOut,
  disabled,
  ...rest
}: PressableScaleProps) {
  const reduceMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const [pressed, setPressed] = useState(false);

  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const handleIn = (e: GestureResponderEvent) => {
    setPressed(true);
    if (!reduceMotion) scale.set(withSpring(scaleTo, SPRING));
    onPressIn?.(e);
  };
  const handleOut = (e: GestureResponderEvent) => {
    setPressed(false);
    scale.set(withSpring(1, SPRING));
    onPressOut?.(e);
  };

  const resolved = typeof style === 'function' ? style({ pressed }) : style;

  return (
    <AnimatedPressable
      {...rest}
      disabled={disabled}
      onPressIn={handleIn}
      onPressOut={handleOut}
      style={[resolved, animated]}
    />
  );
}
