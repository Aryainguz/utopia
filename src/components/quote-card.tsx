import { LinearGradient } from "expo-linear-gradient";
import { forwardRef } from "react";
import { StyleSheet, View, type HostInstance } from "react-native";
import { Avatar } from "@/components/avatar";
import { LogoMark, Wordmark } from "@/components/logo";
import { Txt } from "@/components/txt";
import type { Post } from "@/lib/api";
import { colors, fonts, gradients } from "@/theme";

export type QuoteStyle = "night" | "violet";

/** The image people share to stories. Rendered at 4:5 and captured with view-shot. */
export const QuoteCard = forwardRef<HostInstance, { post: Post; variant: QuoteStyle; width: number }>(function QuoteCard({ post, variant, width }, ref) {
  const long = post.content.length > 220;
  const size = long ? 17 : post.content.length > 120 ? 21 : 25;
  return (
    <View ref={ref} collapsable={false} style={{ width, aspectRatio: 4 / 5, borderRadius: 24, overflow: "hidden" }}>
      <LinearGradient
        colors={variant === "night" ? gradients.quote : (["#7C3AED", "#5352ED", "#2E1A6B"] as const)}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.fill}
      >
        <Txt style={[styles.mark, { color: variant === "night" ? colors.violet : "rgba(255,255,255,0.35)" }]}>“</Txt>
        <View style={styles.body}>
          <Txt style={{ fontFamily: fonts.medium, fontSize: size, lineHeight: size * 1.5, color: colors.text }} numberOfLines={14}>
            {post.content}
          </Txt>
        </View>
        <View style={styles.footer}>
          <View style={styles.author}>
            <Avatar uri={post.author.avatarUrl} size={34} />
            <Txt variant="label" color="rgba(255,255,255,0.9)">
              @{post.author.username}
            </Txt>
          </View>
          <View style={styles.brand}>
            <LogoMark size={22} />
            <Wordmark size={15} accent={variant === "night" ? colors.violetSoft : "rgba(255,255,255,0.7)"} />
          </View>
        </View>
      </LinearGradient>
    </View>
  );
});

const styles = StyleSheet.create({
  fill: { flex: 1, padding: 28 },
  mark: { fontFamily: fonts.bold, fontSize: 96, lineHeight: 96, height: 64 },
  body: { flex: 1, justifyContent: "center" },
  footer: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  author: { flexDirection: "row", alignItems: "center", gap: 10, flexShrink: 1 },
  brand: { flexDirection: "row", alignItems: "center", gap: 6 },
});
