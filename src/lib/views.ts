import { useCallback, useEffect, useRef } from "react";
import type { ListViewToken } from "react-native";
import { api, type Post } from "@/lib/api";

// Posts already reported this app session; the server also de-duplicates per person.
const reported = new Set<string>();
const VIEWABILITY = { itemVisiblePercentThreshold: 60, minimumViewTime: 600 };

/**
 * Counts a view when a post is at least 60% visible, batched and sent every few seconds.
 * Replaces v1, which bumped the view count of every post in the database on each feed load.
 */
export function useViewTracker() {
  const pending = useRef(new Set<string>());

  const flush = useCallback(() => {
    const ids = [...pending.current].slice(0, 50);
    if (!ids.length) return;
    ids.forEach((id) => pending.current.delete(id));
    api.views(ids).catch(() => ids.forEach((id) => reported.delete(id)));
  }, []);

  useEffect(() => {
    const t = setInterval(flush, 4000);
    return () => {
      clearInterval(t);
      flush();
    };
  }, [flush]);

  // FlatList does not allow this callback to change, so it has no dependencies.
  const onViewableItemsChanged = useCallback(({ viewableItems }: { viewableItems: ListViewToken[] }) => {
    for (const v of viewableItems) {
      const post = v.item as Post | undefined;
      if (!post || post.isMine || reported.has(post.id)) continue;
      reported.add(post.id);
      pending.current.add(post.id);
    }
  }, []);

  return { onViewableItemsChanged, viewabilityConfig: VIEWABILITY };
}
