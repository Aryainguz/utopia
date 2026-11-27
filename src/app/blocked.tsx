import { FlatList, StyleSheet, View } from "react-native";
import { Avatar } from "@/components/avatar";
import { Button } from "@/components/button";
import { FeedSkeleton } from "@/components/skeleton";
import { EmptyState, ErrorState } from "@/components/states";
import { useToast } from "@/components/toast";
import { Txt } from "@/components/txt";
import { useBlock, useBlocks } from "@/lib/queries";
import { colors } from "@/theme";

export default function Blocked() {
  const blocks = useBlocks();
  const block = useBlock();
  const toast = useToast();

  if (blocks.isPending) return <View style={styles.root}><FeedSkeleton count={2} /></View>;
  if (blocks.isError) return <View style={styles.root}><ErrorState message={blocks.error.message} onRetry={() => blocks.refetch()} /></View>;

  return (
    <FlatList
      style={styles.root}
      data={blocks.data.users}
      keyExtractor={(u) => u.id}
      ListEmptyComponent={<EmptyState title="No one blocked." body="People you block can't see your posts, and you won't see theirs." />}
      renderItem={({ item }) => (
        <View style={styles.row}>
          <Avatar uri={item.avatarUrl} size={42} />
          <Txt variant="label" style={{ flex: 1 }} numberOfLines={1}>
            @{item.username}
          </Txt>
          <Button
            title="Unblock"
            size="sm"
            variant="secondary"
            onPress={() =>
              block.mutate({ userId: item.id, blocked: false }, { onSuccess: () => toast(`Unblocked @${item.username}`), onError: (e) => toast(e.message, "error") })
            }
          />
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  row: { flexDirection: "row", alignItems: "center", gap: 14, paddingHorizontal: 18, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.border },
});
