import * as WebBrowser from "expo-web-browser";
import { View } from "react-native";
import { Checkbox } from "@/components/checkbox";
import { Txt } from "@/components/txt";
import { LINKS } from "@/lib/config";
import { colors } from "@/theme";

export const openLink = (url: string) =>
  WebBrowser.openBrowserAsync(url, { toolbarColor: colors.bg, controlsColor: colors.violetSoft });

function L({ url, children }: { url: string; children: string }) {
  return (
    <Txt variant="caption" color={colors.violetSoft} onPress={() => openLink(url)} accessibilityRole="link" suppressHighlighting>
      {children}
    </Txt>
  );
}

export function LegalChecks({ adult, terms, onAdult, onTerms }: { adult: boolean; terms: boolean; onAdult: (v: boolean) => void; onTerms: (v: boolean) => void }) {
  return (
    <View style={{ gap: 14 }}>
      <Checkbox checked={adult} onChange={onAdult}>
        <Txt variant="caption" color={colors.textSecondary}>
          I am 18 years or older.
        </Txt>
      </Checkbox>
      <Checkbox checked={terms} onChange={onTerms}>
        <Txt variant="caption" color={colors.textSecondary}>
          I agree to the <L url={LINKS.terms}>Terms</L> and <L url={LINKS.guidelines}>Community Guidelines</L>, and I&apos;ve read the{" "}
          <L url={LINKS.privacy}>Privacy Policy</L>. Utopia has zero tolerance for abusive content.
        </Txt>
      </Checkbox>
    </View>
  );
}
