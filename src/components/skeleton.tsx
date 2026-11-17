import { useEffect } from "react";
import { StyleSheet, View, type DimensionValue } from "react-native";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import { colors, radius } from "@/theme";

function Bone({ w, h, r = 8 }: { w: DimensionValue; h: number; r?: number }) {
  return <View style={{ width: w, height: h, borderRadius: r, backgroundColor: colors.surfaceHigh }} />;
}

/** Placeholder card that gently pulses while posts load. */
export function PostSkeleton() {
  const o = useSharedValue(0.5);
  useEffect(() => {
    o.value = withRepeat(withTiming(1, { duration: 900, easing: Easing.inOut(Easing.quad) }), -1, true);
  }, [o]);
  const style = useAnimatedStyle(() => ({ opacity: o.value }));
  return (
    <Animated.View style={[styles.card, style]} accessibilityLabel="Loading">
      <View style={styles.row}>
        <Bone w={42} h={42} r={21} />
        <View style={{ gap: 6 }}>
          <Bone w={120} h={12} />
          <Bone w={70} h={10} />
        </View>
      </View>
      <Bone w="95%" h={12} />
      <Bone w="80%" h={12} />
      <Bone w="55%" h={12} />
    </Animated.View>
  );
}

/** Placeholder rows for the Activity list. */
export function ActivitySkeleton({ count = 6 }: { count?: number }) {
  const o = useSharedValue(0.5);
  useEffect(() => {
    o.value = withRepeat(withTiming(1, { duration: 900, easing: Easing.inOut(Easing.quad) }), -1, true);
  }, [o]);
  const style = useAnimatedStyle(() => ({ opacity: o.value }));
  return (
    <Animated.View style={style} accessibilityLabel="Loading">
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={styles.activityRow}>
          <Bone w={40} h={40} r={20} />
          <View style={{ flex: 1, gap: 8, paddingTop: 2 }}>
            <Bone w="70%" h={12} />
            <Bone w="90%" h={12} />
            <Bone w="45%" h={10} />
          </View>
        </View>
      ))}
    </Animated.View>
  );
}

export function FeedSkeleton({ count = 4 }: { count?: number }) {
  return (
    <View>
      {Array.from({ length: count }, (_, i) => (
        <PostSkeleton key={i} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 18,
    gap: 12,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  row: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 4 },
  activityRow: { flexDirection: "row", gap: 14, paddingHorizontal: 20, paddingVertical: 16 },
});
