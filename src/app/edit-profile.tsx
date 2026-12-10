import { useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AvatarPicker } from "@/components/avatar-picker";
import { Button } from "@/components/button";
import { TextField } from "@/components/text-field";
import { useToast } from "@/components/toast";
import { api } from "@/lib/api";
import { LIMITS } from "@/lib/config";
import { haptic } from "@/lib/haptics";
import { keys } from "@/lib/queries";
import { useSession } from "@/lib/session";
import { validateUsername } from "@/lib/validate";
import { colors } from "@/theme";

export default function EditProfile() {
  const { user, setUser } = useSession();
  const qc = useQueryClient();
  const toast = useToast();
  const insets = useSafeAreaInsets();
  const [avatar, setAvatar] = useState<string | null>(user?.avatarUrl ?? null);
  const [username, setUsername] = useState(user?.username ?? "");
  const [bio, setBio] = useState(user?.bio ?? "");
  const [busy, setBusy] = useState(false);
  if (!user) return null;

  const userErr = validateUsername(username);
  const changed = avatar !== user.avatarUrl || username.trim() !== user.username || bio.trim() !== (user.bio ?? "");

  const save = async () => {
    if (userErr || !changed) return;
    setBusy(true);
    try {
      const { user: u } = await api.updateMe({
        ...(avatar !== user.avatarUrl && avatar ? { avatarUrl: avatar } : {}),
        ...(username.trim() !== user.username ? { username: username.trim() } : {}),
        ...(bio.trim() !== (user.bio ?? "") ? { bio: bio.trim() || null } : {}),
      });
      setUser(u);
      // Names and avatars appear inside cached posts; refresh them.
      qc.invalidateQueries({ queryKey: ["posts"] });
      qc.invalidateQueries({ queryKey: keys.me });
      haptic.success();
      toast("Profile updated");
      router.back();
    } catch (e) {
      toast((e as Error).message, "error");
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: insets.bottom + 24, gap: 20 }} keyboardShouldPersistTaps="handled">
        <AvatarPicker value={avatar} onChange={setAvatar} />
        <View style={{ gap: 18 }}>
          <TextField label="Username" value={username} onChangeText={setUsername} maxLength={20} error={userErr} />
          <TextField
            label="Bio"
            value={bio}
            onChangeText={setBio}
            maxLength={LIMITS.bio}
            placeholder="yet another dreamer"
            multiline
            hint={`${bio.length}/${LIMITS.bio} · shown under your name`}
            autoCapitalize="sentences"
            autoCorrect
          />
        </View>
        <Button title="Save" onPress={save} loading={busy} disabled={!changed || !!userErr} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
