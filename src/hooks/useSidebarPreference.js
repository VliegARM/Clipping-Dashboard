import { useCallback, useEffect, useState } from "react";

const KEY_PREFIX = "agency-admin:sidebar-collapsed";

/**
 * Sidebar collapse preference, remembered per signed-in user on this device.
 * Starts expanded so the server and first client render agree, then reads the
 * stored value after mount.
 */
export function useSidebarPreference(userId) {
  const key = `${KEY_PREFIX}:${userId ?? "anonymous"}`;
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem(key) === "1");
    } catch {
      setCollapsed(false);
    }
  }, [key]);

  const toggle = useCallback(() => {
    setCollapsed((current) => {
      const next = !current;
      try {
        localStorage.setItem(key, next ? "1" : "0");
      } catch {
        /* storage unavailable: the choice lasts this session */
      }
      return next;
    });
  }, [key]);

  return [collapsed, toggle];
}