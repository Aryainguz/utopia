import { useState } from "react";
import { KeyboardAvoidingView, ScrollView, View } from "react-native";
import { Button } from "@/components/button";
import { Checkbox } from "@/components/checkbox";
import { TextField } from "@/components/text-field";
import { Txt } from "@/components/txt";
import { api } from "@/lib/api";
import { useSession } from "@/lib/session";
import { colors, radius } from "@/theme";

export default function DeleteAccount() {
  const { user, forget } = useSession();
  const [password, setPassword] = useState("");
  const [sure, setSure] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const remove = async () => {
    setBusy(true);
    setError(null);
    try {
      await api.deleteAccount(password);
      await forget();
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={{ padding: 24, gap: 18 }} keyboardShouldPersistTaps="handled">
        <View style={{ padding: 16, borderRadius: radius.lg, backgroundColor: "rgba(239,68,68,0.08)", borderWidth: 1, borderColor: "rgba(239,68,68,0.25)", gap: 6 }}>
          <Txt variant="label" color={colors.danger}>
            This can&apos;t be undone
          </Txt>
          <Txt variant="body" color={colors.textSecondary}>
            Deleting @{user?.username} removes your profile, every thought and comment you wrote and your blocks, right away.
          </Txt>
        </View>
        <TextField label="Enter your password to confirm" secure value={password} onChangeText={setPassword} error={error} autoComplete="current-password" />
        <Checkbox checked={sure} onChange={setSure}>
          <Txt variant="caption" color={colors.textSecondary}>
            I understand my account and posts will be permanently deleted.
          </Txt>
        </Checkbox>
        <Button title="Delete my account" variant="danger" onPress={remove} loading={busy} disabled={!sure || !password} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
