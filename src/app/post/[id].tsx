import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { ActivityIndicator, FlatList, KeyboardAvoidingView, StyleSheet, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Avatar } from "@/components/avatar";
import { CommentRow } from "@/components/comment-row";
import { PostCard } from "@/components/post-card";
import { Press } from "@/components/press";
import { PostSkeleton } from "@/components/skeleton";
import { ErrorState } from "@/components/states";
import { useToast } from "@/components/toast";
import { Txt } from "@/components/txt";
import { LIMITS } from "@/lib/config";
import { haptic } from "@/lib/haptics";
import { useComments, useCreateComment, usePost } from "@/lib/queries";
import { maybeAskForNotifications } from "@/lib/notifications";
import { useSession } from "@/lib/session";
import { colors, fonts, radius } from "@/theme";

export default function PostScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { user } = useSession();
  const toast = useToast();
  const post = usePost(id);
  const comments = useComments(id);
  const create = useCreateComment(id);
  const [text, setText] = useState("");
  const list = useMemo(() => comments.data?.pages.flatMap((p) => p.comments) ?? [], [comments.data]);

  if (post.isPending) return <View style={styles.root}><PostSkeleton /></View>;
  if (post.isError) {
    return (
      <View style={styles.root}>
        <ErrorState message={post.error.message} onRetry={post.error.message.includes("isn't available") ? undefined : () => post.refetch()} />
      </View>
    );
  }

  const send = () => {
    const content = text.trim();
    if (!content) return;
    create.mutate(content, {
      onSuccess: () => {
        haptic.light();
        setText("");
        maybeAskForNotifications();
      },
      onError: (e) => toast(e.message, "error"),
    });
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.root} keyboardVerticalOffset={insets.top + 56}>
      <FlatList
        data={list}
        keyExtractor={(c) => c.id}
        renderItem={({ item }) => <CommentRow comment={item} />}
        ListHeaderComponent={
          <>
            <PostCard post={post.data.post} detail onDeleted={() => router.back()} />
            <Txt variant="label" color={colors.textMuted} style={styles.section}>
              {post.data.post.commentCount === 0 ? "No comments yet" : `Comments · ${post.data.post.commentCount}`}
            </Txt>
            {comments.isPending && <ActivityIndicator color={colors.violetSoft} style={{ marginTop: 16 }} />}
          </>
        }
        onEndReached={() => comments.hasNextPage && !comments.isFetchingNextPage && comments.fetchNextPage()}
        ListFooterComponent={comments.isFetchingNextPage ? <ActivityIndicator color={colors.violetSoft} style={{ margin: 16 }} /> : undefined}
        contentContainerStyle={{ paddingBottom: 16 }}
        keyboardShouldPersistTaps="handled"
      />
      <View style={[styles.composer, { paddingBottom: Math.max(insets.bottom, 10) }]}>
        <Avatar uri={user?.avatarUrl} size={32} />
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder="Add a kind comment…"
          placeholderTextColor={colors.textMuted}
          selectionColor={colors.violetSoft}
          cursorColor={colors.violetSoft}
          style={styles.input}
          multiline
          maxLength={LIMITS.comment}
          accessibilityLabel="Write a comment"
        />
        <Press scaleTo={0.88} onPress={send} disabled={!text.trim() || create.isPending} accessibilityLabel="Send comment" style={styles.send}>
          {create.isPending ? <ActivityIndicator color={colors.text} size="small" /> : <Ionicons name="arrow-up" size={20} color={colors.text} />}
        </Press>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  section: { paddingHorizontal: 18, paddingTop: 16, paddingBottom: 4 },
  composer: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 10,
    paddingHorizontal: 14,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.bgDeep,
  },
  input: {
    flex: 1,
    maxHeight: 120,
    minHeight: 40,
    paddingHorizontal: 14,
    paddingTop: 9,
    paddingBottom: 9,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    color: colors.text,
    fontFamily: fonts.regular,
    fontSize: 15,
  },
  send: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center", backgroundColor: colors.violet },
});
