import { Ionicons } from "@expo/vector-icons";
import type { ComponentProps, ReactNode } from "react";
import { StyleSheet, Switch, View } from "react-native";
import { Press } from "@/components/press";
import { Txt } from "@/components/txt";
import { colors, radius } from "@/theme";

type Props = {
  icon: ComponentProps<typeof Ionicons>["name"];
  label: string;
  onPress: () => void;
  danger?: boolean;
  value?: string;
  external?: boolean;
};

export function SettingsRow({ icon, label, onPress, danger, value, external }: Props) {
  const color = danger ? colors.danger : colors.text;
  return (
    <Press scaleTo={0.985} onPress={onPress} style={styles.row} accessibilityRole={external ? "link" : "button"}>
      <View style={[styles.icon, danger && { backgroundColor: "rgba(239,68,68,0.12)" }]}>
        <Ionicons name={icon} size={18} color={danger ? colors.danger : colors.violetSoft} />
      </View>
      <Txt variant="bodyMedium" color={color} style={{ flex: 1 }}>
        {label}
      </Txt>
      {value && (
        <Txt variant="caption" color={colors.textMuted}>
          {value}
        </Txt>
      )}
      <Ionicons name={external ? "open-outline" : "chevron-forward"} size={18} color={colors.textMuted} />
    </Press>
  );
}

/** A row with an on/off switch. */
export function SettingsToggle({ icon, label, hint, value, onChange, disabled }: { icon: ComponentProps<typeof Ionicons>["name"]; label: string; hint?: string; value: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    // Disabled rows fade, so a switch that can't work right now doesn't look active.
    <View style={[styles.row, disabled && { opacity: 0.45 }]} accessibilityState={{ disabled: !!disabled }}>
      <View style={styles.icon}>
        <Ionicons name={icon} size={18} color={colors.violetSoft} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Txt variant="bodyMedium">{label}</Txt>
        {hint && (
          <Txt variant="caption" color={colors.textMuted}>
            {hint}
          </Txt>
        )}
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        disabled={disabled}
        trackColor={{ false: colors.surfaceHigh, true: colors.violet }}
        thumbColor={value ? colors.text : colors.textSecondary}
        accessibilityLabel={label}
      />
    </View>
  );
}

export function SettingsGroup({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <View style={{ gap: 8 }}>
      {title && (
        <Txt variant="caption" color={colors.textMuted} style={{ marginLeft: 6 }}>
          {title}
        </Txt>
      )}
      <View style={styles.group}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  group: { borderRadius: radius.lg, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, overflow: "hidden" },
  row: { flexDirection: "row", alignItems: "center", gap: 14, paddingHorizontal: 16, paddingVertical: 14 },
  icon: { width: 34, height: 34, borderRadius: 10, alignItems: "center", justifyContent: "center", backgroundColor: colors.violetGlow },
});
