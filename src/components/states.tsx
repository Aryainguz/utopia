import { Image } from "expo-image";
import { StyleSheet, View } from "react-native";
import { Button } from "@/components/button";
import { Txt } from "@/components/txt";
import { colors } from "@/theme";

export function EmptyState({ title, body, action, onAction }: { title: string; body?: string; action?: string; onAction?: () => void }) {
  return (
    <View style={styles.wrap}>
      <Image source={require("@/assets/images/noposts.png")} style={styles.img} contentFit="contain" />
      <Txt variant="heading" align="center">
        {title}
      </Txt>
      {body && (
        <Txt variant="body" color={colors.textMuted} align="center">
          {body}
        </Txt>
      )}
      {action && onAction && <Button title={action} onPress={onAction} size="sm" style={{ marginTop: 8, alignSelf: "center" }} />}
    </View>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <View style={styles.wrap}>
      <Txt variant="heading" align="center">
        Couldn&apos;t load this
      </Txt>
      <Txt variant="body" color={colors.textMuted} align="center">
        {message}
      </Txt>
      {onRetry && <Button title="Try again" icon="refresh" variant="secondary" size="sm" onPress={onRetry} style={{ marginTop: 8, alignSelf: "center" }} />}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: "stretch", paddingHorizontal: 40, paddingVertical: 48, gap: 8 },
  img: { width: 150, height: 150, alignSelf: "center", marginBottom: 8, opacity: 0.9 },
});
