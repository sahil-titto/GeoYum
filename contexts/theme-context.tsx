import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from "react";

import { Colors } from "@/constants/theme";
import { useColorScheme as useSystemColorScheme } from "@/hooks/use-color-scheme";

export type ThemePreference = "light" | "dark" | "system";
export type ResolvedScheme = "light" | "dark";

const STORAGE_KEY = "geoyum.theme-preference";

interface ThemeContextValue {
  colors: (typeof Colors)[ResolvedScheme];
  scheme: ResolvedScheme;
  preference: ThemePreference;
  setPreference: (preference: ThemePreference) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: PropsWithChildren) {
  const systemScheme = useSystemColorScheme();
  const [preference, setPreferenceState] = useState<ThemePreference>("system");

  useEffect(() => {
    let isMounted = true;

    AsyncStorage.getItem(STORAGE_KEY).then((stored) => {
      if (!isMounted) return;
      if (stored === "light" || stored === "dark" || stored === "system") {
        setPreferenceState(stored);
      }
    });

    return () => {
      isMounted = false;
    };
  }, []);

  function setPreference(next: ThemePreference) {
    setPreferenceState(next);
    void AsyncStorage.setItem(STORAGE_KEY, next);
  }

  const scheme: ResolvedScheme =
    preference === "system" ? (systemScheme ?? "light") : preference;

  function toggleTheme() {
    setPreference(scheme === "dark" ? "light" : "dark");
  }

  const value = useMemo<ThemeContextValue>(
    () => ({
      colors: Colors[scheme],
      scheme,
      preference,
      setPreference,
      toggleTheme,
    }),
    [scheme, preference],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useAppTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useAppTheme must be used within a ThemeProvider");
  }
  return context;
}
