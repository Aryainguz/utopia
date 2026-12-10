import * as Application from "expo-application";
import { router } from "expo-router";
import { Alert, AppState, Linking, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { openLink } from "@/components/legal-checks";
import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useState } from "react";
import { SettingsGroup, SettingsRow, SettingsToggle } from "@/components/settings-row";
import { useToast } from "@/components/toast";
import { api } from "@/lib/api";
import { Txt } from "@/components/txt";
import { LINKS } from "@/lib/config";
import { startActivityChecks } from "@/lib/activity-check";
import { permission, promptsEnabled, requestPermission, schedulePrompts, setPromptsEnabled, type Permission } from "@/lib/notifications";
import { useSession } from "@/lib/session";
import { colors } from "@/theme";

export default function Settings() {
  const { user, signOut, setUser } = useSession();
  const insets = useSafeAreaInsets();
  const qc = useQueryClient();
  const toast = useToast();
  const [saving, setSaving] = useState(false);
  const org = user?.org ?? null;

  const [perm, setPerm] = useState<Permission | null>(null);
  const [prompts, setPrompts] = useState(true);
  const loadPerm = useCallback(() => {
    permission().then(setPerm);
    promptsEnabled().then(setPrompts);
  }, []);
  useEffect(() => {
    loadPerm();
    // Coming back from the phone's settings screen.
    const sub = AppState.addEventListener("change", (s) => s === "active" && loadPerm());
    return () => sub.remove();
  }, [loadPerm]);

  const turnOnNotifications = async () => {
    if (perm === "blocked") return Linking.openSettings();
    if (await requestPermission()) {
      setPerm("granted");
      startActivityChecks().catch(() => undefined);
      schedulePrompts(user?.org?.shortName ?? null);
    } else loadPerm();
  };
  const setPref = async (key: "notifyReplies" | "notifyMilestones", value: boolean) => {
    if (!user) return;
    setUser({ ...user, [key]: value });
    try {
      setUser((await api.updateMe({ [key]: value })).user);
    } catch (e) {
      setUser({ ...user, [key]: !value });
      toast((e as Error).message, "error");
    }
  };
  const togglePrompts = async (on: boolean) => {
    setPrompts(on);
    await setPromptsEnabled(on, user?.org?.shortName ?? null);
  };

  const refreshPosts = () => qc.invalidateQueries({ queryKey: ["posts"] });
  const setShowOrg = async (showOrg: boolean) => {
    if (!user || saving) return;
    setSaving(true);
    setUser({ ...user, showOrg });
    try {
      const res = await api.updateMe({ showOrg });
      setUser(res.user);
      refreshPosts();
    } catch (e) {
      setUser({ ...user, showOrg: !showOrg });
      toast((e as Error).message, "error");
    } finally {
      setSaving(false);
    }
  };
  const confirmLeave = () =>
    org &&
    Alert.alert(`Leave ${org.shortName}?`, `Your badge and the ${org.shortName} feed go away. Posts you made only for ${org.shortName} stay there. You can verify again later.`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Leave",
        style: "destructive",
        onPress: async () => {
          try {
            const res = await api.leaveOrg();
            setUser(res.user);
            refreshPosts();
            toast(`You left ${org.shortName}`);
          } catch (e) {
            toast((e as Error).message, "error");
          }
        },
      },
    ]);
  const confirmLogout = () =>
    Alert.alert("Log out?", "You can log back in with your username and password.", [
      { text: "Cancel", style: "cancel" },
      { text: "Log out", style: "destructive", onPress: signOut },
    ]);

  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={{ padding: 16, gap: 24, paddingBottom: insets.bottom + 32 }}>
      <SettingsGroup title="Account">
        <SettingsRow icon="person-circle-outline" label="Edit profile" value={user ? `@${user.username}` : undefined} onPress={() => router.push("/edit-profile")} />
        <SettingsRow icon="key-outline" label="Change password" onPress={() => router.push("/change-password")} />
        <SettingsRow icon="ban-outline" label="Blocked accounts" onPress={() => router.push("/blocked")} />
      </SettingsGroup>

      <SettingsGroup title="Organisation">
        {org ? (
          <>
            <SettingsRow icon="checkmark-circle" label={org.name} value="Verified" onPress={() => router.push("/verify")} />
            <SettingsToggle
              icon="ribbon-outline"
              label="Show badge on my posts"
              hint={user?.showOrg ? `People see "${org.shortName}" next to your name.` : `Hidden. Your public posts won't show in the ${org.shortName} feed.`}
              value={!!user?.showOrg}
              onChange={setShowOrg}
            />
            <SettingsRow icon="exit-outline" label="Leave organisation" danger onPress={confirmLeave} />
          </>
        ) : (
          <SettingsRow icon="shield-checkmark-outline" label="Verify your organisation" value="Optional" onPress={() => router.push("/verify")} />
        )}
      </SettingsGroup>

      <SettingsGroup title="Notifications">
        {perm !== null && perm !== "granted" && (
          <SettingsRow
            icon="notifications-off-outline"
            label="Notifications are off"
            value={perm === "blocked" ? "Open settings" : "Turn on"}
            onPress={turnOnNotifications}
          />
        )}
        <SettingsToggle
          icon="chatbubbles-outline"
          label="Replies"
          hint="When someone replies to you or a conversation you're in."
          value={user?.notifyReplies ?? true}
          onChange={(v) => setPref("notifyReplies", v)}
          disabled={perm !== "granted"}
        />
        <SettingsToggle
          icon="eye-outline"
          label="Readers"
          hint="When 10, 100, 1,000 people have read your thought."
          value={user?.notifyMilestones ?? true}
          onChange={(v) => setPref("notifyMilestones", v)}
          disabled={perm !== "granted"}
        />
        <SettingsToggle
          icon="moon-outline"
          label="Evening questions"
          hint="One good question, a few evenings a week."
          value={prompts}
          onChange={togglePrompts}
          disabled={perm !== "granted"}
        />
      </SettingsGroup>

      {user?.role === "ADMIN" && (
        <SettingsGroup title="Admin">
          <SettingsRow icon="shield-checkmark-outline" label="Moderation queue" onPress={() => router.push("/moderation")} />
        </SettingsGroup>
      )}

      <SettingsGroup title="Safety and policies">
        <SettingsRow icon="people-outline" label="Community Guidelines" external onPress={() => openLink(LINKS.guidelines)} />
        <SettingsRow icon="shield-outline" label="Child Safety Standards" external onPress={() => openLink(LINKS.childSafety)} />
        <SettingsRow icon="document-text-outline" label="Terms of Use" external onPress={() => openLink(LINKS.terms)} />
        <SettingsRow icon="lock-closed-outline" label="Privacy Policy" external onPress={() => openLink(LINKS.privacy)} />
      </SettingsGroup>

      <SettingsGroup>
        <SettingsRow icon="log-out-outline" label="Log out" onPress={confirmLogout} />
        <SettingsRow icon="trash-outline" label="Delete account" danger onPress={() => router.push("/delete-account")} />
      </SettingsGroup>

      <View style={{ alignItems: "center", gap: 2 }}>
        <Txt variant="caption" color={colors.textMuted}>
          Utopia {Application.nativeApplicationVersion ?? ""}
        </Txt>
        <Txt variant="tiny" color={colors.textMuted}>
          Software by The Xiting Way
        </Txt>
      </View>
    </ScrollView>
  );
}
