export type ChangelogEntry = {
  version: string;
  notes: string;
};

/** Version history shown by the "What's new" click box. Newest first. */
export const CHANGELOG: ChangelogEntry[] = [
  {
    version: "1.6.29",
    notes:
      "Status bar colour in Glass Lab now matches each page exactly (canvas-parsed colour, no more white/blue mismatch), with stronger contrast on the phase marker, footer and inactive tabs.",
  },
  {
    version: "1.6.28",
    notes:
      "Glass Lab now draws seamlessly under the status bar (no white bar), its splash artwork moves gently, and the background follows phone tilt with a gyro parallax effect (pointer parallax on desktop).",
  },
  {
    version: "1.6.27",
    notes:
      "Glass Lab accent mismatches fixed: the phase bar, phase marker and status bar now use the active accent instead of fixed blue, with smooth colour transitions. The Origin column, marker card and footer are readable in light, dark and AMOLED themes.",
  },
  {
    version: "1.6.26",
    notes:
      "Glass Lab artwork now follows the active accent instead of fixed blue. The native status bar matches each Glass Lab page and the app theme seamlessly, with corrected light/dark icons. Light-mode text contrast improved in the lab and reminder widgets.",
  },
  {
    version: "1.6.25",
    notes:
      "Glass Lab redone to match the reference: pure full-bleed gradient backdrops per page (white with blue blob, full blue wash, blue/white split), frameless glass pane, minimal chrome with dash-separated tabs, thin-tick phase bar and lighter display type.",
  },
  {
    version: "1.6.24",
    notes:
      "Glass Lab backgrounds now bleed edge to edge behind the header, tabs and footer. The Android status and navigation bars now take the app theme colour instead of black.",
  },
  {
    version: "1.6.23",
    notes:
      "Glass Lab now fills the whole screen like the reference designs. A single phase bar drives the three pages: transparency on Refraction, distortion on Distortion, and depth on the Origin Layer. The separate slider bars are gone.",
  },
  {
    version: "1.6.22",
    notes:
      "The custom focus duration bar now follows the active accent colour (track, glow and thumb), matching the Glass Lab sliders.",
  },
  {
    version: "1.6.21",
    notes:
      "Glass Lab sliders now fully follow the active accent (track, glow and thumb), and the custom focus duration bar shows 1 / 60 / 180 minute markers.",
  },
  {
    version: "1.6.20",
    notes:
      "Glass Lab control bar now follows the active theme and accent. The custom focus duration is a compact slider bar instead of a keyboard input.",
  },
  {
    version: "1.6.19",
    notes:
      "Glass Lab is now full screen with no floating menu, and the previous glass configuration bar lives inside it. Dragging is smoother: the preview updates locally and settings commit on release. The live preview is back in a reimagined form, and credits read NIKIL NK. Focus timer accepts any custom length (1-180 minutes). The home page shows pending-task and running-timer widgets that dissolve with a Thanos-snap dust animation when they finish.",
  },
  {
    version: "1.6.18",
    notes:
      "Glass Lab polish: all three reference screens are in (Artifact, Distortion, Origin Layer) as separate tab sections, the live glass preview from the old settings screen is back in a reimagined form, the phase bar drags smoothly, and titles/credits now read Glass Lab and NIKIL NK. Theme-aware throughout.",
  },
  {
    version: "1.6.17",
    notes:
      "Glass Lab is now a dedicated page instead of an overlay, with all three Fractal Glass screens: artifact overview (form diameter, refraction index), distortion pane, and origin layer with observation log. The phase bar is a smoother draggable control, and transparency, blur and resonance are all adjusted inside the lab. The separate glass sliders and preview in Settings were removed.",
  },
  {
    version: "1.6.16",
    notes:
      "Glass Lab added to Settings: a Fractal Glass control screen for transparency, blur and new resonance (glass saturation). Includes Refraction / Distortion / Resonance tabs, a live reactive glass preview, a vertical phase bar with marker, Explore phase-scan animation, and theme-aware styling. Your glass settings now save and follow the active theme.",
  },
  {
    version: "1.6.15",
    notes:
      "More easter eggs: tap Money five times for a rickshaw ride, tap the theme icon ten times for moon phases, double-tap the timer ring for an Om pulse, scroll the changelog to the oldest entry for credits, and say Vanakkam to the assistant.",
  },
  {
    version: "1.6.14",
    notes:
      "Launch page cleaned up: the moon/star button is gone. The star shower is now a hidden easter egg: tap the splash logo three times.",
  },
  {
    version: "1.6.13",
    notes:
      "Star shower now plays full-screen with meteor tails and haze. Long-press the logo (sidebar or topbar title) without text selection on mobile. Chennai theme animation glitches fixed. Secret Garden removed. Filter Coffee easter egg now unlocks a brown Filter Coffee theme with animated Tamil coffee art; selecting it pours pixelated coffee down the screen.",
  },
  {
    version: "1.6.12",
    notes:
      "Easter eggs: tap the splash moon for a star shower, name yourself Filter Coffee for a special greeting, ask the assistant about Murugan, long-press the logo for a spinning credit, and open the hidden Secret Garden in About after finding five eggs.",
  },
  {
    version: "1.6.11",
    notes:
      "Thanjavur theme now shows animated Tanjore-culture art: Brihadeeswarar temple, gopuram, palace arches, church, temple car, rickshaw, Bharatanatyam dancer, veena, mridangam, palm trees, lotus pond, Tanjore painting arch and kolam border. Selecting it plays a full-screen gold painting animation. Hidden easter egg: tap the Thanjavur accent four times in Settings.",
  },
  {
    version: "1.6.10.1",
    notes:
      "Palani green theme now has animated Murugan heritage art: Palani hill temple with steps and rope car, vel, peacock, Murugan procession, offerings, gopuram, cow, kolam border, and a flying Murugan on his peacock vahana. A burst of random Tamil words appears each time the theme is selected.",
  },
  {
    version: "1.6.10",
    notes:
      "Removed the big circular glow from cards and softened the background gradients. Chettinad red theme now has animated heritage art inspired by Chettinad motifs: mansion, temple horse, Athangudi tiles, weaving loom, brass lamps, peacock, kolam border and a glowing red wave.",
  },
  {
    version: "1.6.9",
    notes:
      "Place abstract backgrounds now appear only for selected Tamil place themes; base themes return to the original moving gradient. The mini menu opens with a fresh random smooth flowing gradient instead of circular shapes.",
  },
  {
    version: "1.6.8",
    notes:
      "Tamil place themes refined with iconic-spot abstract art (Marina/Chennai, Kapaleeshwarar Mylapore, Brihadeeswarar Thanjavur, Kumbakonam kumbha, Palani hill, Trichy Rockfort, Chettinad mansion/Athangudi, Silambu, Kanjeevaram silk). Thanjavur Gold, Kumbakonam Yellow, Temple Gold now distinct accents. Menu bar restored to curvy pill with flowing gradient; more menu matches. Extra easter eggs.",
  },
  {
    version: "1.6.7",
    notes:
      "New logo mark (app icon + in-app). Animated splash launch art. Singara Chennai theme with day/night/AMOLED accents, iconic Chennai abstract background, and selection sparkle. Bottom menu uses a flowing gradient (circle UI removed) with motion setting. Avatar moved to its own page from Settings to simplify Profile.",
  },
  {
    version: "1.6.6",
    notes:
      "Humation is now the primary avatar (doodle removed). Avatar making added to onboarding with visual part previews. Chennai Marina accent and place-inspired abstract art backgrounds. Theme icon matches accent color. App launch splash with logo. Small easter eggs.",
  },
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
