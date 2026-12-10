import { Image } from "expo-image";
import { router } from "expo-router";
import { useCallback, useRef, useState } from "react";
import { FlatList, Pressable, StyleSheet, useWindowDimensions, View, type ListViewToken } from "react-native";
import Animated, { interpolateColor, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "@/components/button";
import { Txt } from "@/components/txt";
import { colors } from "@/theme";

const PAGES = [
  {
    color: colors.indigo,
    image: require("@/assets/images/onBoarding.png"),
    title: "Express yourself.",
    body: "Say what you really think. No real names, no followers to impress.",
  },
  {
    color: "#8B5CF6",
    image: require("@/assets/images/onBoarding2.png"),
    title: "Anonymously.",
    body: "Be yourself without fear of judgement, and find people who think like you.",
  },
  {
    color: colors.bg,
    image: require("@/assets/images/onBoarding3.png"),
    title: "Share as quotes.",
    body: "Turn any thought into a beautiful image for your Instagram story or WhatsApp status.",
  },
];

const AFlatList = Animated.createAnimatedComponent(FlatList<(typeof PAGES)[number]>);

export default function Onboarding() {
  const { width, height } = useWindowDimensions();
  const art = Math.round(Math.min(width * 0.9, height * 0.46));
  const insets = useSafeAreaInsets();
  const list = useRef<FlatList>(null);
  const [index, setIndex] = useState(0);
  const x = useSharedValue(0);

  const onScroll = useAnimatedScrollHandler((e) => {
    x.value = e.contentOffset.x;
  });
  const bg = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(x.value, PAGES.map((_, i) => i * width), PAGES.map((p) => p.color)),
  }));
  const onViewable = useCallback(({ viewableItems }: { viewableItems: ListViewToken[] }) => {
    if (viewableItems[0]?.index != null) setIndex(viewableItems[0].index);
  }, []);

  const last = index === PAGES.length - 1;
  const next = () => (last ? router.replace("/sign-up") : list.current?.scrollToIndex({ index: index + 1 }));

  return (
    <Animated.View style={[styles.root, bg]}>
      <Pressable style={[styles.skip, { top: insets.top + 12 }]} onPress={() => router.replace("/sign-up")} hitSlop={12} accessibilityRole="button">
        <Txt variant="label" color="rgba(255,255,255,0.8)">
          Skip
        </Txt>
      </Pressable>
      <AFlatList
        ref={list}
        data={PAGES}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        onViewableItemsChanged={onViewable}
        viewabilityConfig={{ itemVisiblePercentThreshold: 60 }}
        keyExtractor={(p) => p.title}
        renderItem={({ item }) => (
          <View style={[styles.page, { width, paddingTop: insets.top + 24 }]}>
            <Image source={item.image} style={{ width: art, height: art, marginBottom: 8 }} contentFit="contain" />
            <Txt variant="title" align="center" style={{ fontSize: 30, lineHeight: 38 }}>
              {item.title}
            </Txt>
            <Txt variant="body" align="center" color="rgba(255,255,255,0.85)" style={{ maxWidth: 320 }}>
              {item.body}
            </Txt>
          </View>
        )}
      />
      <View style={[styles.footer, { paddingBottom: insets.bottom + 24 }]}>
        <View style={styles.dots}>
          {PAGES.map((p, i) => (
            <View key={p.title} style={[styles.dot, i === index && styles.dotActive]} />
          ))}
        </View>
        <Button title={last ? "Create my account" : "Next"} onPress={next} variant={last ? "primary" : "secondary"} />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  skip: { position: "absolute", right: 24, zIndex: 2 },
  page: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 32, gap: 14 },
  footer: { paddingHorizontal: 24, gap: 24 },
  dots: { flexDirection: "row", justifyContent: "center", gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: "rgba(255,255,255,0.35)" },
  dotActive: { width: 24, backgroundColor: colors.text },
});
