import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { FadeOut } from "react-native-reanimated";
import { Button } from "@/components/button";
import { Press } from "@/components/press";
import { Txt } from "@/components/txt";
import { colors, gradients, radius } from "@/theme";

const TINT = "rgba(167,139,250,0.12)";
const EDGE = "rgba(167,139,250,0.28)";

/**
 * "Verified at The Xiting Way", in the smallest form that still reads: a seal and a short name.
 * Used next to names on posts and comments.
 */
export function OrgBadge({
  name,
  size = "sm",
}: {
  name: string;
  size?: "sm" | "md";
}) {
  const md = size === "md";
  return (
    <View
      style={[styles.badge, md && styles.badgeMd]}
      accessible
      accessibilityLabel={`Verified at ${name}`}
    >
      <Ionicons
        name="checkmark-circle"
        size={md ? 15 : 12}
        color={colors.violetSoft}
      />
      <Txt
        variant="tiny"
        color={colors.violetSoft}
        style={[styles.badgeText, md && styles.badgeTextMd]}
        numberOfLines={1}
      >
        {name}
      </Txt>
    </View>
  );
}

const INVITE_KEY = "utopia.verifyInvite.hidden";

/**
 * The card at the top of the feed for people who haven't verified. It shows the feed tab they'd
 * unlock, so the idea reads before the words do. Closing it hides it for good.
 */
export function VerifyInvite() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    AsyncStorage.getItem(INVITE_KEY)
      .then((v) => setVisible(v !== "1"))
      .catch(() => setVisible(true));
  }, []);
  if (!visible) return null;
  const close = () => {
    setVisible(false);
    AsyncStorage.setItem(INVITE_KEY, "1").catch(() => undefined);
  };
  return (
    <Animated.View exiting={FadeOut.duration(180)} style={styles.inviteWrap}>
      <LinearGradient
        colors={["rgba(168,85,247,0.6)", "rgba(83,82,237,0.22)", "rgba(255,255,255,0.05)"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.inviteEdge}
      >
        <View style={styles.invite}>
          <LinearGradient
            colors={["rgba(124,58,237,0.28)", "rgba(124,58,237,0)"]}
            start={{ x: 1, y: 0 }}
            end={{ x: 0.2, y: 0.9 }}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          />

          <View style={styles.previewRow}>
            <View style={styles.preview} accessible={false} importantForAccessibility="no-hide-descendants">
              <Txt variant="tiny" color={colors.textMuted} style={styles.previewTab}>
                Now
              </Txt>
              <Txt variant="tiny" color={colors.textMuted} style={styles.previewTab}>
                Discussed
              </Txt>
              <LinearGradient colors={gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.previewLocked}>
                <Ionicons name="lock-closed" size={10} color={colors.text} />
                <Txt variant="tiny" color={colors.text}>
                  Your people
                </Txt>
              </LinearGradient>
            </View>
            <Press hitSlop={12} scaleTo={0.9} onPress={close} accessibilityLabel="Hide this">
              <Ionicons name="close" size={18} color={colors.textMuted} />
            </Press>
          </View>

          <View style={{ gap: 6 }}>
            <Txt variant="heading" style={styles.inviteTitle}>
              {"Your college or company\nhas its own feed"}
            </Txt>
            <Txt variant="caption" color={colors.textSecondary} style={{ lineHeight: 19 }}>
              Verify with your college or work email. Only verified people can read it, and your posts
              wear the badge.
            </Txt>
          </View>

          <View style={styles.inviteFoot}>
            <Button title="Verify my email" size="sm" icon="shield-checkmark" onPress={() => router.push("/verify")} />
            <View style={styles.trust}>
              <Ionicons name="eye-off-outline" size={13} color={colors.textMuted} />
              <Txt variant="tiny" color={colors.textMuted} style={{ flexShrink: 1 }}>
                We check it once, then forget it.
              </Txt>
            </View>
          </View>
        </View>
      </LinearGradient>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    alignSelf: "flex-start",
    paddingHorizontal: 7,
    height: 20,
    borderRadius: radius.pill,
    backgroundColor: TINT,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: EDGE,
    maxWidth: 160,
  },
  badgeMd: { height: 28, paddingHorizontal: 11, gap: 6, maxWidth: 300 },
  badgeText: { fontSize: 11, lineHeight: 14, letterSpacing: 0.2, flexShrink: 1 },
  badgeTextMd: { fontSize: 13, lineHeight: 17 },
  inviteWrap: { marginHorizontal: 16, marginBottom: 14 },
  inviteEdge: { borderRadius: radius.lg, padding: 1 },
  invite: {
    borderRadius: radius.lg - 1,
    backgroundColor: colors.surface,
    padding: 18,
    gap: 16,
    overflow: "hidden",
  },
  previewRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  preview: {
    flexDirection: "row",
    alignItems: "center",
    padding: 3,
    gap: 2,
    borderRadius: radius.pill,
    backgroundColor: colors.bgDeep,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.borderStrong,
  },
  previewTab: { paddingHorizontal: 10, paddingVertical: 5 },
  previewLocked: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  inviteTitle: { fontSize: 19, lineHeight: 25, letterSpacing: -0.3 },
  inviteFoot: { flexDirection: "row", alignItems: "center", gap: 12 },
  trust: { flex: 1, flexDirection: "row", alignItems: "center", gap: 5 },
});
