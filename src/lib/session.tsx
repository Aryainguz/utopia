import AsyncStorage from "@react-native-async-storage/async-storage";
import { useQueryClient } from "@tanstack/react-query";
import * as SecureStore from "expo-secure-store";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { stopActivityChecks } from "@/lib/activity-check";
import { api, setAuthToken, setUnauthorizedHandler, type Me } from "@/lib/api";
import { cancelPrompts } from "@/lib/notifications";
import { TOKEN_KEY } from "@/lib/session-keys";

const USER_KEY = "utopia.user";
// v1 of the app kept the whole user row (including the password hash) here, unencrypted.
const LEGACY_KEY = "@user_details";

type Session = {
  ready: boolean;
  user: Me | null;
  signIn: (username: string, password: string) => Promise<void>;
  signUp: (b: { username: string; password: string; avatarUrl: string }) => Promise<void>;
  signOut: () => Promise<void>;
  setUser: (user: Me) => void;
  replaceToken: (token: string) => Promise<void>;
  /** Clear everything locally (after the account was deleted). */
  forget: () => Promise<void>;
};

const SessionContext = createContext<Session | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [ready, setReady] = useState(false);
  const [user, setUserState] = useState<Me | null>(null);

  const persist = useCallback(async (token: string, u: Me) => {
    setAuthToken(token);
    await SecureStore.setItemAsync(TOKEN_KEY, token);
    await SecureStore.setItemAsync(USER_KEY, JSON.stringify(u));
    setUserState(u);
  }, []);

  const forget = useCallback(async () => {
    cancelPrompts().catch(() => undefined);
    stopActivityChecks().catch(() => undefined);
    setAuthToken(null);
    await SecureStore.deleteItemAsync(TOKEN_KEY);
    await SecureStore.deleteItemAsync(USER_KEY);
    queryClient.clear();
    setUserState(null);
  }, [queryClient]);

  // Restore the session on launch; show the cached user at once and refresh in the background.
  useEffect(() => {
    (async () => {
      await AsyncStorage.removeItem(LEGACY_KEY).catch(() => undefined);
      try {
        const token = await SecureStore.getItemAsync(TOKEN_KEY);
        const cached = await SecureStore.getItemAsync(USER_KEY);
        if (token && cached) {
          setAuthToken(token);
          setUserState(JSON.parse(cached) as Me);
          api
            .me()
            .then(({ user: fresh }) => {
              setUserState(fresh);
              SecureStore.setItemAsync(USER_KEY, JSON.stringify(fresh));
            })
            .catch(() => undefined); // offline is fine; a real 401 signs out via the handler below
        }
      } finally {
        setReady(true);
      }
    })();
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      forget();
    });
    return () => setUnauthorizedHandler(null);
  }, [forget]);

  const value = useMemo<Session>(
    () => ({
      ready,
      user,
      signIn: async (username, password) => {
        const { token, user: u } = await api.login({ username: username.trim(), password });
        await persist(token, u);
      },
      signUp: async ({ username, password, avatarUrl }) => {
        const { token, user: u } = await api.register({
          username: username.trim(),
          password,
          avatarUrl,
          acceptTerms: true,
          confirmAdult: true,
        });
        await persist(token, u);
      },
      signOut: async () => {
        await api.logout().catch(() => undefined);
        await forget();
      },
      setUser: (u) => {
        setUserState(u);
        SecureStore.setItemAsync(USER_KEY, JSON.stringify(u));
      },
      replaceToken: async (token) => {
        setAuthToken(token);
        await SecureStore.setItemAsync(TOKEN_KEY, token);
      },
      forget,
    }),
    [ready, user, persist, forget]
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used inside SessionProvider");
  return ctx;
}
