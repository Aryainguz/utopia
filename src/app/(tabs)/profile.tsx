import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "@/components/button";
import { PostList } from "@/components/post-list";
import { Press } from "@/components/press";
import { ProfileHeader } from "@/components/profile-header";
import { Txt } from "@/components/txt";
import { keys, useMe, useUserPosts } from "@/lib/queries";
import { useSession } from "@/lib/session";
import { colors } from "@/theme";

export default function Profile() {
  const insets = useSafeAreaInsets();
  const { user } = useSession();
  const me = useMe();
  const posts = useUserPosts(user?.id ?? "");
  if (!user) return null;

  const header = (
    <ProfileHeader
      user={me.data?.user ?? user}
      stats={me.data?.stats}
      actions={<Button title="Edit profile" icon="create-outline" variant="secondary" size="sm" style={{ flex: 1 }} onPress={() => router.push("/edit-profile")} />}
    />
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={[styles.bar, { paddingTop: insets.top + 8 }]}>
        <Txt variant="heading">Profile</Txt>
        <Press scaleTo={0.9} hitSlop={10} onPress={() => router.push("/settings")} accessibilityLabel="Settings">
          <Ionicons name="settings-outline" size={23} color={colors.text} />
        </Press>
      </View>
      <PostList
        query={posts}
        queryKey={keys.userPosts(user.id)}
        header={header}
        empty={{ title: "No thoughts yet.", body: "What's on your mind?", action: "Write your first", onAction: () => router.push("/compose") }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 18, paddingBottom: 6 },
});
