import { useEffect, useState } from "react";

/** Tailwind `md` breakpoint is 768px; mobile is below that. */
export const SIDEBAR_MOBILE_MEDIA_QUERY = "(max-width: 767px)";

export function useIsMobile() {
  const [isMobile, setIsMobile] = useState<boolean | undefined>(() => {
    if (typeof window === "undefined") return undefined;
    return window.matchMedia(SIDEBAR_MOBILE_MEDIA_QUERY).matches;
  });

  useEffect(() => {
    const mediaQuery = window.matchMedia(SIDEBAR_MOBILE_MEDIA_QUERY);
    const onChange = () => setIsMobile(mediaQuery.matches);
    onChange();
    mediaQuery.addEventListener("change", onChange);
    return () => mediaQuery.removeEventListener("change", onChange);
  }, []);

  return isMobile;
}