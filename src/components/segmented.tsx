import { useState } from "react";
import { StyleSheet, View, type LayoutChangeEvent } from "react-native";
import Animated, { useAnimatedStyle, withTiming } from "react-native-reanimated";
import { ease, motion } from "@/theme/motion";
import { Press } from "@/components/press";
import { Txt } from "@/components/txt";
import { haptic } from "@/lib/haptics";
import { colors, radius } from "@/theme";

type Props<T extends string> = { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void };

/** Pill switcher with a sliding highlight. */
export function Segmented<T extends string>({ options, value, onChange }: Props<T>) {
  const [width, setWidth] = useState(0);
  const index = Math.max(0, options.findIndex((o) => o.value === value));
  const segment = width / options.length;
  const pill = useAnimatedStyle(() => ({
    width: segment - 6,
    transform: [{ translateX: withTiming(index * segment + 3, { duration: motion.slow, easing: ease }) }],
  }));
  return (
    <View style={styles.track} onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)} accessibilityRole="tablist">
      {width > 0 && <Animated.View style={[styles.pill, pill]} />}
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Press
            key={o.value}
            scaleTo={0.96}
            style={styles.item}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => {
              if (!active) {
                haptic.tap();
                onChange(o.value);
              }
            }}
          >
            <Txt variant="label" color={active ? colors.text : colors.textMuted} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
              {o.label}
            </Txt>
          </Press>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: "row",
    height: 42,
    padding: 3,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pill: { position: "absolute", top: 3, bottom: 3, left: 0, borderRadius: radius.pill, backgroundColor: colors.violet },
  item: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 10 },
});
