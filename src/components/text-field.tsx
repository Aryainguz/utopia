import { Ionicons } from "@expo/vector-icons";
import { forwardRef, useState } from "react";
import { Pressable, StyleSheet, TextInput, View, type TextInputInstance, type TextInputProps } from "react-native";
import { Txt } from "@/components/txt";
import { colors, fonts, radius } from "@/theme";

type Props = TextInputProps & { label: string; error?: string | null; hint?: string; secure?: boolean };

export const TextField = forwardRef<TextInputInstance, Props>(function TextField({ label, error, hint, secure, style, ...rest }, ref) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(true);
  return (
    <View style={styles.wrap}>
      <Txt variant="caption" color={colors.textSecondary} style={styles.label}>
        {label}
      </Txt>
      <View style={[styles.box, focused && styles.focused, !!error && styles.error]}>
        <TextInput
          ref={ref}
          placeholderTextColor={colors.textMuted}
          selectionColor={colors.violetSoft}
          cursorColor={colors.violetSoft}
          secureTextEntry={secure && hidden}
          autoCapitalize="none"
          autoCorrect={false}
          accessibilityLabel={label}
          onFocus={(e) => (setFocused(true), rest.onFocus?.(e))}
          onBlur={(e) => (setFocused(false), rest.onBlur?.(e))}
          style={[styles.input, style]}
          {...rest}
        />
        {secure && (
          <Pressable
            hitSlop={12}
            onPress={() => setHidden((h) => !h)}
            accessibilityRole="button"
            accessibilityLabel={hidden ? "Show password" : "Hide password"}
          >
            <Ionicons name={hidden ? "eye-outline" : "eye-off-outline"} size={20} color={colors.textMuted} />
          </Pressable>
        )}
      </View>
      {error ? (
        <Txt variant="caption" color={colors.danger}>
          {error}
        </Txt>
      ) : hint ? (
        <Txt variant="caption" color={colors.textMuted}>
          {hint}
        </Txt>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  label: { marginLeft: 4 },
  box: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.surfaceHigh,
  },
  focused: { borderColor: colors.violetSoft, backgroundColor: "#211F33" },
  error: { borderColor: "rgba(239,68,68,0.6)" },
  input: { flex: 1, color: colors.text, fontFamily: fonts.medium, fontSize: 15, paddingVertical: 14 },
});
