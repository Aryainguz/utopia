import { Image } from "expo-image";
import { useEffect, useMemo } from "react";
import { ActivityIndicator, FlatList, Pressable, StyleSheet, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { avatarSrc } from "@/components/avatar";
import { Txt } from "@/components/txt";
import { haptic } from "@/lib/haptics";
import { useAvatars } from "@/lib/queries";
import { colors } from "@/theme";

/** Big preview of the chosen avatar with a strip of choices underneath. */
export function AvatarPicker({ value, onChange }: { value: string | null; onChange: (url: string) => void }) {
  const { data, isLoading, isError, refetch } = useAvatars();
  const avatars = useMemo(() => data?.avatars ?? [], [data]);

  useEffect(() => {
    if (!value && avatars[0]) onChange(avatars[0]);
  }, [value, avatars, onChange]);

  return (
    <View style={{ alignItems: "center", gap: 16 }}>
      <View style={styles.preview}>
        {value ? (
          <Animated.View key={value} entering={FadeIn.duration(200)}>
            <Image source={{ uri: avatarSrc(value, 120) }} style={styles.big} contentFit="cover" transition={120} />
          </Animated.View>
        ) : (
          <ActivityIndicator color={colors.violetSoft} />
        )}
      </View>
      {isError ? (
        <Pressable onPress={() => refetch()} accessibilityRole="button">
          <Txt variant="caption" color={colors.violetSoft}>
            Couldn&apos;t load avatars. Tap to retry.
          </Txt>
        </Pressable>
      ) : (
        <FlatList
          data={avatars}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(u) => u}
          contentContainerStyle={{ gap: 10, paddingHorizontal: 24 }}
          style={{ alignSelf: "stretch", marginHorizontal: -24, flexGrow: 0 }}
          ListEmptyComponent={isLoading ? <ActivityIndicator color={colors.textMuted} /> : undefined}
          renderItem={({ item }) => {
            const selected = item === value;
            return (
              <Pressable
                onPress={() => {
                  haptic.tap();
                  onChange(item);
                }}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                accessibilityLabel="Avatar option"
                style={[styles.option, selected && styles.selected]}
              >
                <Image source={{ uri: avatarSrc(item, 56) }} style={styles.small} contentFit="cover" cachePolicy="memory-disk" />
              </Pressable>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  preview: {
    width: 116,
    height: 116,
    borderRadius: 58,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: colors.violetSoft,
    backgroundColor: colors.surface,
  },
  big: { width: 104, height: 104, borderRadius: 52 },
  option: { padding: 3, borderRadius: 30, borderWidth: 2, borderColor: "transparent" },
  selected: { borderColor: colors.violetSoft },
  small: { width: 50, height: 50, borderRadius: 25, backgroundColor: colors.surfaceHigh },
});
