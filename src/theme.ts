import type { ViewStyle } from "react-native";

/**
 * Single source of truth for the "Recycling & Eco-Workshop" light theme.
 * Tailwind/NativeWind mirrors these values in `tailwind.config.js`; this module
 * exists for icon colors (which need raw hex) and elevation shadows.
 */
export const palette = {
  /** Warm recycled paper off-white. */
  bg: "#F6F8F5",
  /** Crisp pure white card / panel surface. */
  panel: "#FFFFFF",
  /** Subtle sage hairline border. */
  border: "#DCE4DC",
  /** Deep charcoal forest primary text. */
  ink: "#142119",
  /** Slate moss secondary text. */
  muted: "#526358",
  /** Lighter moss for placeholders and faint metadata. */
  placeholder: "#63766A",
  /** Vibrant recycling emerald. */
  accent: "#16A34A",
  /** Soft mint badge tint. */
  accentTint: "#DCFCE7",
  /** Deep emerald text on mint/white. */
  accentDeep: "#15803D",
  /** Warm solar amber (XP + match highlight). */
  solar: "#D97706",
  /** Solar amber tint. */
  solarTint: "#FEF3C7",
  /** Deep amber text on solar tint. */
  solarDeep: "#92400E",
  /** High-voltage hazard red. */
  alert: "#DC2626",
  /** Alert red tint. */
  alertTint: "#FEE2E2",
  /** Deep red text on alert tint. */
  alertDeep: "#B91C1C",
  /** Inactive tab / low-emphasis slate. */
  tabInactive: "#64748B",
  /** Readable body copy on the dark camera viewfinder. */
  onDark: "#EAF2EC",
  /** Muted copy on the dark camera viewfinder. */
  onDarkMuted: "#C3D0C6",
  /** Brightened emerald for overlays that sit on the dark viewfinder. */
  accentOnDark: "#4ADE80",
} as const;

/** Soft elevation used by cards, panels, and list rows. */
export const cardShadow: ViewStyle = {
  shadowColor: palette.ink,
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.06,
  shadowRadius: 12,
  elevation: 2,
};

/** Stronger lift for sheets, the tab bar, and floating controls. */
export const floatingShadow: ViewStyle = {
  shadowColor: palette.ink,
  shadowOffset: { width: 0, height: 8 },
  shadowOpacity: 0.12,
  shadowRadius: 24,
  elevation: 8,
};
