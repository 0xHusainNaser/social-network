export const themes = {
  // 🟦 DEFAULT (iMessage-style blue)
  defaultBlue: {
    id: "defaultBlue",
    name: "Default Blue",

    accentColor: "#0a84ff",
    accentColorHover: "#0071e3",
    accentColorSoft: "rgba(10, 132, 255, 0.15)",

    sentMessageBg: "#0a84ff",
    receivedMessageBg: "#1c1f2a",

    surfacePrimary: "#0f1218",
    surfaceSecondary: "#0a0d12",
    surfaceHover: "#1c2433",
    surfaceBorder: "#2a3345",

    textMain: "#e5e7eb",
    textMuted: "rgba(229, 231, 235, 0.62)",

    dangerColor: "#ef4444",
  },

  slateBlue: {
    id: "slateBlue",
    name: "Slate Blue",

    accentColor: "#4f6aa3",
    accentColorHover: "#3f5688",
    accentColorSoft: "rgba(79, 106, 163, 0.12)",

    sentMessageBg: "#4f6aa3",
    receivedMessageBg: "#171c26",

    surfacePrimary: "#0e131b",
    surfaceSecondary: "#090d13",
    surfaceHover: "#1d2635",
    surfaceBorder: "#2a3446",

    textMain: "#e5e7eb",
    textMuted: "rgba(229, 231, 235, 0.62)",

    dangerColor: "#e11d48",
  },

  smokyGreen: {
    id: "smokyGreen",
    name: "Smoky Green",

    accentColor: "#3f7d6b",
    accentColorHover: "#35685a",
    accentColorSoft: "rgba(63, 125, 107, 0.12)",

    sentMessageBg: "#3f7d6b",
    receivedMessageBg: "#16201c",

    surfacePrimary: "#0d1311",
    surfaceSecondary: "#08100e",
    surfaceHover: "#1b2a25",
    surfaceBorder: "#2a3a34",

    textMain: "#e8f1ee",
    textMuted: "rgba(232, 241, 238, 0.62)",

    dangerColor: "#e11d48",
  },

  mutedWine: {
    id: "mutedWine",
    name: "Muted Wine",

    accentColor: "#8b4a5d",
    accentColorHover: "#753e4e",
    accentColorSoft: "rgba(139, 74, 93, 0.12)",

    sentMessageBg: "#8b4a5d",
    receivedMessageBg: "#1c1619",

    surfacePrimary: "#120f12",
    surfaceSecondary: "#0b090b",
    surfaceHover: "#241d23",
    surfaceBorder: "#352a33",

    textMain: "#f3f4f6",
    textMuted: "rgba(243, 244, 246, 0.6)",

    dangerColor: "#e11d48",
  },

  crimsonRed: {
    id: "crimsonRed",
    name: "Crimson Red",

    accentColor: "#b91c1c",
    accentColorHover: "#991b1b",
    accentColorSoft: "rgba(185, 28, 28, 0.16)",

    sentMessageBg: "#991b1b",
    receivedMessageBg: "#1b171d",

    surfacePrimary: "#121014",
    surfaceSecondary: "#0a090c",
    surfaceHover: "#241f27",
    surfaceBorder: "#352d38",

    textMain: "#fafafa",
    textMuted: "rgba(250, 250, 250, 0.68)",

    dangerColor: "#ef4444",
  },

  // 🆕 NEW THEMES

  midnightPurple: {
    id: "midnightPurple",
    name: "Midnight Purple",

    accentColor: "#6d28d9",
    accentColorHover: "#5b21b6",
    accentColorSoft: "rgba(109, 40, 217, 0.15)",

    sentMessageBg: "#6d28d9",
    receivedMessageBg: "#181326",

    surfacePrimary: "#0f0b18",
    surfaceSecondary: "#0a0712",
    surfaceHover: "#1e1530",
    surfaceBorder: "#2b2142",

    textMain: "#e5e7eb",
    textMuted: "rgba(229, 231, 235, 0.62)",

    dangerColor: "#ef4444",
  },

  oceanTeal: {
    id: "oceanTeal",
    name: "Ocean Teal",

    accentColor: "#0ea5a4",
    accentColorHover: "#0d8f8e",
    accentColorSoft: "rgba(14, 165, 164, 0.15)",

    sentMessageBg: "#0ea5a4",
    receivedMessageBg: "#142223",

    surfacePrimary: "#0b1415",
    surfaceSecondary: "#071011",
    surfaceHover: "#15292b",
    surfaceBorder: "#244143",

    textMain: "#e6f2f2",
    textMuted: "rgba(230, 242, 242, 0.62)",

    dangerColor: "#ef4444",
  },

  graphiteAmber: {
    id: "graphiteAmber",
    name: "Graphite Amber",

    accentColor: "#d97706",
    accentColorHover: "#b45309",
    accentColorSoft: "rgba(217, 119, 6, 0.15)",

    sentMessageBg: "#d97706",
    receivedMessageBg: "#1c1a17",

    surfacePrimary: "#12100d",
    surfaceSecondary: "#0b0a08",
    surfaceHover: "#242018",
    surfaceBorder: "#3a3326",

    textMain: "#f5f5f4",
    textMuted: "rgba(245, 245, 244, 0.62)",

    dangerColor: "#ef4444",
  }
};

export const applyTheme = (theme) => {
  const root = document.documentElement

  root.style.setProperty('--accent-color', theme.accentColor)
  root.style.setProperty('--accent-color-hover', theme.accentColorHover)
  root.style.setProperty('--accent-color-soft', theme.accentColorSoft)

  root.style.setProperty('--sent-message-bg', theme.sentMessageBg)
  root.style.setProperty('--received-message-bg', theme.receivedMessageBg)

  root.style.setProperty('--surface-primary', theme.surfacePrimary)
  root.style.setProperty('--surface-secondary', theme.surfaceSecondary)
  root.style.setProperty('--surface-hover', theme.surfaceHover)
  root.style.setProperty('--surface-border', theme.surfaceBorder)

  root.style.setProperty('--text-main', theme.textMain)
  root.style.setProperty('--text-muted', theme.textMuted)

  root.style.setProperty('--danger-color', theme.dangerColor)
}
