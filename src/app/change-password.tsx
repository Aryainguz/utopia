import { router } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, ScrollView } from "react-native";
import { Button } from "@/components/button";
import { TextField } from "@/components/text-field";
import { useToast } from "@/components/toast";
import { Txt } from "@/components/txt";
import { api } from "@/lib/api";
import { haptic } from "@/lib/haptics";
import { useSession } from "@/lib/session";
import { validatePassword } from "@/lib/validate";
import { colors } from "@/theme";

export default function ChangePassword() {
  const { replaceToken } = useSession();
  const toast = useToast();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = async () => {
    const err = validatePassword(next) ?? (next !== confirm ? "The new passwords don't match" : null);
    if (err) return setError(err);
    setBusy(true);
    setError(null);
    try {
      const { token } = await api.changePassword({ currentPassword: current, newPassword: next });
      await replaceToken(token);
      haptic.success();
      toast("Password changed. Other devices were logged out.");
      router.back();
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={{ padding: 24, gap: 18 }} keyboardShouldPersistTaps="handled">
        <Txt variant="body" color={colors.textMuted}>
          Changing your password logs you out on every other device.
        </Txt>
        <TextField label="Current password" secure value={current} onChangeText={setCurrent} autoComplete="current-password" />
        <TextField label="New password" secure value={next} onChangeText={setNext} autoComplete="password-new" hint="At least 8 characters" />
        <TextField label="Confirm new password" secure value={confirm} onChangeText={setConfirm} autoComplete="password-new" error={error} />
        <Button title="Change password" onPress={save} loading={busy} disabled={!current || !next || !confirm} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
