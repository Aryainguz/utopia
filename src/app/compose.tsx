import { Ionicons } from "@expo/vector-icons";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import Animated, { useAnimatedProps } from "react-native-reanimated";
import Svg, { Circle } from "react-native-svg";
import { Avatar } from "@/components/avatar";
import { Button } from "@/components/button";
import { Press } from "@/components/press";
import { useToast } from "@/components/toast";
import { Txt } from "@/components/txt";
import type { Audience } from "@/lib/api";
import { LIMITS } from "@/lib/config";
import { haptic } from "@/lib/haptics";
import { maybeAskForNotifications } from "@/lib/notifications";
import { useCreatePost } from "@/lib/queries";
import { useSession } from "@/lib/session";
import { colors, fonts, radius } from "@/theme";

const ACircle = Animated.createAnimatedComponent(Circle);
const R = 11;
const C = 2 * Math.PI * R;

function CharRing({ used, max }: { used: number; max: number }) {
  const left = max - used;
  const ratio = Math.min(1, used / max);
  const color =
    left < 0 ? colors.danger : left <= 30 ? "#F59E0B" : colors.violetSoft;
  const props = useAnimatedProps(() => ({ strokeDashoffset: C * (1 - ratio) }));
  return (
    <View
      style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
      accessibilityLabel={`${left} characters left`}
    >
      {left <= 30 && (
        <Txt
          variant="caption"
          color={color}
          style={{ fontVariant: ["tabular-nums"] }}
        >
          {left}
        </Txt>
      )}
      <Svg
        width={28}
        height={28}
        viewBox="0 0 28 28"
        style={{ transform: [{ rotate: "-90deg" }] }}
      >
        <Circle
          cx={14}
          cy={14}
          r={R}
          stroke={colors.surfaceHigh}
          strokeWidth={3}
          fill="none"
        />
        <ACircle
          cx={14}
          cy={14}
          r={R}
          stroke={color}
          strokeWidth={3}
          fill="none"
          strokeDasharray={C}
          strokeLinecap="round"
          animatedProps={props}
        />
      </Svg>
    </View>
  );
}

export default function Compose() {
  const { user } = useSession();
  const toast = useToast();
  const create = useCreatePost();
  const params = useLocalSearchParams<{ audience?: string; prompt?: string }>();
  const prompt = typeof params.prompt === "string" ? params.prompt.slice(0, 160) : null;
  const org = user?.org ?? null;
  const [audience, setAudience] = useState<Audience>(
    org && params.audience === "org" ? "org" : "everyone",
  );
  const [text, setText] = useState("");
  const trimmed = text.trim();
  const tooLong = trimmed.length > LIMITS.post;

  const post = () => {
    if (!trimmed || tooLong) return;
    create.mutate(
      { content: trimmed, audience },
      {
        onSuccess: () => {
          haptic.success();
          toast(
            audience === "org" && org ? `Posted to ${org.shortName}` : "Posted",
          );
          router.back();
          maybeAskForNotifications();
        },
        onError: (e) => {
          haptic.warning();
          toast(e.message, "error");
        },
      },
    );
  };

  return (
    <KeyboardAvoidingView
      behavior="padding"
      style={{ flex: 1, backgroundColor: colors.bg }}
    >
      <Stack.Screen
        options={{
          headerRight: () => (
            <Button
              title="Post"
              size="sm"
              onPress={post}
              loading={create.isPending}
              disabled={!trimmed || tooLong}
              style={{ minWidth: 76 }}
            />
          ),
        }}
      />
      {prompt && (
        <View style={styles.prompt}>
          <Txt variant="tiny" color={colors.violetSoft}>
            Tonight&apos;s question
          </Txt>
          <Txt variant="body" style={{ fontFamily: fonts.medium }}>
            {prompt}
          </Txt>
        </View>
      )}
      <View style={styles.row}>
        <Avatar uri={user?.avatarUrl} size={42} />
        <View style={{ flex: 1, gap: 10 }}>
          {org && (
            <Press
              scaleTo={0.97}
              onPress={() => {
                haptic.tap();
                setAudience((a) => (a === "org" ? "everyone" : "org"));
              }}
              style={[
                styles.audience,
                audience === "org" && styles.audienceOrg,
              ]}
              accessibilityLabel={
                audience === "org"
                  ? `Only ${org.shortName} can see this. Tap for everyone.`
                  : `Everyone can see this. Tap for ${org.shortName} only.`
              }
            >
              <Ionicons
                name={audience === "org" ? "lock-closed" : "globe-outline"}
                size={13}
                color={colors.violetSoft}
              />
              <Txt
                variant="tiny"
                color={colors.violetSoft}
                style={{ fontSize: 12 }}
              >
                {audience === "org" ? `${org.shortName} only` : "Everyone"}
              </Txt>
              <Ionicons
                name="chevron-expand"
                size={12}
                color={colors.violetSoft}
              />
            </Press>
          )}
          <TextInput
            autoFocus
            multiline
            value={text}
            onChangeText={setText}
            placeholder={prompt ? "Answer it, or write anything else." : "What's on your mind? No one knows it's you."}
            placeholderTextColor={colors.textMuted}
            selectionColor={colors.violetSoft}
            cursorColor={colors.violetSoft}
            style={styles.input}
            maxLength={LIMITS.post + 50}
            accessibilityLabel="Your thought"
            textAlignVertical="top"
          />
        </View>
      </View>
      <View style={styles.footer}>
        <Txt variant="caption" color={colors.textMuted} style={{ flex: 1 }}>
          {audience === "org" && org
            ? `Only verified ${org.shortName} people will see this.`
            : "Be kind. Don't share anyone's personal details."}
        </Txt>
        <CharRing used={trimmed.length} max={LIMITS.post} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  prompt: {
    marginHorizontal: 16,
    marginTop: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 4,
    borderRadius: radius.md,
    borderLeftWidth: 2,
    borderLeftColor: colors.violet,
    backgroundColor: colors.violetGlow,
  },
  audience: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    alignSelf: "flex-start",
    height: 28,
    paddingHorizontal: 11,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: "rgba(167,139,250,0.35)",
  },
  audienceOrg: { backgroundColor: "rgba(167,139,250,0.12)" },
  row: {
    flex: 1,
    flexDirection: "row",
    gap: 14,
    paddingHorizontal: 18,
    paddingTop: 16,
  },
  input: {
    flex: 1,
    color: colors.text,
    fontFamily: fonts.regular,
    fontSize: 18,
    lineHeight: 27,
    paddingTop: 6,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});
