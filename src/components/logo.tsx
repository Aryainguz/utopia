import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { View } from "react-native";
import { Txt } from "@/components/txt";
import { colors, gradients } from "@/theme";

/** The original Utopia triangle mark on its purple disc. */
export function LogoMark({ size = 56 }: { size?: number }) {
  return (
    <LinearGradient
      colors={gradients.brand}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ width: size, height: size, borderRadius: size / 2, alignItems: "center", justifyContent: "center" }}
    >
      <Image source={require("@/assets/images/triangular-logo.png")} style={{ width: size / 2, height: size / 2 }} contentFit="contain" />
    </LinearGradient>
  );
}

export function Wordmark({ size = 22, accent = colors.violetSoft }: { size?: number; accent?: string }) {
  return (
    <View accessible accessibilityLabel="utopia">
      <Txt variant="title" style={{ fontSize: size, lineHeight: size * 1.3 }}>
        <Txt variant="title" color={accent} style={{ fontSize: size, lineHeight: size * 1.3 }}>
          u
        </Txt>
        topia.
      </Txt>
    </View>
  );
}
