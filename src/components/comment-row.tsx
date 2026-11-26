import { Ionicons } from "@expo/vector-icons";
import { memo } from "react";
import { Alert, Pressable, StyleSheet, View } from "react-native";
import { useActionSheet, type SheetAction } from "@/components/action-sheet";
import { Avatar } from "@/components/avatar";
import { openProfile } from "@/components/post-card";
import { Press } from "@/components/press";
import { useToast } from "@/components/toast";
import { Txt } from "@/components/txt";
import type { Comment } from "@/lib/api";
import { openReport } from "@/lib/post-actions";
import { useBlock, useDeleteComment } from "@/lib/queries";
import { timeAgo } from "@/lib/time";
import { OrgBadge } from "@/components/org-badge";
import { colors } from "@/theme";

export const CommentRow = memo(function CommentRow({ comment }: { comment: Comment }) {
  const sheet = useActionSheet();
  const toast = useToast();
  const del = useDeleteComment(comment.postId);
  const block = useBlock();

  const menu = () => {
    const actions: SheetAction[] = [];
    if (comment.canDelete) {
      actions.push({
        label: "Delete comment",
        icon: "trash-outline",
        destructive: true,
        onPress: () =>
          Alert.alert("Delete this comment?", undefined, [
            { text: "Cancel", style: "cancel" },
            { text: "Delete", style: "destructive", onPress: () => del.mutate(comment.id, { onError: (e) => toast(e.message, "error") }) },
          ]),
      });
    }
    if (!comment.isMine) {
      actions.push(
        { label: "Report comment", icon: "flag-outline", destructive: true, onPress: () => openReport("comment", comment.id, "this comment") },
        {
          label: `Block @${comment.author.username}`,
          icon: "ban-outline",
          destructive: true,
          onPress: () =>
            block.mutate(
              { userId: comment.author.id, blocked: true },
              { onSuccess: () => toast(`Blocked @${comment.author.username}`), onError: (e) => toast(e.message, "error") }
            ),
        }
      );
    }
    if (actions.length) sheet({ actions });
  };

  return (
    <Pressable onLongPress={menu} style={styles.row} accessibilityHint="Long press for options">
      <Pressable onPress={() => openProfile(comment.author.id, comment.isMine)} accessibilityLabel={`Profile of ${comment.author.username}`}>
        <Avatar uri={comment.author.avatarUrl} size={34} />
      </Pressable>
      <View style={{ flex: 1, gap: 2 }}>
        <View style={styles.top}>
          <Txt variant="label" numberOfLines={1} style={{ flexShrink: 1, fontSize: 13 }}>
            @{comment.author.username}
          </Txt>
          {comment.author.org && <OrgBadge name={comment.author.org.shortName} />}
          <Txt variant="caption" color={colors.textMuted}>
            {timeAgo(comment.createdAt)}
          </Txt>
          <View style={{ flex: 1 }} />
          <Press hitSlop={12} scaleTo={0.85} onPress={menu} accessibilityLabel="Comment options">
            <Ionicons name="ellipsis-horizontal" size={16} color={colors.textMuted} />
          </Press>
        </View>
        <Txt variant="body" color={colors.textSecondary} selectable>
          {comment.content}
        </Txt>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: 12, paddingHorizontal: 18, paddingVertical: 12 },
  top: { flexDirection: "row", alignItems: "center", gap: 8 },
});
