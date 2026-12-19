export type ChangelogEntry = {
  version: string;
  notes: string;
};

/** Version history shown by the "What's new" click box. Newest first. */
export const CHANGELOG: ChangelogEntry[] = [
  {
    version: "1.6.5",
    notes:
      "Extra Tamil-culture accent themes (Kumbakonam Yellow, Palani Green, Thanjavur Gold, Silambu Red, Trichy Blue); a moving gradient background; a pop-in animation for the Humation avatar; a What's new changelog box showing version changes, patches and new features.",
  },
  {
    version: "1.6.4",
    notes:
      "Official Humantion avatar packages; Tamil-culture accent themes (Mylapore Orange, Maravali Green, Temple Gold, Chettinad Red, Tamilsilk, Kumbakonam Yellow, Palani Green, Thanjavur Gold, Silambu Red, Trichy Blue); avatar studio i18n labels.",
  },
  {
    version: "1.6.3",
    notes:
      "Timer ring fix; Humation avatar in Profile; glass clarity + blur control bars; AMOLED mode; minimalist abstract background; cleaner 3D menu; APK renamed AkiToolkit.apk.",
  },
  {
    version: "1.6.2",
    notes:
      "In-app updater downloads the APK and opens Android's package installer; stable release signing.",
  },
  {
    version: "1.6.1",
    notes:
      "GitHub Actions APK builds; release assets published.",
  },
];
