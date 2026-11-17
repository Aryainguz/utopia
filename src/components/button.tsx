import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import type { ComponentProps } from "react";
import { ActivityIndicator, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { Press } from "@/components/press";
import { Txt } from "@/components/txt";
import { colors, gradients, radius } from "@/theme";

type Props = {
  title: string;
  onPress?: () => void;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  loading?: boolean;
  disabled?: boolean;
  icon?: ComponentProps<typeof Ionicons>["name"];
  size?: "md" | "sm";
  style?: StyleProp<ViewStyle>;
};

export function Button({ title, onPress, variant = "primary", loading, disabled, icon, size = "md", style }: Props) {
  const fg = variant === "ghost" ? colors.violetSoft : variant === "danger" ? colors.danger : colors.text;
  const height = size === "md" ? 54 : 40;
  const content = (
    <View style={[styles.row, { height }]}>
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <>
          {icon && <Ionicons name={icon} size={size === "md" ? 20 : 16} color={fg} />}
          <Txt variant="label" color={fg} style={size === "md" ? { fontSize: 15 } : { fontSize: 13 }}>
            {title}
          </Txt>
        </>
      )}
    </View>
  );
  return (
    <Press
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityLabel={title}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      style={[
        styles.base,
        { borderRadius: size === "md" ? radius.lg : radius.pill },
        variant === "secondary" && styles.secondary,
        variant === "danger" && styles.danger,
        style,
      ]}
    >
      {variant === "primary" ? (
        <LinearGradient colors={gradients.primary} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.fill}>
          {content}
        </LinearGradient>
      ) : (
        content
      )}
    </Press>
  );
}

const styles = StyleSheet.create({
  base: { overflow: "hidden" },
  fill: { alignSelf: "stretch" },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingHorizontal: 20 },
  secondary: { backgroundColor: colors.surfaceHigh, borderWidth: 1, borderColor: colors.border },
  danger: { backgroundColor: "rgba(239,68,68,0.1)", borderWidth: 1, borderColor: "rgba(239,68,68,0.3)" },
});
