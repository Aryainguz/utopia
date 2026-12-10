import { Ionicons } from "@expo/vector-icons";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { Alert, View } from "react-native";
import { useActionSheet } from "@/components/action-sheet";
import { Button } from "@/components/button";
import { PostList } from "@/components/post-list";
import { Press } from "@/components/press";
import { ProfileHeader } from "@/components/profile-header";
import { FeedSkeleton } from "@/components/skeleton";
import { ErrorState } from "@/components/states";
import { useToast } from "@/components/toast";
import { openReport } from "@/lib/post-actions";
import { keys, useBlock, useUser, useUserPosts } from "@/lib/queries";
import { colors } from "@/theme";

export default function UserScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const profile = useUser(id);
  const posts = useUserPosts(id);
  const block = useBlock();
  const sheet = useActionSheet();
  const toast = useToast();

  if (profile.isPending) return <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: 24 }}><FeedSkeleton count={2} /></View>;
  if (profile.isError) return <View style={{ flex: 1, backgroundColor: colors.bg }}><ErrorState message={profile.error.message} /></View>;

  const { user, stats, blockedByMe, isMe } = profile.data;
  if (isMe) {
    router.replace("/profile");
    return null;
  }
  const setBlocked = (blocked: boolean) =>
    block.mutate(
      { userId: user.id, blocked },
      { onSuccess: () => toast(blocked ? `Blocked @${user.username}` : `Unblocked @${user.username}`), onError: (e) => toast(e.message, "error") }
    );

  const menu = () =>
    sheet({
      title: `@${user.username}`,
      actions: [
        { label: "Report account", icon: "flag-outline", destructive: true, onPress: () => openReport("user", user.id, `@${user.username}`) },
        blockedByMe
          ? { label: "Unblock", icon: "checkmark-circle-outline", onPress: () => setBlocked(false) }
          : {
              label: "Block",
              icon: "ban-outline",
              destructive: true,
              onPress: () =>
                Alert.alert(`Block @${user.username}?`, "You won't see each other's posts or comments. They won't be told.", [
                  { text: "Cancel", style: "cancel" },
                  { text: "Block", style: "destructive", onPress: () => setBlocked(true) },
                ]),
            },
      ],
    });

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Press hitSlop={12} scaleTo={0.85} onPress={menu} accessibilityLabel="More options">
              <Ionicons name="ellipsis-horizontal" size={22} color={colors.text} />
            </Press>
          ),
        }}
      />
      {blockedByMe ? (
        <View>
          <ProfileHeader user={user} />
          <View style={{ paddingHorizontal: 24 }}>
            <Button title="Unblock" variant="secondary" onPress={() => setBlocked(false)} loading={block.isPending} />
          </View>
        </View>
      ) : (
        <PostList query={posts} queryKey={keys.userPosts(id)} header={<ProfileHeader user={user} stats={stats} />} empty={{ title: "No thoughts yet." }} />
      )}
    </View>
  );
}
