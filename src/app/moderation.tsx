import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { useState } from "react";
import { Alert, FlatList, StyleSheet, View } from "react-native";
import { Avatar } from "@/components/avatar";
import { Button } from "@/components/button";
import { Segmented } from "@/components/segmented";
import { FeedSkeleton } from "@/components/skeleton";
import { EmptyState, ErrorState } from "@/components/states";
import { useToast } from "@/components/toast";
import { Txt } from "@/components/txt";
import { api, type AdminReport } from "@/lib/api";
import { keys } from "@/lib/queries";
import { timeAgo } from "@/lib/time";
import { colors, radius } from "@/theme";

type Status = "OPEN" | "ACTIONED" | "DISMISSED";
const REASON_LABEL: Record<string, string> = {
  CHILD_SAFETY: "Child safety",
  HARASSMENT: "Harassment",
  HATE: "Hate speech",
  SELF_HARM: "Self-harm",
  SEXUAL_CONTENT: "Sexual content",
  VIOLENCE: "Violence",
  PERSONAL_INFO: "Personal info",
  SPAM: "Spam",
  OTHER: "Other",
};

function ReportCard({ r, onAct }: { r: AdminReport; onAct: (r: AdminReport, a: "dismiss" | "remove_content" | "ban_user") => void }) {
  const author = r.post?.user ?? r.comment?.user ?? r.targetUser;
  const kind = r.post ? "Post" : r.comment ? "Comment" : r.targetUser ? "Account" : "Deleted item";
  const urgent = r.reason === "CHILD_SAFETY";
  return (
    <View style={[styles.card, urgent && styles.urgent]}>
      <View style={styles.top}>
        <Txt variant="label" color={urgent ? colors.danger : colors.violetSoft}>
          {REASON_LABEL[r.reason]} · {kind}
        </Txt>
        <Txt variant="caption" color={colors.textMuted}>
          {timeAgo(r.createdAt)}
        </Txt>
      </View>
      {author && (
        <View style={styles.author}>
          <Avatar uri={author.avatarUrl} size={26} />
          <Txt variant="caption" color={colors.textSecondary}>
            @{author.username}
            {author.banned ? " · banned" : ""}
          </Txt>
        </View>
      )}
      {r.contentSnapshot && (
        <Txt variant="body" style={styles.snapshot}>
          {r.contentSnapshot}
        </Txt>
      )}
      {r.details && (
        <Txt variant="caption" color={colors.textMuted}>
          Reporter note: {r.details}
        </Txt>
      )}
      {r.post && (
        <Txt variant="caption" color={colors.violetSoft} onPress={() => router.push(`/post/${r.post!.id}`)}>
          {r.post.hidden ? "Hidden from everyone" : "Visible"} · open post
        </Txt>
      )}
      {r.status === "OPEN" && (
        <View style={styles.actions}>
          <Button title="Dismiss" size="sm" variant="secondary" onPress={() => onAct(r, "dismiss")} style={{ flex: 1 }} />
          {(r.post || r.comment) && <Button title="Remove" size="sm" variant="secondary" onPress={() => onAct(r, "remove_content")} style={{ flex: 1 }} />}
          {author && !author.banned && <Button title="Ban" size="sm" variant="danger" onPress={() => onAct(r, "ban_user")} style={{ flex: 1 }} />}
        </View>
      )}
    </View>
  );
}

export default function Moderation() {
  const [status, setStatus] = useState<Status>("OPEN");
  const qc = useQueryClient();
  const toast = useToast();
  const q = useInfiniteQuery({
    queryKey: keys.reports(status),
    queryFn: ({ pageParam }) => api.adminReports(status, pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (l) => l.nextCursor ?? undefined,
  });
  const reports = q.data?.pages.flatMap((p) => p.reports) ?? [];

  const act = (r: AdminReport, action: "dismiss" | "remove_content" | "ban_user") => {
    const run = () =>
      api
        .moderate(r.id, action)
        .then(() => {
          toast(action === "ban_user" ? "User banned" : action === "dismiss" ? "Dismissed" : "Content removed");
          qc.invalidateQueries({ queryKey: ["reports"] });
          qc.invalidateQueries({ queryKey: ["posts"] });
        })
        .catch((e) => toast(e.message, "error"));
    if (action === "ban_user") {
      Alert.alert("Ban this account?", "They'll be signed out everywhere and their posts hidden.", [
        { text: "Cancel", style: "cancel" },
        { text: "Ban", style: "destructive", onPress: run },
      ]);
    } else run();
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ padding: 16 }}>
        <Segmented<Status>
          value={status}
          onChange={setStatus}
          options={[
            { value: "OPEN", label: `Open${q.data ? ` · ${q.data.pages[0].openCount}` : ""}` },
            { value: "ACTIONED", label: "Actioned" },
            { value: "DISMISSED", label: "Dismissed" },
          ]}
        />
      </View>
      {q.isPending ? (
        <FeedSkeleton count={3} />
      ) : q.isError ? (
        <ErrorState message={q.error.message} onRetry={() => q.refetch()} />
      ) : (
        <FlatList
          data={reports}
          keyExtractor={(r) => r.id}
          renderItem={({ item }) => <ReportCard r={item} onAct={act} />}
          ListEmptyComponent={<EmptyState title="All clear." body="No reports here." />}
          onEndReached={() => q.hasNextPage && q.fetchNextPage()}
          contentContainerStyle={{ paddingBottom: 32 }}
          onRefresh={() => q.refetch()}
          refreshing={q.isRefetching}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { marginHorizontal: 16, marginBottom: 12, padding: 16, gap: 10, borderRadius: radius.lg, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  urgent: { borderColor: "rgba(239,68,68,0.5)" },
  top: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  author: { flexDirection: "row", alignItems: "center", gap: 8 },
  snapshot: { padding: 12, borderRadius: radius.md, backgroundColor: colors.bg },
  actions: { flexDirection: "row", gap: 8, marginTop: 4 },
});
