import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import { AndroidImportance } from "expo-notifications";
import { Alert, Platform } from "react-native";
import { startActivityChecks } from "@/lib/activity-check";
import { orgPrompts, PROMPTS, type Prompt } from "@/lib/prompts";

const ASKED_KEY = "utopia.notifications.asked";
const PROMPTS_OFF_KEY = "utopia.prompts.off";
const RECENT_KEY = "utopia.prompts.recent";

// Prompts are for quiet moments, so they never pop up while the app is open. Activity does.
Notifications.setNotificationHandler({
  handleNotification: async (n) => {
    const quiet = n.request.content.data?.kind === "prompt";
    return { shouldShowBanner: !quiet, shouldShowList: !quiet, shouldPlaySound: false, shouldSetBadge: false };
  },
});

export async function ensureChannels() {
  if (Platform.OS !== "android") return;
  await Promise.all([
    Notifications.setNotificationChannelAsync("replies", {
      name: "Replies",
      description: "When someone replies to your thought or a conversation you're in.",
      importance: AndroidImportance.HIGH,
      lightColor: "#7C3AED",
    }),
    Notifications.setNotificationChannelAsync("milestones", {
      name: "Readers",
      description: "When many people have read your thought.",
      importance: AndroidImportance.DEFAULT,
    }),
    Notifications.setNotificationChannelAsync("prompts", {
      name: "Evening questions",
      description: "A question to think about, a few evenings a week.",
      importance: AndroidImportance.DEFAULT,
    }),
  ]);
}

export type Permission = "granted" | "undetermined" | "blocked";

export async function permission(): Promise<Permission> {
  const p = await Notifications.getPermissionsAsync();
  if (p.granted) return "granted";
  return p.canAskAgain ? "undetermined" : "blocked";
}

/** Ask the system. Channels must exist first on Android 13+, or the dialog won't appear. */
export async function requestPermission(): Promise<boolean> {
  await ensureChannels();
  const p = await Notifications.requestPermissionsAsync();
  return p.granted;
}

/**
 * Ask once, at a moment where it makes sense (after someone posts or replies).
 * A soft question first, so the one-time system dialog is only shown to people who want it.
 */
export async function maybeAskForNotifications() {
  if (await AsyncStorage.getItem(ASKED_KEY)) return;
  if ((await permission()) !== "undetermined") return;
  await AsyncStorage.setItem(ASKED_KEY, "1");
  Alert.alert(
    "Know when someone replies?",
    "We'll tell you when people reply to you, when your thought is read by many, and some evenings, one good question. Nothing else.",
    [
      { text: "Not now", style: "cancel" },
      {
        text: "Turn on",
        onPress: async () => {
          if (await requestPermission()) {
            await startActivityChecks();
            await schedulePrompts(null);
          }
        },
      },
    ]
  );
}

// ---- Evening questions (local, no server involved)

export async function promptsEnabled() {
  return (await AsyncStorage.getItem(PROMPTS_OFF_KEY)) !== "1";
}

export async function setPromptsEnabled(on: boolean, org: string | null) {
  await AsyncStorage.setItem(PROMPTS_OFF_KEY, on ? "0" : "1");
  if (on) await schedulePrompts(org);
  else await cancelPrompts();
}

export async function cancelPrompts() {
  const all = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    all.filter((n) => n.content.data?.kind === "prompt").map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier))
  );
}

const DAYS_AHEAD = [1, 2, 4, 6]; // about four evenings a week, never two surprises on the same night

function eveningAt(daysAhead: number) {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  // Somewhere between 7:30 pm and 10:15 pm, different every time.
  const minutes = 19 * 60 + 30 + Math.floor(Math.random() * 165);
  d.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0);
  return d;
}

/**
 * Replace upcoming questions with a fresh set. Called when the app opens, so people who come back
 * often get the same gentle rhythm, and nobody who has stopped opening the app is nagged for weeks.
 */
export async function schedulePrompts(org: string | null) {
  if (!(await promptsEnabled()) || (await permission()) !== "granted") return;
  await ensureChannels();
  await cancelPrompts();

  const recent: string[] = JSON.parse((await AsyncStorage.getItem(RECENT_KEY)) ?? "[]");
  const pool: Prompt[] = [...PROMPTS, ...(org ? orgPrompts(org) : [])].filter((p) => !recent.includes(p.title));
  const picks = pool.sort(() => Math.random() - 0.5).slice(0, DAYS_AHEAD.length);

  await Promise.all(
    picks.map((p, i) =>
      Notifications.scheduleNotificationAsync({
        content: {
          title: p.title,
          body: p.body,
          data: { kind: "prompt", url: p.action === "write" ? `/compose?prompt=${encodeURIComponent(p.title)}` : "/home" },
        },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: eveningAt(DAYS_AHEAD[i]), channelId: "prompts" },
      })
    )
  );
  // Remember the first one (the next to arrive) so it doesn't repeat soon.
  if (picks[0]) await AsyncStorage.setItem(RECENT_KEY, JSON.stringify([picks[0].title, ...recent].slice(0, 8)));
}
