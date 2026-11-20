import { Link } from "expo-router";
import { useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  ScrollView,
  StyleSheet,
  View,
  type TextInputInstance,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AvatarPicker } from "@/components/avatar-picker";
import { Button } from "@/components/button";
import { LegalChecks } from "@/components/legal-checks";
import { TextField } from "@/components/text-field";
import { Txt } from "@/components/txt";
import { haptic } from "@/lib/haptics";
import { useSession } from "@/lib/session";
import { validatePassword, validateUsername } from "@/lib/validate";
import { colors } from "@/theme";

export default function SignUp() {
  const { signUp } = useSession();
  const insets = useSafeAreaInsets();
  const [avatar, setAvatar] = useState<string | null>(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [adult, setAdult] = useState(false);
  const [terms, setTerms] = useState(false);
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pw = useRef<TextInputInstance>(null);

  const userErr = validateUsername(username);
  const passErr = validatePassword(password);
  const ready = !userErr && !passErr && adult && terms && !!avatar;

  const submit = async () => {
    setTouched(true);
    if (!ready || !avatar) {
      if (!adult || !terms)
        setError("Please confirm you're 18+ and accept the terms.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await signUp({ username, password, avatarUrl: avatar });
      haptic.success();
    } catch (e) {
      haptic.warning();
      setError((e as Error).message);
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior="padding"
      style={{ flex: 1, backgroundColor: colors.bg }}
    >
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + 56, paddingBottom: insets.bottom + 24 },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={{ gap: 6, marginBottom: 24 }}>
          <Txt variant="title">Become someone new.</Txt>
          <Txt variant="body" color={colors.textMuted}>
            Pick an avatar and a name.
          </Txt>
        </View>
        <AvatarPicker value={avatar} onChange={setAvatar} />
        <View style={{ gap: 18, marginTop: 28 }}>
          <TextField
            label="Username"
            placeholder="e.g. midnight.coder"
            value={username}
            onChangeText={setUsername}
            maxLength={20}
            autoComplete="username-new"
            returnKeyType="next"
            onSubmitEditing={() => pw.current?.focus()}
            error={touched || username.length > 2 ? userErr : null}
            hint="3–20 letters, numbers, _ or ."
          />
          <TextField
            ref={pw}
            label="Password"
            placeholder="At least 8 characters"
            secure
            value={password}
            onChangeText={setPassword}
            autoComplete="password-new"
            textContentType="newPassword"
            error={touched ? passErr : null}
          />
          <LegalChecks
            adult={adult}
            terms={terms}
            onAdult={(v) => {
              setAdult(v);
              setError(null);
            }}
            onTerms={(v) => {
              setTerms(v);
              setError(null);
            }}
          />
        </View>
        {error && (
          <Txt
            variant="caption"
            color={colors.danger}
            style={{ marginTop: 16 }}
          >
            {error}
          </Txt>
        )}
        <Button
          title="Create account"
          onPress={submit}
          loading={busy}
          disabled={touched && !ready}
          style={{ marginTop: 24 }}
        />
        <View style={styles.footer}>
          <Txt variant="body" color={colors.textMuted}>
            Already here?
          </Txt>
          <Link href="/sign-in" replace>
            <Txt variant="label" color={colors.violetSoft}>
              Log in
            </Txt>
          </Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 24, flexGrow: 1 },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
    marginTop: 24,
  },
});
