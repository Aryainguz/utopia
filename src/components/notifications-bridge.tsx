import { useQueryClient } from "@tanstack/react-query";
import * as Notifications from "expo-notifications";
import { router, type Href } from "expo-router";
import { useEffect } from "react";
import { AppState } from "react-native";
import { markNotifiedUpTo, startActivityChecks } from "@/lib/activity-check";
import { permission, schedulePrompts } from "@/lib/notifications";
import { keys, useActivity } from "@/lib/queries";
import { useSession } from "@/lib/session";

function open(response: Notifications.NotificationResponse | null) {
  const url = response?.notification.request.content.data?.url;
  if (typeof url === "string" && url.startsWith("/")) router.push(url as Href);
}

/**
 * Mounted only while signed in: starts the background activity check, keeps evening questions
 * fresh, and opens tapped notifications.
 */
export function NotificationsBridge() {
  const { user } = useSession();
  const qc = useQueryClient();
  const userId = user?.id;
  const org = user?.org?.shortName ?? null;
  const activity = useActivity();
  const newest = activity.data?.pages[0]?.items[0]?.createdAt;

  useEffect(() => {
    if (!userId) return;
    const refresh = async () => {
      qc.invalidateQueries({ queryKey: keys.activity });
      if ((await permission()) !== "granted") return;
      startActivityChecks().catch(() => undefined);
      schedulePrompts(org).catch(() => undefined);
    };
    refresh();
    const sub = AppState.addEventListener("change", (s) => s === "active" && refresh());
    return () => sub.remove();
  }, [userId, org, qc]);

  // Anything the app has already loaded will be seen here, so the background check needn't announce it.
  useEffect(() => {
    if (newest) markNotifiedUpTo(newest).catch(() => undefined);
  }, [newest]);

  useEffect(() => {
    // Opened from a notification while the app was closed.
    const last = Notifications.getLastNotificationResponse();
    if (last) {
      const t = setTimeout(() => {
        open(last);
        Notifications.clearLastNotificationResponse();
      }, 0);
      return () => clearTimeout(t);
    }
  }, []);

  useEffect(() => {
    const sub = Notifications.addNotificationResponseReceivedListener(open);
    return () => sub.remove();
  }, []);

  return null;
}
