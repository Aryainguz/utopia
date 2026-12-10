import { Image, ImageBackground } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "@/components/button";
import { LogoMark } from "@/components/logo";
import { Txt } from "@/components/txt";
import { colors } from "@/theme";
import { ease } from "@/theme/motion";

export default function Welcome() {
  const insets = useSafeAreaInsets();
  return (
    <ImageBackground source={require("@/assets/images/screen.png")} style={styles.root} contentFit="cover">
      <LinearGradient colors={["rgba(22,22,34,0)", "rgba(22,22,34,0.55)", colors.bg]} locations={[0, 0.55, 1]} style={StyleSheet.absoluteFill} />
      <Image source={require("@/assets/images/Saly-17.png")} style={styles.illustration} contentFit="contain" />
      <View style={[styles.content, { paddingTop: insets.top + 48, paddingBottom: insets.bottom + 24 }]}>
        <Animated.View entering={FadeInDown.duration(600).easing(ease)} style={{ gap: 4 }}>
          <LogoMark size={56} />
          <Txt variant="heading" color={colors.textSecondary} style={{ marginTop: 20, fontFamily: "Poppins-Regular", fontSize: 22 }}>
            Express yourself in
          </Txt>
          <Txt variant="display" style={{ fontSize: 64, lineHeight: 72 }}>
            Utopia.
          </Txt>
          <Txt variant="body" color={colors.textSecondary} style={{ maxWidth: 300, marginTop: 4 }}>
            Say what you really think. Without showing who you are.
          </Txt>
        </Animated.View>
        <View style={{ flex: 1 }} />
        <Animated.View entering={FadeInDown.delay(200).duration(600).easing(ease)} style={{ gap: 12 }}>
          <Button title="Get started" onPress={() => router.push("/onboarding")} />
          <Button title="I already have an account" variant="secondary" onPress={() => router.push("/sign-in")} />
          <Txt variant="tiny" color={colors.textMuted} align="center" style={{ marginTop: 8 }}>
            Software by The Xiting Way
          </Txt>
        </Animated.View>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  illustration: { position: "absolute", alignSelf: "center", bottom: 180, width: "90%", height: 300, opacity: 0.9 },
  content: { flex: 1, paddingHorizontal: 24 },
});
