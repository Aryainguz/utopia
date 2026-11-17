import { Ionicons } from "@expo/vector-icons";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import { BackHandler, Pressable, StyleSheet, View } from "react-native";
import Animated, {
  FadeIn,
  FadeOut,
  SlideInDown,
  SlideOutDown,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Press } from "@/components/press";
import { Txt } from "@/components/txt";
import { haptic } from "@/lib/haptics";
import { ease } from "@/theme/motion";
import { colors, radius } from "@/theme";

export type SheetAction = {
  label: string;
  icon: ComponentProps<typeof Ionicons>["name"];
  onPress: () => void;
  destructive?: boolean;
};

type Options = { title?: string; actions: SheetAction[] };

const SheetContext = createContext<(o: Options) => void>(() => undefined);

/** One shared bottom sheet for "•••" menus. */
export function ActionSheetProvider({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const [opts, setOpts] = useState<Options | null>(null);
  const open = useCallback((o: Options) => {
    haptic.tap();
    setOpts(o);
  }, []);
  const close = useCallback(() => setOpts(null), []);

  // Android back closes the sheet instead of leaving the screen.
  useEffect(() => {
    if (!opts) return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      close();
      return true;
    });
    return () => sub.remove();
  }, [opts, close]);

  return (
    <SheetContext.Provider value={open}>
      {children}
      {/* Drawn in the app's own view tree, not a Modal: on Android edge-to-edge a translucent
          Modal drew its rows ~one status bar higher than where taps landed. */}
      {opts && (
        <View style={styles.root} accessibilityViewIsModal>
          <Animated.View
            entering={FadeIn.duration(160)}
            exiting={FadeOut.duration(160)}
            style={StyleSheet.absoluteFill}
          >
            <Pressable
              style={styles.backdrop}
              onPress={close}
              accessibilityLabel="Close menu"
            />
          </Animated.View>
          <Animated.View
            entering={SlideInDown.duration(280).easing(ease)}
            exiting={SlideOutDown.duration(180)}
            style={[styles.sheet, { paddingBottom: insets.bottom + 12 }]}
          >
            <View style={styles.grabber} />
            {opts.title && (
              <Txt
                variant="caption"
                color={colors.textMuted}
                align="center"
                style={styles.title}
              >
                {opts.title}
              </Txt>
            )}
            {opts.actions.map((a) => (
              <Press
                key={a.label}
                scaleTo={0.98}
                style={styles.row}
                onPress={() => {
                  close();
                  // Let the sheet close before the action opens a new screen or dialog.
                  setTimeout(a.onPress, 220);
                }}
              >
                <Ionicons
                  name={a.icon}
                  size={21}
                  color={a.destructive ? colors.danger : colors.textSecondary}
                />
                <Txt
                  variant="bodyMedium"
                  color={a.destructive ? colors.danger : colors.text}
                >
                  {a.label}
                </Txt>
              </Press>
            ))}
            <Press
              scaleTo={0.98}
              style={[styles.row, styles.cancel]}
              onPress={close}
            >
              <Txt
                variant="label"
                color={colors.textMuted}
                align="center"
                style={{ flex: 1 }}
              >
                Cancel
              </Txt>
            </Press>
          </Animated.View>
        </View>
      )}
    </SheetContext.Provider>
  );
}

export const useActionSheet = () => useContext(SheetContext);

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFill,
    justifyContent: "flex-end",
    zIndex: 100,
    elevation: 100,
  },
  backdrop: { flex: 1, backgroundColor: colors.overlay },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  grabber: {
    alignSelf: "center",
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.borderStrong,
    marginBottom: 8,
  },
  title: { marginBottom: 6 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingVertical: 15,
    paddingHorizontal: 14,
    borderRadius: radius.md,
  },
  cancel: { marginTop: 4, backgroundColor: colors.surfaceHigh },
});
