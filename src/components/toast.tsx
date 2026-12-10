import { Ionicons } from "@expo/vector-icons";
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { FadeInUp, FadeOutUp } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Txt } from "@/components/txt";
import { ease } from "@/theme/motion";
import { colors, radius } from "@/theme";

type Kind = "success" | "error" | "info";
type Toast = { id: number; message: string; kind: Kind };

const ToastContext = createContext<(message: string, kind?: Kind) => void>(() => undefined);

const icon = { success: "checkmark-circle", error: "alert-circle", info: "information-circle" } as const;
const tint = { success: colors.success, error: colors.danger, info: colors.violetSoft };

export function ToastProvider({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const [toast, setToast] = useState<Toast | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const counter = useRef(0);

  const show = useCallback((message: string, kind: Kind = "success") => {
    if (timer.current) clearTimeout(timer.current);
    setToast({ id: ++counter.current, message, kind });
    timer.current = setTimeout(() => setToast(null), kind === "error" ? 3800 : 2400);
  }, []);

  return (
    <ToastContext.Provider value={show}>
      {children}
      <View pointerEvents="none" style={[styles.host, { top: insets.top + 8 }]}>
        {toast && (
          <Animated.View key={toast.id} entering={FadeInUp.duration(260).easing(ease)} exiting={FadeOutUp.duration(180)} style={styles.toast} accessibilityLiveRegion="polite">
            <Ionicons name={icon[toast.kind]} size={20} color={tint[toast.kind]} />
            <Txt variant="bodyMedium" style={{ flex: 1 }}>
              {toast.message}
            </Txt>
          </Animated.View>
        )}
      </View>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);

const styles = StyleSheet.create({
  host: { position: "absolute", left: 16, right: 16, alignItems: "center", zIndex: 1000 },
  toast: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    maxWidth: 520,
    width: "100%",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: radius.lg,
    backgroundColor: "#262438",
    borderWidth: 1,
    borderColor: colors.borderStrong,
    shadowColor: "#000",
    shadowOpacity: 0.4,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 12,
  },
});
