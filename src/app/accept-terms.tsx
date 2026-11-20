import { useState } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Avatar } from "@/components/avatar";
import { Button } from "@/components/button";
import { LegalChecks } from "@/components/legal-checks";
import { useToast } from "@/components/toast";
import { Txt } from "@/components/txt";
import { api } from "@/lib/api";
import { useSession } from "@/lib/session";
import { colors } from "@/theme";

/** Shown once to accounts created in the old app, before they can use the new one. */
export default function AcceptTerms() {
  const { user, setUser, signOut } = useSession();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const [adult, setAdult] = useState(false);
  const [terms, setTerms] = useState(false);
  const [busy, setBusy] = useState(false);

  const accept = async () => {
    setBusy(true);
    try {
      const { user: u } = await api.acceptTerms();
      setUser(u);
    } catch (e) {
      toast((e as Error).message, "error");
      setBusy(false);
    }
  };

  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={{ padding: 24, paddingTop: insets.top + 48, paddingBottom: insets.bottom + 24, flexGrow: 1 }}>
      <Avatar uri={user?.avatarUrl} size={72} ring />
      <View style={{ gap: 10, marginTop: 20, marginBottom: 28 }}>
        <Txt variant="title">Utopia has grown up, @{user?.username}.</Txt>
        <Txt variant="body" color={colors.textSecondary}>
          The new Utopia brings conversations, reporting and blocking, and a safer community. Before you continue, please confirm the
          following once.
        </Txt>
      </View>
      <LegalChecks adult={adult} terms={terms} onAdult={setAdult} onTerms={setTerms} />
      <View style={{ flex: 1, minHeight: 32 }} />
      <Button title="Continue" onPress={accept} loading={busy} disabled={!adult || !terms} />
      <Button title="Log out" variant="ghost" onPress={signOut} style={{ marginTop: 8 }} />
    </ScrollView>
  );
}
