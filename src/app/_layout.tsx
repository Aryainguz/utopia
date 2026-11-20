import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ActionSheetProvider } from "@/components/action-sheet";
import { NotificationsBridge } from "@/components/notifications-bridge";
import { ToastProvider } from "@/components/toast";
import { ApiError } from "@/lib/api";
import { SessionProvider, useSession } from "@/lib/session";
import { colors, fonts } from "@/theme";

SplashScreen.preventAutoHideAsync();

function makeClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        gcTime: 10 * 60_000,
        // Don't retry things the server refused on purpose (not found, not allowed, bad input).
        retry: (count, err) => !(err instanceof ApiError && err.status >= 400 && err.status < 500) && count < 2,
      },
    },
  });
}

function RootStack() {
  const { ready, user } = useSession();
  const signedIn = !!user;
  const needsTerms = signedIn && !user.acceptedTerms;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);
  if (!ready) return null;

  return (
    <>
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.bg },
        headerTintColor: colors.text,
        headerTitleStyle: { fontFamily: fonts.semibold, fontSize: 17 },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: colors.bg },
        animation: "slide_from_right",
        headerBackButtonDisplayMode: "minimal",
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />

      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="welcome" options={{ headerShown: false, animation: "fade" }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false, animation: "fade" }} />
        <Stack.Screen name="sign-in" options={{ title: "", headerTransparent: true }} />
        <Stack.Screen name="sign-up" options={{ title: "", headerTransparent: true }} />
      </Stack.Protected>

      <Stack.Protected guard={needsTerms}>
        <Stack.Screen name="accept-terms" options={{ headerShown: false, animation: "fade" }} />
      </Stack.Protected>

      <Stack.Protected guard={signedIn && !needsTerms}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false, animation: "fade" }} />
        <Stack.Screen name="compose" options={{ presentation: "modal", title: "New thought", animation: "slide_from_bottom" }} />
        <Stack.Screen name="post/[id]" options={{ title: "Thought" }} />
        <Stack.Screen name="user/[id]" options={{ title: "" }} />
        <Stack.Screen name="share/[id]" options={{ presentation: "modal", title: "Share", animation: "slide_from_bottom" }} />
        <Stack.Screen name="report" options={{ presentation: "modal", title: "Report", animation: "slide_from_bottom" }} />
        <Stack.Screen name="activity" options={{ title: "Activity" }} />
        <Stack.Screen name="settings" options={{ title: "Settings" }} />
        <Stack.Screen name="edit-profile" options={{ title: "Edit profile" }} />
        <Stack.Screen name="change-password" options={{ title: "Change password" }} />
        <Stack.Screen name="blocked" options={{ title: "Blocked accounts" }} />
        <Stack.Screen name="delete-account" options={{ title: "Delete account" }} />
        <Stack.Screen name="moderation" options={{ title: "Moderation" }} />
        <Stack.Screen name="verify" options={{ title: "", presentation: "modal", animation: "slide_from_bottom" }} />
      </Stack.Protected>
    </Stack>
    {signedIn && !needsTerms && <NotificationsBridge />}
    </>
  );
}

export default function RootLayout() {
  const [client] = useState(makeClient);
  const [fontsLoaded, fontError] = useFonts({
    [fonts.thin]: require("@/assets/fonts/Poppins-Thin.ttf"),
    [fonts.extraLight]: require("@/assets/fonts/Poppins-ExtraLight.ttf"),
    [fonts.light]: require("@/assets/fonts/Poppins-Light.ttf"),
    [fonts.regular]: require("@/assets/fonts/Poppins-Regular.ttf"),
    [fonts.medium]: require("@/assets/fonts/Poppins-Medium.ttf"),
    [fonts.semibold]: require("@/assets/fonts/Poppins-SemiBold.ttf"),
    [fonts.bold]: require("@/assets/fonts/Poppins-Bold.ttf"),
    [fonts.extraBold]: require("@/assets/fonts/Poppins-ExtraBold.ttf"),
    [fonts.black]: require("@/assets/fonts/Poppins-Black.ttf"),
  });
  if (!fontsLoaded && !fontError) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.bg }}>
      <SafeAreaProvider>
        <QueryClientProvider client={client}>
          <SessionProvider>
            <ToastProvider>
              <ActionSheetProvider>
                <StatusBar style="light" />
                <RootStack />
              </ActionSheetProvider>
            </ToastProvider>
          </SessionProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
