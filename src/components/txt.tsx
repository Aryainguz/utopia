import { Text, type TextProps, type TextStyle } from "react-native";
import { colors, fonts } from "@/theme";

const variants = {
  display: { fontFamily: fonts.bold, fontSize: 44, lineHeight: 52, letterSpacing: -1 },
  title: { fontFamily: fonts.bold, fontSize: 26, lineHeight: 34, letterSpacing: -0.4 },
  heading: { fontFamily: fonts.semibold, fontSize: 18, lineHeight: 26 },
  body: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 23 },
  post: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 25 },
  bodyMedium: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 22 },
  label: { fontFamily: fonts.semibold, fontSize: 14, lineHeight: 20 },
  caption: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 18 },
  tiny: { fontFamily: fonts.medium, fontSize: 11, lineHeight: 14, letterSpacing: 0.2 },
} satisfies Record<string, TextStyle>;

export type TxtVariant = keyof typeof variants;

type Props = TextProps & { variant?: TxtVariant; color?: string; align?: TextStyle["textAlign"] };

export function Txt({ variant = "body", color = colors.text, align, style, ...rest }: Props) {
  return <Text allowFontScaling maxFontSizeMultiplier={1.4} style={[variants[variant], { color, textAlign: align }, style]} {...rest} />;
}
