import { useQueryClient, type QueryKey, type UseInfiniteQueryResult } from "@tanstack/react-query";
import { useCallback, useMemo, useRef, useState, type ReactElement } from "react";
import { ActivityIndicator, FlatList, RefreshControl, View, type NativeScrollEvent, type NativeSyntheticEvent } from "react-native";
import { PostCard } from "@/components/post-card";
import { FeedSkeleton } from "@/components/skeleton";
import { EmptyState, ErrorState } from "@/components/states";
import { useToast } from "@/components/toast";
import type { Post } from "@/lib/api";
import { flattenPosts, type PostPages } from "@/lib/queries";
import { useViewTracker } from "@/lib/views";
import { colors } from "@/theme";

type Props = {
  query: UseInfiniteQueryResult<PostPages, Error>;
  /** The query's key, so pull-to-refresh can drop older pages and reload only the newest one. */
  queryKey: QueryKey;
  header?: ReactElement;
  empty: { title: string; body?: string; action?: string; onAction?: () => void };
  contentTop?: number;
  contentBottom?: number;
  onScroll?: (e: NativeSyntheticEvent<NativeScrollEvent>) => void;
};

/** Infinite, pull-to-refresh list of posts with loading, empty and error states. */
export function PostList({ query, queryKey, header, empty, contentTop = 0, contentBottom = 24, onScroll }: Props) {
  const posts = useMemo(() => flattenPosts(query.data), [query.data]);
  const [refreshing, setRefreshing] = useState(false);
  const busy = useRef(false);
  const views = useViewTracker();
  const qc = useQueryClient();
  const toast = useToast();
  const { refetch } = query;

  // Refetching an infinite list reloads every page one by one (slow, and can fail halfway).
  // Keep only the first page, then reload just that: fast and always fresh at the top.
  const refresh = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setRefreshing(true);
    await qc.cancelQueries({ queryKey });
    qc.setQueryData<PostPages>(queryKey, (d) =>
      d && d.pages.length > 1 ? { pages: d.pages.slice(0, 1), pageParams: d.pageParams.slice(0, 1) } : d
    );
    const r = await refetch();
    busy.current = false;
    setRefreshing(false);
    if (r.isError) toast("Couldn't refresh. Check your connection.", "error");
  }, [qc, queryKey, refetch, toast]);

  const renderItem = useCallback(({ item }: { item: Post }) => <PostCard post={item} />, []);

  let body: ReactElement | null = null;
  if (query.isPending) body = <FeedSkeleton />;
  else if (query.isError && !posts.length) body = <ErrorState message={query.error.message} onRetry={() => query.refetch()} />;
  else if (!posts.length) body = <EmptyState {...empty} />;

  return (
    <FlatList
      data={posts}
      keyExtractor={(p) => p.id}
      renderItem={renderItem}
      ListHeaderComponent={
        <>
          {header}
          {body}
        </>
      }
      ListFooterComponent={
        query.isFetchingNextPage ? <ActivityIndicator color={colors.violetSoft} style={{ marginVertical: 20 }} /> : <View style={{ height: 8 }} />
      }
      onEndReached={() => !busy.current && query.hasNextPage && !query.isFetchingNextPage && !query.isRefetching && query.fetchNextPage()}
      onEndReachedThreshold={0.6}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.violetSoft} colors={[colors.violet]} progressBackgroundColor={colors.surface} progressViewOffset={contentTop} />
      }
      contentContainerStyle={{ paddingTop: contentTop, paddingBottom: contentBottom }}
      onViewableItemsChanged={views.onViewableItemsChanged}
      viewabilityConfig={views.viewabilityConfig}
      onScroll={onScroll}
      scrollEventThrottle={16}
      removeClippedSubviews
      windowSize={9}
      initialNumToRender={6}
      maxToRenderPerBatch={8}
      showsVerticalScrollIndicator={false}
    />
  );
}
