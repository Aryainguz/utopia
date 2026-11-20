import { Link } from "expo-router";
import { useRef, useState } from "react";
import { KeyboardAvoidingView, ScrollView, StyleSheet, View, type TextInputInstance } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "@/components/button";
import { LogoMark } from "@/components/logo";
import { TextField } from "@/components/text-field";
import { Txt } from "@/components/txt";
import { haptic } from "@/lib/haptics";
import { useSession } from "@/lib/session";
import { colors } from "@/theme";

export default function SignIn() {
  const { signIn } = useSession();
  const insets = useSafeAreaInsets();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pw = useRef<TextInputInstance>(null);

  const submit = async () => {
    if (!username.trim() || !password) return setError("Enter your username and password.");
    setBusy(true);
    setError(null);
    try {
      await signIn(username, password);
      haptic.success();
    } catch (e) {
      haptic.warning();
      setError((e as Error).message);
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top + 64, paddingBottom: insets.bottom + 24 }]} keyboardShouldPersistTaps="handled">
        <LogoMark size={52} />
        <View style={{ gap: 6, marginTop: 20, marginBottom: 28 }}>
          <Txt variant="title">Welcome back.</Txt>
          <Txt variant="body" color={colors.textMuted}>
            Log in to Utopia.
          </Txt>
        </View>
        <View style={{ gap: 18 }}>
          <TextField
            label="Username"
            placeholder="Your username"
            value={username}
            onChangeText={setUsername}
            autoComplete="username"
            textContentType="username"
            returnKeyType="next"
            onSubmitEditing={() => pw.current?.focus()}
          />
          <TextField
            ref={pw}
            label="Password"
            placeholder="Your password"
            secure
            value={password}
            onChangeText={setPassword}
            autoComplete="current-password"
            textContentType="password"
            returnKeyType="go"
            onSubmitEditing={submit}
            error={error}
          />
        </View>
        <Button title="Log in" onPress={submit} loading={busy} style={{ marginTop: 28 }} />
        <View style={styles.footer}>
          <Txt variant="body" color={colors.textMuted}>
            New to Utopia?
          </Txt>
          <Link href="/sign-up" replace>
            <Txt variant="label" color={colors.violetSoft}>
              Create an account
            </Txt>
          </Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 24, flexGrow: 1 },
  footer: { flexDirection: "row", justifyContent: "center", gap: 6, marginTop: 24 },
});
