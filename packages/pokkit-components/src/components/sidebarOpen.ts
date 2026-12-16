/** Tailwind `md` breakpoint — sidebar responsive default matches this. */
export const SIDEBAR_MD_MEDIA_QUERY = "(min-width: 768px)";

export type SidebarOpenPreference = boolean | undefined;

/** Whether the nav should be visible for a stored preference and viewport width. */
export const isSidebarVisuallyOpen = (p: {
  preference: SidebarOpenPreference;
  isMdViewport: boolean;
}): boolean => {
  if (p.preference === true) return true;
  if (p.preference === false) return false;
  return p.isMdViewport;
};

/** Wrapper around the left nav: explicit hide/show vs responsive default when preference is undefined. */
export const sidebarNavWrapperClassName = (preference: SidebarOpenPreference): string => {
  if (preference === true) return "flex h-full min-h-0 w-full max-w-64 shrink-0";
  if (preference === false) return "hidden";
  return "hidden h-full min-h-0 w-full max-w-64 shrink-0 md:flex";
};

export const sidebarToggleShowsCloseIcon = (p: {
  preference: SidebarOpenPreference;
  isMdViewport: boolean;
}): boolean => isSidebarVisuallyOpen(p);

export const nextSidebarPreferenceAfterToggle = (p: {
  preference: SidebarOpenPreference;
  isMdViewport: boolean;
}): boolean => !isSidebarVisuallyOpen(p);