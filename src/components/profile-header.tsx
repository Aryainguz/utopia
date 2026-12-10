import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { Avatar } from "@/components/avatar";
import { OrgBadge } from "@/components/org-badge";
import { Txt } from "@/components/txt";
import type { Stats } from "@/lib/api";

import { compact, joinedLabel } from "@/lib/time";
import { colors, radius } from "@/theme";

type HeaderUser = { avatarUrl: string; username: string; bio: string | null; createdAt: string; org: { name: string; shortName: string } | null };

export function ProfileHeader({ user, stats, actions }: { user: HeaderUser; stats?: Stats; actions?: ReactNode }) {
  return (
    <View style={styles.wrap}>
      <Avatar uri={user.avatarUrl} size={88} ring />
      <Txt variant="title" align="center" style={{ marginTop: 14 }}>
        @{user.username}
      </Txt>
      {user.org && (
        <View style={{ marginTop: 2, marginBottom: 4 }}>
          <OrgBadge name={user.org.name} size="md" />
        </View>
      )}
      {!!user.bio && (
        <Txt variant="body" color={colors.textSecondary} align="center" style={{ maxWidth: 320 }}>
          {user.bio}
        </Txt>
      )}
      <Txt variant="caption" color={colors.textMuted} style={{ marginTop: 2 }}>
        {joinedLabel(user.createdAt)}
      </Txt>
      {stats && (
        <View style={styles.stats}>
          <Stat value={stats.postCount} label={stats.postCount === 1 ? "thought" : "thoughts"} />
          <View style={styles.divider} />
          <Stat value={stats.viewsReceived} label={stats.viewsReceived === 1 ? "reader" : "readers"} />
        </View>
      )}
      {actions && <View style={styles.actions}>{actions}</View>}
    </View>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <View style={{ alignItems: "center", flex: 1 }}>
      <Txt variant="heading" style={{ fontVariant: ["tabular-nums"] }}>
        {compact(value)}
      </Txt>
      <Txt variant="caption" color={colors.textMuted}>
        {label}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: "center", paddingHorizontal: 24, paddingTop: 8, paddingBottom: 20, gap: 4 },
  stats: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "stretch",
    marginTop: 18,
    paddingVertical: 14,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  divider: { width: 1, height: 28, backgroundColor: colors.border },
  actions: { flexDirection: "row", gap: 10, marginTop: 14, alignSelf: "stretch" },
});
