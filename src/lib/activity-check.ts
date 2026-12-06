import AsyncStorage from "@react-native-async-storage/async-storage";
import * as BackgroundTask from "expo-background-task";
import * as Notifications from "expo-notifications";
import * as SecureStore from "expo-secure-store";
import * as TaskManager from "expo-task-manager";
import type { ActivityItem, ActivityPage } from "@/lib/api";
import { API_URL } from "@/lib/config";
import { TOKEN_KEY } from "@/lib/session-keys";

/**
 * Notifications without a push service (so no Firebase): every so often Android wakes the app
 * in the background, it asks the server for new activity, and shows anything new as a local
 * notification. Android decides the timing: at least 15 minutes apart, later when the battery is low.
 */
const TASK = "utopia-activity-check";
const UP_TO_KEY = "utopia.activity.notifiedUpTo";
const MINUTES = 15;

/** Activity up to this time was already notified or seen in the app. */
export async function markNotifiedUpTo(createdAt: string) {
  const prev = await AsyncStorage.getItem(UP_TO_KEY);
  if (!prev || createdAt > prev) await AsyncStorage.setItem(UP_TO_KEY, createdAt);
}

function content(item: ActivityItem): { title: string; body: string } {
  const who = item.actor ? `@${item.actor.username}` : "Someone";
  if (item.kind === "milestone") {
    return { title: `${(item.count ?? 0).toLocaleString("en-IN")} people have read your thought`, body: `“${item.post.snippet}”` };
  }
  return { title: item.kind === "reply" ? `${who} replied to your thought` : `${who} also replied`, body: item.text ?? "" };
}

function summary(items: ActivityItem[]): { title: string; body: string } {
  const names = [...new Set(items.flatMap((i) => (i.actor ? [`@${i.actor.username}`] : [])))];
  const body =
    names.length === 0
      ? "Your thoughts reached new readers."
      : names.length <= 2
        ? `${names.join(" and ")} replied.`
        : `${names.slice(0, 2).join(", ")} and ${names.length - 2} more replied.`;
  return { title: `${items.length} new in Activity`, body };
}

/** Fetch new activity and show it. Safe to run any time: the same item is never shown twice. */
export async function checkActivity() {
  const perm = await Notifications.getPermissionsAsync();
  if (!perm.granted) return;
  const token = await SecureStore.getItemAsync(TOKEN_KEY);
  if (!token) return;

  const res = await fetch(`${API_URL}/me/activity?limit=20`, { headers: { Authorization: `Bearer ${token}`, Accept: "application/json" } });
  if (!res.ok) return;
  const { items } = (await res.json()) as ActivityPage;
  if (!items.length) return;

  const upTo = await AsyncStorage.getItem(UP_TO_KEY);
  await markNotifiedUpTo(items[0].createdAt);
  // First run on this phone: start from now instead of replaying old activity.
  if (!upTo) return;

  const fresh = items.filter((i) => i.unread && i.notify && i.createdAt > upTo);
  if (!fresh.length) return;

  const show = (id: string, c: { title: string; body: string }, url: string, channelId: string) =>
    Notifications.scheduleNotificationAsync({
      identifier: id,
      content: { ...c, data: { kind: "activity", url } },
      trigger: { channelId },
    });

  if (fresh.length <= 3) {
    // Oldest first, so the newest ends up on top.
    for (const item of [...fresh].reverse()) {
      await show(item.id, content(item), `/post/${item.post.id}`, item.kind === "milestone" ? "milestones" : "replies");
    }
  } else {
    await show(`summary-${fresh[0].id}`, summary(fresh), "/activity", "replies");
  }
}

TaskManager.defineTask(TASK, async () => {
  try {
    await checkActivity();
    return BackgroundTask.BackgroundTaskResult.Success;
  } catch {
    return BackgroundTask.BackgroundTaskResult.Failed;
  }
});

export async function startActivityChecks() {
  if ((await BackgroundTask.getStatusAsync()) !== BackgroundTask.BackgroundTaskStatus.Available) return;
  if (await TaskManager.isTaskRegisteredAsync(TASK)) return;
  await BackgroundTask.registerTaskAsync(TASK, { minimumInterval: MINUTES });
}

/** On logout: stop checking and forget what was shown, so the next account starts fresh. */
export async function stopActivityChecks() {
  await AsyncStorage.removeItem(UP_TO_KEY);
  if (await TaskManager.isTaskRegisteredAsync(TASK)) await BackgroundTask.unregisterTaskAsync(TASK);
}
