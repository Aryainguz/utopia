import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { ease, motion } from "@/theme/motion";

const APressable = Animated.createAnimatedComponent(Pressable);

type Props = PressableProps & { style?: StyleProp<ViewStyle>; scaleTo?: number };

/** Pressable that gently shrinks while held: tells the user the tap registered. */
export function Press({ style, scaleTo = 0.98, onPressIn, onPressOut, disabled, ...rest }: Props) {
  const scale = useSharedValue(1);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <APressable
      accessibilityRole="button"
      disabled={disabled}
      onPressIn={(e) => {
        scale.set(withTiming(scaleTo, { duration: motion.fast, easing: ease }));
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        scale.set(withTiming(1, { duration: motion.base, easing: ease }));
        onPressOut?.(e);
      }}
      style={[style, anim, disabled ? { opacity: 0.5 } : null]}
      {...rest}
    />
  );
}
