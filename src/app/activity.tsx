import { useQueryClient } from "@tanstack/react-query";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useEffect, useMemo, useRef, useState, type ReactElement } from "react";
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Avatar } from "@/components/avatar";
import { ReadersGlyph } from "@/components/glyphs";
import { Press } from "@/components/press";
import { ActivitySkeleton } from "@/components/skeleton";
import { EmptyState, ErrorState } from "@/components/states";
import { Txt } from "@/components/txt";
import { api, type ActivityItem } from "@/lib/api";
import { keys, useActivity, type ActivityPages } from "@/lib/queries";
import { timeAgo } from "@/lib/time";
import { colors, fonts, gradients } from "@/theme";

type Row = { type: "label"; id: string; text: string } | { type: "item"; id: string; item: ActivityItem };

function Headline({ item }: { item: ActivityItem }) {
  const strong = { fontFamily: fonts.semibold, color: colors.text };
  if (item.kind === "milestone") {
    return (
      <Txt variant="body" color={colors.textSecondary}>
        <Txt style={strong}>{(item.count ?? 0).toLocaleString("en-IN")} people</Txt> have read your thought
      </Txt>
    );
  }
  return (
    <Txt variant="body" color={colors.textSecondary}>
      <Txt style={strong}>@{item.actor?.username ?? "someone"}</Txt>
      {item.kind === "reply" ? " replied to your thought" : " also replied"}
    </Txt>
  );
}

function ActivityRow({ item }: { item: ActivityItem }) {
  const milestone = item.kind === "milestone";
  return (
    <Press scaleTo={0.985} onPress={() => router.push(`/post/${item.post.id}`)} style={styles.row} accessibilityHint="Opens the thought">
      {milestone ? (
        <LinearGradient colors={gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.mark}>
          <ReadersGlyph size={20} color="#fff" />
        </LinearGradient>
      ) : (
        <Avatar uri={item.actor?.avatarUrl} size={40} />
      )}
      <View style={styles.body}>
        <View style={styles.top}>
          <View style={{ flex: 1 }}>
            <Headline item={item} />
          </View>
          <Txt variant="caption" color={colors.textMuted}>
            {timeAgo(item.createdAt)}
          </Txt>
          {item.unread && <View style={styles.dot} accessibilityLabel="New" />}
        </View>
        {!milestone && item.text ? (
          <Txt variant="body" numberOfLines={3} style={styles.reply}>
            {item.text}
          </Txt>
        ) : null}
        <Txt variant="caption" color={colors.textMuted} numberOfLines={1} style={styles.context}>
          {milestone ? `“${item.post.snippet}”` : `On “${item.post.snippet}”`}
        </Txt>
      </View>
    </Press>
  );
}

export default function Activity() {
  const insets = useSafeAreaInsets();
  const qc = useQueryClient();
  const query = useActivity();
  const [refreshing, setRefreshing] = useState(false);
  const markedUpTo = useRef<string | null>(null);

  const items = useMemo(() => {
    const seen = new Set<string>();
    return (query.data?.pages ?? []).flatMap((p) => p.items).filter((i) => !seen.has(i.id) && !!seen.add(i.id));
  }, [query.data]);

  // Opening the screen reads everything in it. The rows keep their "new" look for this visit.
  const newest = items[0]?.createdAt;
  useEffect(() => {
    if (!newest || markedUpTo.current === newest) return;
    markedUpTo.current = newest;
    api
      .readActivity(newest)
      .then(() =>
        qc.setQueryData<ActivityPages>(keys.activity, (d) =>
          d ? { ...d, pages: d.pages.map((p, i) => (i === 0 ? { ...p, unread: 0 } : p)) } : d
        )
      )
      .catch(() => undefined);
  }, [newest, qc]);

  const rows = useMemo<Row[]>(() => {
    const fresh = items.filter((i) => i.unread);
    const earlier = items.filter((i) => !i.unread);
    return [
      ...(fresh.length ? [{ type: "label" as const, id: "l-new", text: "New" }] : []),
      ...fresh.map((item) => ({ type: "item" as const, id: item.id, item })),
      ...(fresh.length && earlier.length ? [{ type: "label" as const, id: "l-earlier", text: "Earlier" }] : []),
      ...earlier.map((item) => ({ type: "item" as const, id: item.id, item })),
    ];
  }, [items]);

  const refresh = async () => {
    setRefreshing(true);
    await query.refetch();
    setRefreshing(false);
  };

  let state: ReactElement | undefined;
  if (query.isPending) state = <ActivitySkeleton />;
  else if (query.isError && !items.length) state = <ErrorState message={query.error.message} onRetry={() => query.refetch()} />;
  else if (!items.length)
    state = (
      <EmptyState
        title="Nothing here yet."
        body="When someone replies to you, or many people read your thought, you'll see it here."
        action="Write something"
        onAction={() => router.push("/compose")}
      />
    );

  return (
    <FlatList
      data={rows}
      keyExtractor={(r) => r.id}
      renderItem={({ item: r }) =>
        r.type === "label" ? (
          <Txt variant="label" color={colors.textMuted} style={styles.label}>
            {r.text}
          </Txt>
        ) : (
          <ActivityRow item={r.item} />
        )
      }
      ListHeaderComponent={state}
      ListFooterComponent={query.isFetchingNextPage ? <ActivityIndicator color={colors.violetSoft} style={{ marginVertical: 20 }} /> : undefined}
      onEndReached={() => query.hasNextPage && !query.isFetchingNextPage && query.fetchNextPage()}
      onEndReachedThreshold={0.5}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.violetSoft} colors={[colors.violet]} progressBackgroundColor={colors.surface} />
      }
      contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
      style={{ backgroundColor: colors.bg }}
      showsVerticalScrollIndicator={false}
    />
  );
}

const styles = StyleSheet.create({
  label: { paddingHorizontal: 20, paddingTop: 18, paddingBottom: 4 },
  row: { flexDirection: "row", gap: 14, paddingHorizontal: 20, paddingVertical: 14 },
  mark: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  body: { flex: 1, minWidth: 0 },
  top: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.violetSoft, marginTop: 8 },
  reply: { marginTop: 4 },
  context: { marginTop: 6 },
});
