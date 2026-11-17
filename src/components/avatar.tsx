import { Image } from "expo-image";
import { StyleSheet, View } from "react-native";
import { colors } from "@/theme";

type Props = { uri?: string | null; size?: number; ring?: boolean };

const BUCKETS = [96, 192, 320];

/**
 * Cloudinary can resize and pick the best format (WebP/AVIF) on the fly.
 * Asking for the size we draw (rounded to a few buckets, so the cache stays warm) makes avatars
 * load several times faster than the original PNGs.
 */
export function avatarSrc(uri: string, size: number) {
  if (!uri.includes("res.cloudinary.com") || !uri.includes("/image/upload/")) return uri;
  const px = BUCKETS.find((b) => b >= size * 3) ?? 320;
  return uri.replace("/image/upload/", `/image/upload/c_fill,g_face,w_${px},h_${px},f_auto,q_auto/`);
}

export function Avatar({ uri, size = 44, ring }: Props) {
  const img = (
    <Image
      source={uri ? { uri: avatarSrc(uri, size) } : require("@/assets/images/avatar.png")}
      style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: colors.surfaceHigh }}
      contentFit="cover"
      transition={150}
      cachePolicy="memory-disk"
      recyclingKey={uri ?? "default"}
      accessibilityIgnoresInvertColors
    />
  );
  if (!ring) return img;
  const pad = Math.max(2, Math.round(size * 0.05));
  return <View style={[styles.ring, { padding: pad, borderRadius: size }]}>{img}</View>;
}

const styles = StyleSheet.create({
  ring: { borderWidth: 2, borderColor: colors.violetSoft },
});
