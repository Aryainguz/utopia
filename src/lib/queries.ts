import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
  type InfiniteData,
  type QueryClient,
} from "@tanstack/react-query";
import { api, type ActivityPage, type Audience, type Comment, type Feed, type Page, type Post } from "@/lib/api";

export const keys = {
  feed: (feed: Feed) => ["posts", "feed", feed] as const,
  userPosts: (id: string) => ["posts", "user", id] as const,
  post: (id: string) => ["post", id] as const,
  comments: (id: string) => ["comments", id] as const,
  user: (id: string) => ["user", id] as const,
  me: ["me"] as const,
  activity: ["activity"] as const,
  blocks: ["blocks"] as const,
  avatars: ["avatars"] as const,
  reports: (status: string) => ["reports", status] as const,
};

export type PostPages = InfiniteData<Page<"posts", Post>, unknown>;

export const flattenPosts = (data?: PostPages) => {
  const seen = new Set<string>();
  const out: Post[] = [];
  for (const page of data?.pages ?? []) {
    for (const p of page.posts) {
      if (seen.has(p.id)) continue;
      seen.add(p.id);
      out.push(p);
    }
  }
  return out;
};

/** Apply a change to one post in every list and detail view that holds it. */
export function patchPost(qc: QueryClient, id: string, patch: (p: Post) => Post) {
  qc.setQueriesData<PostPages>({ queryKey: ["posts"] }, (data) =>
    data
      ? { ...data, pages: data.pages.map((pg) => ({ ...pg, posts: pg.posts.map((p) => (p.id === id ? patch(p) : p)) })) }
      : data
  );
  qc.setQueryData<{ post: Post }>(keys.post(id), (d) => (d ? { post: patch(d.post) } : d));
}

export function removePosts(qc: QueryClient, match: (p: Post) => boolean) {
  qc.setQueriesData<PostPages>({ queryKey: ["posts"] }, (data) =>
    data ? { ...data, pages: data.pages.map((pg) => ({ ...pg, posts: pg.posts.filter((p) => !match(p)) })) } : data
  );
}

const infinite = <K extends readonly unknown[]>(queryKey: K, fn: (cursor?: string) => Promise<Page<"posts", Post>>, enabled = true) => ({
  queryKey,
  queryFn: ({ pageParam }: { pageParam: string | undefined }) => fn(pageParam),
  initialPageParam: undefined as string | undefined,
  getNextPageParam: (last: Page<"posts", Post>) => last.nextCursor ?? undefined,
  enabled,
});

export const useFeed = (feed: Feed, enabled = true) =>
  useInfiniteQuery(infinite(keys.feed(feed), (c) => api.feed(feed, c), enabled));
export const useUserPosts = (id: string) => useInfiniteQuery(infinite(keys.userPosts(id), (c) => api.userPosts(id, c), !!id));

export const usePost = (id: string) => useQuery({ queryKey: keys.post(id), queryFn: () => api.post(id), enabled: !!id });
export const useUser = (id: string) => useQuery({ queryKey: keys.user(id), queryFn: () => api.user(id), enabled: !!id });
export const useMe = () => useQuery({ queryKey: keys.me, queryFn: api.me });
export const useAvatars = () => useQuery({ queryKey: keys.avatars, queryFn: api.avatars, staleTime: 10 * 60_000 });
export const useBlocks = () => useQuery({ queryKey: keys.blocks, queryFn: api.myBlocks });

export type ActivityPages = InfiniteData<ActivityPage, unknown>;

/** Replies and readers milestones. Checked again every minute while the app is open. */
export const useActivity = () =>
  useInfiniteQuery({
    queryKey: keys.activity,
    queryFn: ({ pageParam }) => api.activity(pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    refetchInterval: 60_000,
  });

export const unreadActivity = (data?: ActivityPages) => data?.pages[0]?.unread ?? 0;

export const useComments = (postId: string) =>
  useInfiniteQuery({
    queryKey: keys.comments(postId),
    queryFn: ({ pageParam }) => api.comments(postId, pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    enabled: !!postId,
  });

export function useCreatePost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ content, audience }: { content: string; audience: Audience }) => api.createPost(content, audience),
    onSuccess: ({ post }) => {
      // Put the new post at the top of the feeds it belongs to, and my profile, right away.
      const feeds = post.audience ? [keys.feed("org")] : [keys.feed("latest"), ...(post.author.org ? [keys.feed("org")] : [])];
      for (const key of [...feeds, keys.userPosts(post.author.id)]) {
        qc.setQueryData<PostPages>(key, (data) =>
          data ? { ...data, pages: data.pages.map((pg, i) => (i === 0 ? { ...pg, posts: [post, ...pg.posts] } : pg)) } : data
        );
      }
      qc.invalidateQueries({ queryKey: keys.me });
    },
  });
}

export function useDeletePost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.deletePost(id),
    onSuccess: (_r, id) => {
      removePosts(qc, (p) => p.id === id);
      qc.removeQueries({ queryKey: keys.post(id) });
      qc.invalidateQueries({ queryKey: keys.me });
    },
  });
}

type CommentPages = InfiniteData<Page<"comments", Comment>, unknown>;

export function useCreateComment(postId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (content: string) => api.createComment(postId, content),
    onSuccess: ({ comment }) => {
      qc.setQueryData<CommentPages>(keys.comments(postId), (data) => {
        if (!data) return data;
        const pages = [...data.pages];
        const last = pages[pages.length - 1];
        pages[pages.length - 1] = { ...last, comments: [...last.comments, comment] };
        return { ...data, pages };
      });
      patchPost(qc, postId, (p) => ({ ...p, commentCount: p.commentCount + 1 }));
    },
  });
}

export function useDeleteComment(postId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.deleteComment(id),
    onSuccess: (_r, id) => {
      qc.setQueryData<CommentPages>(keys.comments(postId), (data) =>
        data ? { ...data, pages: data.pages.map((pg) => ({ ...pg, comments: pg.comments.filter((c) => c.id !== id) })) } : data
      );
      patchPost(qc, postId, (p) => ({ ...p, commentCount: Math.max(0, p.commentCount - 1) }));
    },
  });
}

export function useBlock() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, blocked }: { userId: string; blocked: boolean }) => api.block(userId, blocked),
    onSuccess: (_r, { userId, blocked }) => {
      if (blocked) removePosts(qc, (p) => p.author.id === userId);
      qc.invalidateQueries({ queryKey: ["posts"] });
      qc.invalidateQueries({ queryKey: ["comments"] });
      qc.invalidateQueries({ queryKey: keys.user(userId) });
      qc.invalidateQueries({ queryKey: keys.blocks });
    },
  });
}
