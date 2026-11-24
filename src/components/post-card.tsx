import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { memo, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Avatar } from "@/components/avatar";
import { ReadersGlyph, ReplyGlyph, SendGlyph } from "@/components/glyphs";
import { OrgBadge } from "@/components/org-badge";
import { Press } from "@/components/press";
import { Txt } from "@/components/txt";
import type { Post } from "@/lib/api";
import { usePostMenu } from "@/lib/post-actions";
import { compact, timeAgo } from "@/lib/time";
import { colors, fonts, radius } from "@/theme";

const PREVIEW_LINES = 8;

export function openProfile(userId: string, isMine: boolean) {
  if (isMine) router.navigate("/profile");
  else router.push(`/user/${userId}`);
}

type Props = { post: Post; detail?: boolean; onDeleted?: () => void };

export const PostCard = memo(function PostCard({ post, detail, onDeleted }: Props) {
  const menu = usePostMenu();
  const [truncated, setTruncated] = useState(false);
  const open = () => !detail && router.push(`/post/${post.id}`);

  return (
    <Pressable
      onPress={open}
      disabled={detail}
      style={({ pressed }) => [styles.card, detail && styles.detail, pressed && !detail && styles.pressed]}
      accessibilityRole={detail ? undefined : "button"}
      accessibilityHint={detail ? undefined : "Opens the post and its comments"}
    >
      <View style={styles.header}>
        <Pressable style={styles.author} onPress={() => openProfile(post.author.id, post.isMine)} hitSlop={4} accessibilityRole="link" accessibilityLabel={`Profile of ${post.author.username}`}>
          <Avatar uri={post.author.avatarUrl} size={detail ? 48 : 42} />
          <View style={{ flexShrink: 1, gap: 3 }}>
            <Txt variant="label" numberOfLines={1}>
              @{post.author.username}
            </Txt>
            {post.author.org && <OrgBadge name={post.author.org.shortName} />}
          </View>
        </Pressable>
        <View style={styles.meta}>
          {post.audience && (
            <View accessible accessibilityLabel={`Only ${post.audience.org} can see this`} style={styles.audience}>
              <Ionicons name="lock-closed" size={11} color={colors.textMuted} />
            </View>
          )}
          <Txt variant="caption" color={colors.textMuted}>
            {timeAgo(post.createdAt)}
          </Txt>
          <Press hitSlop={12} scaleTo={0.85} onPress={() => menu(post, { onDeleted })} accessibilityLabel="More options">
            <Ionicons name="ellipsis-horizontal" size={18} color={colors.textMuted} />
          </Press>
        </View>
      </View>

      <Txt
        variant="post"
        selectable={detail}
        style={[styles.body, detail && { fontSize: 18, lineHeight: 28 }]}
        numberOfLines={detail ? undefined : PREVIEW_LINES}
        onTextLayout={detail ? undefined : (e) => setTruncated(e.nativeEvent.lines.length >= PREVIEW_LINES)}
      >
        {post.content}
      </Txt>
      {truncated && !detail && (
        <Txt variant="label" color={colors.violetSoft} style={{ marginTop: -4 }}>
          Read more
        </Txt>
      )}

      <View style={styles.footer}>
        <Press
          scaleTo={0.97}
          hitSlop={10}
          style={styles.stat}
          onPress={open}
          disabled={detail}
          accessibilityLabel={post.commentCount === 0 ? "Reply" : post.commentCount === 1 ? "1 reply" : `${post.commentCount} replies`}
        >
          {post.repliers.length > 0 ? <Repliers people={post.repliers} ring={detail ? colors.bg : colors.surface} /> : <ReplyGlyph />}
          {post.commentCount > 0 && (
            <Txt variant="caption" color={colors.textSecondary} style={styles.count}>
              {compact(post.commentCount)} {post.commentCount === 1 ? "reply" : "replies"}
            </Txt>
          )}
        </Press>
        {post.impressions > 0 && (
          <View style={styles.stat} accessible accessibilityLabel={post.impressions === 1 ? "Read by 1 person" : `Read by ${post.impressions} people`}>
            <ReadersGlyph size={18} />
            <Txt variant="caption" color={colors.textMuted} style={styles.count}>
              {compact(post.impressions)}
            </Txt>
          </View>
        )}
        <View style={{ flex: 1 }} />
        <Press scaleTo={0.9} hitSlop={12} onPress={() => router.push(`/share/${post.id}`)} accessibilityLabel="Share as image">
          <SendGlyph />
        </Press>
      </View>
    </Pressable>
  );
});

/** Small overlapping faces of the people in the conversation. */
function Repliers({ people, ring }: { people: Post["repliers"]; ring: string }) {
  return (
    <View style={{ flexDirection: "row" }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {people.map((p, i) => (
        <View key={p.id} style={[styles.face, { marginLeft: i === 0 ? 0 : -7, zIndex: people.length - i, borderColor: ring }]}>
          <Avatar uri={p.avatarUrl} size={20} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  audience: { marginRight: -4 },
  card: {
    marginHorizontal: 16,
    marginBottom: 12,
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 10,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  detail: { marginHorizontal: 0, marginBottom: 0, borderRadius: 0, borderWidth: 0, borderBottomWidth: 1, backgroundColor: colors.bg, paddingTop: 20 },
  pressed: { backgroundColor: "#22213A" },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  author: { flexDirection: "row", alignItems: "center", gap: 12, flexShrink: 1 },
  meta: { flexDirection: "row", alignItems: "center", gap: 12 },
  body: { marginTop: 14, marginBottom: 12 },
  footer: { flexDirection: "row", alignItems: "center", gap: 20, paddingVertical: 6 },
  stat: { flexDirection: "row", alignItems: "center", gap: 7, minHeight: 32 },
  count: { fontFamily: fonts.medium, fontVariant: ["tabular-nums"] },
  face: { borderWidth: 1.5, borderRadius: 12 },
});
