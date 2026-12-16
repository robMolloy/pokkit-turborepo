import { describe, expect, it } from "vitest";
import {
  isSidebarVisuallyOpen,
  nextSidebarPreferenceAfterToggle,
  sidebarNavWrapperClassName,
  sidebarToggleShowsCloseIcon,
} from "./sidebarOpen";

describe("sidebarOpen", () => {
  it("treats undefined preference as open on md+ and closed on small viewports", () => {
    expect(isSidebarVisuallyOpen({ preference: undefined, isMdViewport: true })).toBe(true);
    expect(isSidebarVisuallyOpen({ preference: undefined, isMdViewport: false })).toBe(false);
  });

  it("respects explicit true/false regardless of viewport", () => {
    expect(isSidebarVisuallyOpen({ preference: true, isMdViewport: false })).toBe(true);
    expect(isSidebarVisuallyOpen({ preference: false, isMdViewport: true })).toBe(false);
  });

  it("uses responsive wrapper classes only when preference is undefined", () => {
    expect(sidebarNavWrapperClassName(true)).not.toContain("md:flex");
    expect(sidebarNavWrapperClassName(false)).toBe("hidden");
    expect(sidebarNavWrapperClassName(undefined)).toContain("md:flex");
    expect(sidebarNavWrapperClassName(undefined)).toContain("hidden");
  });

  it("toggle from undefined follows effective visibility", () => {
    expect(
      nextSidebarPreferenceAfterToggle({ preference: undefined, isMdViewport: true }),
    ).toBe(false);
    expect(
      nextSidebarPreferenceAfterToggle({ preference: undefined, isMdViewport: false }),
    ).toBe(true);
  });

  it("matches toggle close icon to effective visibility", () => {
    expect(sidebarToggleShowsCloseIcon({ preference: undefined, isMdViewport: true })).toBe(
      true,
    );
    expect(sidebarToggleShowsCloseIcon({ preference: undefined, isMdViewport: false })).toBe(
      false,
    );
  });
});