import { NativeTabs } from "expo-router/native-tabs";
import { colors, fonts } from "@/theme";

export default function TabsLayout() {
  return (
    <NativeTabs
      backgroundColor={colors.bgDeep}
      indicatorColor={colors.violetGlow}
      rippleColor={colors.violetGlow}
      iconColor={{ default: colors.textMuted, selected: colors.violetSoft }}
      labelStyle={{ default: { color: colors.textMuted, fontFamily: fonts.medium }, selected: { color: colors.text, fontFamily: fonts.semibold } }}
      labelVisibilityMode="labeled"
    >
      <NativeTabs.Trigger name="home">
        <NativeTabs.Trigger.Icon sf={{ default: "house", selected: "house.fill" }} md="home" />
        <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="profile">
        <NativeTabs.Trigger.Icon sf={{ default: "person", selected: "person.fill" }} md="person" />
        <NativeTabs.Trigger.Label>Profile</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
