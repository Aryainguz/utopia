import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { KeyboardAvoidingView, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { openLink } from "@/components/legal-checks";
import { Button } from "@/components/button";
import { Press } from "@/components/press";
import { TextField } from "@/components/text-field";
import { useToast } from "@/components/toast";
import { Txt } from "@/components/txt";
import { api, type ReportReason, type ReportTarget } from "@/lib/api";
import { LINKS } from "@/lib/config";
import { haptic } from "@/lib/haptics";
import { colors, radius } from "@/theme";

const REASONS: { value: ReportReason; label: string; hint: string }[] = [
  { value: "CHILD_SAFETY", label: "Child safety", hint: "Sexualises or endangers a minor, or grooming" },
  { value: "HARASSMENT", label: "Harassment or bullying", hint: "Targets, threatens or shames someone" },
  { value: "HATE", label: "Hate speech", hint: "Attacks people for who they are" },
  { value: "SELF_HARM", label: "Self-harm or suicide", hint: "Someone may be at risk" },
  { value: "SEXUAL_CONTENT", label: "Sexual content", hint: "Explicit or sexual material" },
  { value: "VIOLENCE", label: "Violence", hint: "Threats, or praising violence" },
  { value: "PERSONAL_INFO", label: "Personal information", hint: "Real names, numbers, addresses, photos" },
  { value: "SPAM", label: "Spam or scam", hint: "Ads, fake offers, repeated posts" },
  { value: "OTHER", label: "Something else", hint: "Breaks the guidelines in another way" },
];

export default function Report() {
  const { type, id, name } = useLocalSearchParams<{ type: ReportTarget; id: string; name?: string }>();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const qc = useQueryClient();
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [details, setDetails] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!reason) return;
    setBusy(true);
    try {
      await api.report({ targetType: type, targetId: id, reason, details: details.trim() || undefined });
      haptic.success();
      // The server may have hidden it already (child safety, or enough reports): refetch so it disappears.
      qc.invalidateQueries({ queryKey: ["posts"] });
      qc.invalidateQueries({ queryKey: ["comments"] });
      qc.invalidateQueries({ queryKey: ["post"] });
      toast(reason === "CHILD_SAFETY" ? "Thank you. It's hidden now and we'll review it first." : "Thanks. Our team will review it.");
      router.back();
    } catch (e) {
      toast((e as Error).message, "error");
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 24, gap: 10 }} keyboardShouldPersistTaps="handled">
        <Txt variant="heading">Why are you reporting {name ?? "this"}?</Txt>
        <Txt variant="caption" color={colors.textMuted} style={{ marginBottom: 6 }}>
          Your report is anonymous. The person won&apos;t know who reported them.
        </Txt>
        {REASONS.map((r) => {
          const selected = reason === r.value;
          return (
            <Press
              key={r.value}
              scaleTo={0.98}
              onPress={() => {
                haptic.tap();
                setReason(r.value);
              }}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              style={[styles.option, selected && styles.selected]}
            >
              <View style={{ flex: 1, gap: 2 }}>
                <Txt variant="label">{r.label}</Txt>
                <Txt variant="caption" color={colors.textMuted}>
                  {r.hint}
                </Txt>
              </View>
              <Ionicons name={selected ? "radio-button-on" : "radio-button-off"} size={22} color={selected ? colors.violetSoft : colors.textMuted} />
            </Press>
          );
        })}
        {reason === "CHILD_SAFETY" && (
          <View style={styles.notice}>
            <Txt variant="caption" color={colors.textSecondary}>
              The content will be hidden right away and reviewed first. If a child is in immediate danger, call 112 or Childline 1098.{" "}
              <Txt variant="caption" color={colors.violetSoft} onPress={() => openLink(LINKS.childSafety)}>
                Our child safety standards
              </Txt>
            </Txt>
          </View>
        )}
        {reason === "SELF_HARM" && (
          <View style={styles.notice}>
            <Txt variant="caption" color={colors.textSecondary}>
              If someone is in danger right now, call 112. Tele MANAS (14416) offers free, 24-hour mental health support in India.
            </Txt>
          </View>
        )}
        <View style={{ marginTop: 8 }}>
          <TextField label="Anything else? (optional)" value={details} onChangeText={setDetails} multiline maxLength={500} placeholder="Add details that help us review" />
        </View>
        <Button title="Submit report" onPress={submit} loading={busy} disabled={!reason} style={{ marginTop: 12 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  selected: { borderColor: colors.violetSoft, backgroundColor: "#211F33" },
  notice: { padding: 14, borderRadius: radius.md, backgroundColor: colors.violetGlow, borderWidth: 1, borderColor: "rgba(167,139,250,0.3)" },
});
