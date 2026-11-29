import { Ionicons } from "@expo/vector-icons";
import { useQueryClient } from "@tanstack/react-query";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useEffect, useRef, useState, type ComponentProps } from "react";
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, TextInput, View, type TextInputInstance } from "react-native";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Avatar } from "@/components/avatar";
import { Button } from "@/components/button";
import { OrgBadge } from "@/components/org-badge";
import { TextField } from "@/components/text-field";
import { Txt } from "@/components/txt";
import { api, ApiError } from "@/lib/api";
import { haptic } from "@/lib/haptics";
import { useSession } from "@/lib/session";
import { colors, fonts, gradients, radius } from "@/theme";
import { ease } from "@/theme/motion";

type Step = "email" | "code" | "done";
const RESEND_SECONDS = 30;

const maskEmail = (e: string) => {
  const [name, domain] = e.split("@");
  return `${name.slice(0, 1)}${"•".repeat(Math.max(2, Math.min(6, name.length - 1)))}@${domain}`;
};

export default function Verify() {
  const insets = useSafeAreaInsets();
  const { user, setUser } = useSession();
  const qc = useQueryClient();
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [orgName, setOrgName] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(0);
  const codeRef = useRef<TextInputInstance>(null);

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const send = async () => {
    const value = email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(value)) return setError("Enter your full college or work email.");
    setBusy(true);
    setError(null);
    try {
      const res = await api.verifyOrg(value);
      setOrgName(res.org.name);
      setCode("");
      setStep("code");
      setWait(RESEND_SECONDS);
      haptic.tap();
      setTimeout(() => codeRef.current?.focus(), 350);
    } catch (e) {
      setError((e as Error).message);
      haptic.warning();
    } finally {
      setBusy(false);
    }
  };

  const confirm = async (value: string) => {
    if (value.length !== 6 || busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await api.confirmOrg(value);
      setUser(res.user);
      // Your own posts now carry the badge, and the org feed exists.
      qc.invalidateQueries({ queryKey: ["posts"] });
      qc.invalidateQueries({ queryKey: ["me"] });
      haptic.success();
      setStep("done");
    } catch (e) {
      const err = e as ApiError;
      setError(err.message);
      setCode("");
      haptic.warning();
      if (err.code === "code_expired") setWait(0);
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={[styles.wrap, { paddingBottom: insets.bottom + 24 }]} keyboardShouldPersistTaps="handled">
        {step === "email" && (
          <Animated.View key="email" entering={FadeIn.duration(220)} style={{ gap: 22 }}>
            <Seal />
            <View style={{ gap: 8 }}>
              <Txt variant="title" style={{ fontSize: 28, lineHeight: 36 }}>
                Verified.{"\n"}Still anonymous.
              </Txt>
              <Txt variant="body" color={colors.textSecondary}>
                Show that you&apos;re from your college or company, without showing who you are.
              </Txt>
            </View>
            <View style={styles.points}>
              <Point icon="mail-unread-outline" title="We check your email once" body="A 6-digit code proves the inbox is yours." />
              <Point icon="eye-off-outline" title="Then we forget it" body="Your email is never stored or shown. Only your organisation's name stays." />
              <Point icon="people-outline" title="A feed just for your people" body="See and post to a feed only verified members can read." />
            </View>
            <TextField
              label="College or work email"
              value={email}
              onChangeText={(t) => {
                setEmail(t);
                setError(null);
              }}
              placeholder="you@thexitingway.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType="emailAddress"
              returnKeyType="send"
              onSubmitEditing={send}
              error={error}
              hint="Personal emails like Gmail can't prove an organisation."
            />
            <Button title="Send code" onPress={send} loading={busy} disabled={!email.trim()} />
          </Animated.View>
        )}

        {step === "code" && (
          <Animated.View key="code" entering={FadeInDown.duration(320).easing(ease)} style={{ gap: 22 }}>
            <View style={{ gap: 8 }}>
              <Txt variant="title" style={{ fontSize: 28, lineHeight: 36 }}>
                Check your inbox
              </Txt>
              <Txt variant="body" color={colors.textSecondary}>
                We sent a 6-digit code to {maskEmail(email.trim().toLowerCase())} to verify you at{" "}
                <Txt variant="bodyMedium">{orgName}</Txt>. It may take a minute, and can land in spam.
              </Txt>
            </View>
            <CodeBoxes
              ref={codeRef}
              value={code}
              error={!!error}
              onChange={(v) => {
                setCode(v);
                setError(null);
                if (v.length === 6) confirm(v);
              }}
            />
            {error && (
              <Txt variant="caption" color={colors.danger} style={{ marginTop: -10 }}>
                {error}
              </Txt>
            )}
            <Button title="Verify" onPress={() => confirm(code)} loading={busy} disabled={code.length !== 6} />
            <View style={styles.resendRow}>
              <Button title="Use another email" variant="ghost" size="sm" onPress={() => setStep("email")} />
              <Button title={wait > 0 ? `Resend in ${wait}s` : "Resend code"} variant="ghost" size="sm" disabled={wait > 0 || busy} onPress={send} />
            </View>
          </Animated.View>
        )}

        {step === "done" && user?.org && (
          <Animated.View key="done" entering={FadeIn.duration(320)} style={{ gap: 24, alignItems: "center", paddingTop: 24 }}>
            <Seal big />
            <View style={{ gap: 8, alignItems: "center" }}>
              <Txt variant="title" align="center" style={{ fontSize: 26, lineHeight: 34 }}>
                You&apos;re verified
              </Txt>
              <Txt variant="body" color={colors.textSecondary} align="center" style={{ maxWidth: 300 }}>
                People will see that you&apos;re from {user.org.name}. They still won&apos;t know who you are.
              </Txt>
            </View>
            <View style={styles.preview} accessible accessibilityLabel="Preview of how your posts look">
              <Avatar uri={user.avatarUrl} size={40} />
              <View style={{ gap: 4, flexShrink: 1 }}>
                <Txt variant="label">@{user.username}</Txt>
                <OrgBadge name={user.org.shortName} />
              </View>
            </View>
            <Txt variant="caption" color={colors.textMuted} align="center" style={{ maxWidth: 300 }}>
              A {user.org.shortName} tab is now on your home screen. You can hide the badge or leave anytime in Settings.
            </Txt>
            <Button title="Done" onPress={() => router.back()} style={{ alignSelf: "stretch" }} />
          </Animated.View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Seal({ big }: { big?: boolean }) {
  const s = big ? 96 : 64;
  return (
    <View style={{ width: s, height: s }}>
      <View style={[styles.glow, { width: s, height: s, borderRadius: s / 2 }]} />
      <LinearGradient colors={gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ width: s, height: s, borderRadius: s / 2, alignItems: "center", justifyContent: "center" }}>
        <Ionicons name="shield-checkmark" size={s * 0.46} color={colors.text} />
      </LinearGradient>
    </View>
  );
}

function Point({ icon, title, body }: { icon: ComponentProps<typeof Ionicons>["name"]; title: string; body: string }) {
  return (
    <View style={styles.point}>
      <View style={styles.pointIcon}>
        <Ionicons name={icon} size={18} color={colors.violetSoft} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Txt variant="label">{title}</Txt>
        <Txt variant="caption" color={colors.textSecondary}>
          {body}
        </Txt>
      </View>
    </View>
  );
}

/** Six boxes over one hidden input: works with paste and the keyboard's one-time-code suggestion. */
const CodeBoxes = ({ ref, value, onChange, error }: { ref: React.Ref<TextInputInstance>; value: string; onChange: (v: string) => void; error: boolean }) => {
  const inner = useRef<TextInputInstance>(null);
  return (
    <Pressable onPress={() => inner.current?.focus()} accessibilityLabel="Verification code" style={styles.boxes}>
      {Array.from({ length: 6 }, (_, i) => {
        const active = i === Math.min(value.length, 5);
        return (
          <View key={i} style={[styles.box, active && styles.boxActive, error && styles.boxError]}>
            <Txt style={styles.digit}>{value[i] ?? ""}</Txt>
          </View>
        );
      })}
      <TextInput
        ref={(node) => {
          inner.current = node;
          if (typeof ref === "function") ref(node);
          else if (ref) (ref as React.RefObject<TextInputInstance | null>).current = node;
        }}
        value={value}
        onChangeText={(t) => onChange(t.replace(/\D/g, "").slice(0, 6))}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="one-time-code"
        maxLength={6}
        style={styles.hidden}
        caretHidden
      />
    </Pressable>
  );
};

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 22, paddingTop: 12, gap: 22 },
  glow: { position: "absolute", backgroundColor: colors.violet, opacity: 0.35, transform: [{ scale: 1.35 }] },
  points: { gap: 16, padding: 16, borderRadius: radius.lg, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  point: { flexDirection: "row", gap: 12, alignItems: "flex-start" },
  pointIcon: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.violetGlow, alignItems: "center", justifyContent: "center" },
  boxes: { flexDirection: "row", justifyContent: "space-between" },
  box: {
    width: 48,
    height: 58,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  boxActive: { borderColor: colors.violetSoft },
  boxError: { borderColor: colors.danger },
  digit: { fontFamily: fonts.semibold, fontSize: 24, color: colors.text, fontVariant: ["tabular-nums"] },
  hidden: { position: "absolute", opacity: 0, width: 1, height: 1 },
  resendRow: { flexDirection: "row", justifyContent: "space-between" },
  preview: {
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
    alignSelf: "stretch",
    padding: 16,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
});
