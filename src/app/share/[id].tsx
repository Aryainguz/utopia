import * as Sharing from "expo-sharing";
import { useLocalSearchParams } from "expo-router";
import { useRef, useState } from "react";
import { ScrollView, useWindowDimensions, View, type HostInstance } from "react-native";
import { captureRef } from "react-native-view-shot";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "@/components/button";
import { QuoteCard, type QuoteStyle } from "@/components/quote-card";
import { Segmented } from "@/components/segmented";
import { ErrorState } from "@/components/states";
import { useToast } from "@/components/toast";
import { Txt } from "@/components/txt";
import { haptic } from "@/lib/haptics";
import { usePost } from "@/lib/queries";
import { colors } from "@/theme";

export default function ShareScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const post = usePost(id);
  const card = useRef<HostInstance>(null);
  const [variant, setVariant] = useState<QuoteStyle>("night");
  const [busy, setBusy] = useState(false);

  if (post.isError) return <View style={{ flex: 1, backgroundColor: colors.bg }}><ErrorState message={post.error.message} /></View>;

  const share = async () => {
    if (!card.current) return;
    setBusy(true);
    try {
      const uri = await captureRef(card, { format: "png", quality: 1, width: 1080, height: 1350 });
      if (!(await Sharing.isAvailableAsync())) {
        toast("Sharing isn't available on this device", "error");
        return;
      }
      haptic.light();
      await Sharing.shareAsync(uri, { mimeType: "image/png", dialogTitle: "Share this thought" });
    } catch {
      toast("Couldn't create the image. Please try again.", "error");
    } finally {
      setBusy(false);
    }
  };

  const cardWidth = Math.min(width - 48, 420);
  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={{ alignItems: "center", padding: 24, paddingBottom: insets.bottom + 24, gap: 20 }}>
      {post.data ? <QuoteCard ref={card} post={post.data.post} variant={variant} width={cardWidth} /> : <View style={{ width: cardWidth, aspectRatio: 4 / 5, borderRadius: 24, backgroundColor: colors.surface }} />}
      <View style={{ width: cardWidth }}>
        <Segmented<QuoteStyle>
          value={variant}
          onChange={setVariant}
          options={[
            { value: "night", label: "Night" },
            { value: "violet", label: "Violet" },
          ]}
        />
      </View>
      <Button title="Share image" icon="share-social-outline" onPress={share} loading={busy} disabled={!post.data} style={{ width: cardWidth }} />
      <Txt variant="caption" color={colors.textMuted} align="center" style={{ maxWidth: 300 }}>
        Made for Instagram stories and WhatsApp status.
      </Txt>
    </ScrollView>
  );
}
