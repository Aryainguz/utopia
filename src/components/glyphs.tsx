import Svg, { Circle, Path } from "react-native-svg";
import { colors } from "@/theme";

// Utopia's own small icons: one stroke weight, one size, rounded ends, so they sit together evenly.
type Props = { size?: number; color?: string };
const stroke = { fill: "none", strokeWidth: 1.7, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export function ReplyGlyph({ size = 20, color = colors.textMuted }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        {...stroke}
        stroke={color}
        d="M12 4.5c4.7 0 8.5 3.2 8.5 7.2s-3.8 7.2-8.5 7.2c-1.1 0-2.2-.2-3.2-.5L4.5 20l1.2-3.6c-1.4-1.3-2.2-2.9-2.2-4.7 0-4 3.8-7.2 8.5-7.2z"
      />
    </Svg>
  );
}

export function ReadersGlyph({ size = 20, color = colors.textMuted }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path {...stroke} stroke={color} d="M2.8 12c1.9-3.9 5.3-6.4 9.2-6.4s7.3 2.5 9.2 6.4c-1.9 3.9-5.3 6.4-9.2 6.4S4.7 15.9 2.8 12z" />
      <Circle {...stroke} stroke={color} cx={12} cy={12} r={2.4} />
    </Svg>
  );
}

export function SendGlyph({ size = 20, color = colors.textMuted }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path {...stroke} stroke={color} d="M20.5 3.5 3.8 10.1c-.7.3-.7 1.3 0 1.6l6.4 2.6 2.6 6.4c.3.7 1.3.7 1.6 0z" />
      <Path {...stroke} stroke={color} d="m10.2 14.3 4.5-4.5" />
    </Svg>
  );
}

export function BellGlyph({ size = 20, color = colors.textMuted }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        {...stroke}
        stroke={color}
        d="M12 3.5c-3.3 0-6 2.7-6 6v3.6c0 .7-.2 1.4-.6 2L4.2 17c-.3.5 0 1.1.6 1.1h14.4c.6 0 .9-.6.6-1.1l-1.2-1.9c-.4-.6-.6-1.3-.6-2V9.5c0-3.3-2.7-6-6-6z"
      />
      <Path {...stroke} stroke={color} d="M9.8 20.6c.5.6 1.3.9 2.2.9s1.7-.3 2.2-.9" />
    </Svg>
  );
}
