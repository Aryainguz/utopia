import * as Clipboard from "expo-clipboard";
import { router } from "expo-router";
import { Alert } from "react-native";
import { useActionSheet, type SheetAction } from "@/components/action-sheet";
import { useToast } from "@/components/toast";
import type { Post } from "@/lib/api";
import { haptic } from "@/lib/haptics";
import { useBlock, useDeletePost } from "@/lib/queries";

export function openReport(type: "post" | "comment" | "user", id: string, name: string) {
  router.push({ pathname: "/report", params: { type, id, name } });
}

/** The "•••" menu for a post. */
export function usePostMenu() {
  const sheet = useActionSheet();
  const toast = useToast();
  const del = useDeletePost();
  const block = useBlock();

  return (post: Post, opts?: { onDeleted?: () => void }) => {
    const actions: SheetAction[] = [
      { label: "Share as image", icon: "image-outline", onPress: () => router.push(`/share/${post.id}`) },
      {
        label: "Copy text",
        icon: "copy-outline",
        onPress: async () => {
          await Clipboard.setStringAsync(post.content);
          toast("Copied");
        },
      },
    ];
    if (post.isMine) {
      actions.push({
        label: "Delete post",
        icon: "trash-outline",
        destructive: true,
        onPress: () =>
          Alert.alert("Delete this post?", "It will be removed for everyone. This can't be undone.", [
            { text: "Cancel", style: "cancel" },
            {
              text: "Delete",
              style: "destructive",
              onPress: () =>
                del.mutate(post.id, {
                  onSuccess: () => {
                    haptic.success();
                    toast("Post deleted");
                    opts?.onDeleted?.();
                  },
                  onError: (e) => toast(e.message, "error"),
                }),
            },
          ]),
      });
    } else {
      actions.push(
        { label: "Report post", icon: "flag-outline", destructive: true, onPress: () => openReport("post", post.id, "this post") },
        {
          label: `Block @${post.author.username}`,
          icon: "ban-outline",
          destructive: true,
          onPress: () =>
            Alert.alert(
              `Block @${post.author.username}?`,
              "You won't see each other's posts or comments. They won't be told. You can unblock them in Settings.",
              [
                { text: "Cancel", style: "cancel" },
                {
                  text: "Block",
                  style: "destructive",
                  onPress: () =>
                    block.mutate(
                      { userId: post.author.id, blocked: true },
                      {
                        onSuccess: () => {
                          toast(`Blocked @${post.author.username}`);
                          opts?.onDeleted?.();
                        },
                        onError: (e) => toast(e.message, "error"),
                      }
                    ),
                },
              ]
            ),
        }
      );
    }
    sheet({ actions });
  };
}
