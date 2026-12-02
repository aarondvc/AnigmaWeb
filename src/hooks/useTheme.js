import { useCallback, useSyncExternalStore } from "react";

/*
 * Theme lives on <html class="dark">, set before first paint by the inline
 * script in index.html. This hook subscribes to that class so any component
 * (including the WebGL scene) re-renders when the theme changes.
 */
const subscribe = (cb) => {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => mo.disconnect();
};
const getSnapshot = () => document.documentElement.classList.contains("dark");

export const useTheme = () => {
  const isDark = useSyncExternalStore(subscribe, getSnapshot, () => true);
  const toggle = useCallback(() => {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      /* storage unavailable: theme still applies for this visit */
    }
  }, []);
  return { isDark, toggle };
};
