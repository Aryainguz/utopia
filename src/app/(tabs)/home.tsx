import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useRef, useState } from "react";
import { StyleSheet, View, type NativeScrollEvent, type NativeSyntheticEvent } from "react-native";
import Animated, { useAnimatedStyle, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Avatar } from "@/components/avatar";
import { BellGlyph } from "@/components/glyphs";
import { Wordmark } from "@/components/logo";
import { VerifyInvite } from "@/components/org-badge";
import { PostList } from "@/components/post-list";
import { Press } from "@/components/press";
import { Segmented } from "@/components/segmented";
import type { Feed } from "@/lib/api";
import { haptic } from "@/lib/haptics";
import { keys, unreadActivity, useActivity, useFeed } from "@/lib/queries";
import { useSession } from "@/lib/session";
import { colors, gradients } from "@/theme";
import { ease, motion } from "@/theme/motion";

export default function Home() {
  const insets = useSafeAreaInsets();
  const { user } = useSession();
  const org = user?.org ?? null;
  const [feed, setFeed] = useState<Feed>("latest");
  // Feeds load the first time they're opened, then stay mounted so switching back is instant.
  const [opened, setOpened] = useState<Record<Feed, boolean>>({ latest: true, top: false, org: false });
  const latest = useFeed("latest");
  const top = useFeed("top", opened.top);
  const orgFeed = useFeed("org", opened.org && !!org);
  const unread = unreadActivity(useActivity().data);
  const [fabVisible, setFabVisible] = useState(true);
  const lastY = useRef(0);
  const current: Feed = feed === "org" && !org ? "latest" : feed;

  // Hide the compose button while scrolling down, bring it back on scroll up.
  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const y = e.nativeEvent.contentOffset.y;
    if (Math.abs(y - lastY.current) > 8) setFabVisible(y < lastY.current || y < 40);
    lastY.current = y;
  };
  const fabStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: withTiming(fabVisible ? 0 : 120, { duration: motion.base, easing: ease }) }],
  }));

  const layer = (f: Feed) => [StyleSheet.absoluteFill, current !== f && styles.hidden];
  const options: { value: Feed; label: string }[] = [
    { value: "latest", label: "Now" },
    { value: "top", label: "Discussed" },
    ...(org ? [{ value: "org" as const, label: org.shortName }] : []),
  ];

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Press scaleTo={0.94} onPress={() => router.navigate("/profile")} accessibilityLabel="Your profile">
          <Avatar uri={user?.avatarUrl} size={36} />
        </Press>
        <Wordmark size={22} />
        <Press
          scaleTo={0.94}
          hitSlop={10}
          onPress={() => router.push("/activity")}
          accessibilityLabel={unread ? `Activity, ${unread} new` : "Activity"}
          style={styles.bell}
        >
          <BellGlyph size={25} color={colors.text} />
          {unread > 0 && <View style={styles.unread} />}
        </Press>
      </View>
      <View style={styles.switcher}>
        <Segmented<Feed>
          value={current}
          onChange={(f) => {
            setOpened((o) => (o[f] ? o : { ...o, [f]: true }));
            setFeed(f);
          }}
          options={options}
        />
      </View>
      <View style={{ flex: 1 }}>
        <View style={layer("latest")} pointerEvents={current === "latest" ? "auto" : "none"}>
          <PostList
            query={latest}
            queryKey={keys.feed("latest")}
            onScroll={onScroll}
            contentBottom={110}
            header={org ? undefined : <VerifyInvite />}
            empty={{ title: "It's quiet here.", body: "Be the first to share a thought.", action: "Write something", onAction: () => router.push("/compose") }}
          />
        </View>
        {opened.top && (
          <View style={layer("top")} pointerEvents={current === "top" ? "auto" : "none"}>
            <PostList
              query={top}
              queryKey={keys.feed("top")}
              onScroll={onScroll}
              contentBottom={110}
              empty={{ title: "No conversations yet.", body: "Reply to a thought that moves you. The most talked-about rise here." }}
            />
          </View>
        )}
        {opened.org && org && (
          <View style={layer("org")} pointerEvents={current === "org" ? "auto" : "none"}>
            <PostList
              query={orgFeed}
              queryKey={keys.feed("org")}
              onScroll={onScroll}
              contentBottom={110}
              empty={{
                title: `Only ${org.shortName} is here.`,
                body: `Posts from verified ${org.shortName} people show up here. Start the conversation.`,
                action: "Write something",
                onAction: () => router.push({ pathname: "/compose", params: { audience: "org" } }),
              }}
            />
          </View>
        )}
      </View>
      <Animated.View style={[styles.fabWrap, fabStyle]}>
        <Press
          scaleTo={0.94}
          onPress={() => {
            haptic.light();
            router.push({ pathname: "/compose", params: current === "org" ? { audience: "org" } : {} });
          }}
          accessibilityLabel="Write a new thought"
          style={styles.fab}
        >
          <LinearGradient colors={gradients.primary} style={styles.fabFill}>
            <Ionicons name="add" size={30} color={colors.text} />
          </LinearGradient>
        </Press>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  bell: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  unread: {
    position: "absolute",
    top: 5,
    right: 6,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: colors.violetSoft,
    borderWidth: 2,
    borderColor: colors.bg,
  },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 18, paddingBottom: 10 },
  switcher: { paddingHorizontal: 16, paddingBottom: 12 },
  hidden: { opacity: 0 },
  fabWrap: { position: "absolute", right: 20, bottom: 24 },
  fab: {
    width: 60,
    height: 60,
    borderRadius: 30,
    overflow: "hidden",
    shadowColor: colors.violet,
    shadowOpacity: 0.5,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
  fabFill: { flex: 1, alignItems: "center", justifyContent: "center" },
});
