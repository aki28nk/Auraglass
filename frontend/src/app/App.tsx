import { useEffect, useMemo, useRef, useState } from "react";
import { AppShell } from "../components/shell/AppShell";
import { DashboardPage } from "../components/modules/DashboardPage";
import { TasksPage } from "../components/modules/TasksPage";
import { TimePage } from "../components/modules/TimePage";
import { NotesPage } from "../components/modules/NotesPage";
import { SheetsPage } from "../components/modules/SheetsPage";
import { FinancePage } from "../components/modules/FinancePage";
import { LedgerPage } from "../components/modules/LedgerPage";
import { SettingsPage } from "../components/modules/SettingsPage";
import { OnboardingPage } from "../components/modules/OnboardingPage";
import { ProfilePage } from "../components/modules/ProfilePage";
import { AvatarPage } from "../components/modules/AvatarPage";
import { ThanjavurPainting } from "../components/ui/ThanjavurPainting";
import { GlassLab } from "../components/ui/GlassLab";
import { Capacitor } from "@capacitor/core";
import { StatusBar, Style } from "@capacitor/status-bar";
import { discoverEgg } from "../lib/eggs";
import { AiPage } from "../components/modules/AiPage";
import { UpdateModal } from "../components/modules/UpdateModal";
import {
  loadState, saveState, accentVars, APP_VERSION, compareVersions, resolveTheme, haptic,
  id, todayISO, round2, DEFAULT_AVATAR,
  type AppState, type NavKey, type Task, type Tx, type Note, type TodoItem, type Bill, type LedgerEntry,
  type AccentKey, type ThemeMode,
} from "../lib/store";
import { checkForUpdate, type UpdateInfo } from "../lib/update";

type NewTx = Omit<Tx, "id" | "date"> & { date?: string };
type NewNoteTag = Note["tag"];

const PLACE_ART_ACCENTS = ["chennai","mylapore","maravali","temple","thanjavur","kumbakonam","palani","trichy","chettinad","silambu","tamilsilk","coffee"];

const TAMIL_WORDS = [
  "முருகா", "வெற்றிவேல்", "ஓம் சரவணபவ", "பழனி", "மயில் வாகனம்", "கந்த சஷ்டி",
  "தைப்பூசம்", "காவடி", "அபயம்", "திருச்செந்தூர்", "சுவாமிமலை", "குமரன்",
  "ஷண்முகா", "ஆறுமுகா", "வள்ளி தெய்வானை", "வேலவன்", "குகன்", "சரவணன்",
];

function PlaceArt({ accent }: { accent: string }) {
  // Abstract art motifs inspired by Tamil Nadu places / theme names.
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.2, opacity: 0.55 };
  return (
    <div className="place-art" aria-hidden="true" style={{ color: "var(--accent)" }}>
      <svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="pa-g1" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.22" />
            <stop offset="100%" stopColor="var(--accent-2)" stopOpacity="0.06" />
          </linearGradient>
        </defs>
        {accent === "chennai" && (
          <g>
            {/* Marina beach waves */}
            <path d="M0 600 C160 560 300 640 480 590 C660 540 820 640 1000 590 C1100 560 1160 580 1200 570 L1200 800 L0 800 Z" fill="url(#pa-g1)" />
            <path d="M0 640 C180 610 320 670 500 630 C700 590 860 670 1040 630 C1120 610 1170 620 1200 615" {...common} />
            <path d="M0 690 C200 660 360 710 560 680 C760 650 920 710 1100 680 L1200 670" {...common} opacity={0.35} />
            <path d="M0 735 C220 710 380 750 600 725 C820 700 980 745 1200 720" {...common} opacity={0.2} />
            {/* Sunrise/sunset */}
            <circle className="chennai-sun" cx="860" cy="260" r="78" fill="var(--accent-2)" opacity="0.12" />
            {/* Lighthouse (Marina) */}
            <path d="M840 520 L860 360 L900 360 L920 520 Z" fill="url(#pa-g1)" stroke="var(--accent)" strokeWidth="1" opacity="0.55" />
            <rect x="855" y="340" width="50" height="26" rx="4" fill="none" stroke="var(--accent-2)" strokeWidth="1" opacity="0.5" />
            <path d="M852 340 L908 340 L900 320 L860 320 Z" fill="none" stroke="var(--accent)" strokeWidth="1" opacity="0.5" />
            {/* Napier Bridge arch */}
            <path d="M140 540 C220 430 360 430 440 540" fill="none" stroke="var(--accent)" strokeWidth="1.4" opacity="0.35" />
            <path d="M170 540 C240 455 340 455 410 540" fill="none" stroke="var(--accent-2)" strokeWidth="1" opacity="0.25" />
            <path d="M120 540 L460 540" stroke="var(--accent)" strokeWidth="1" opacity="0.3" />
            {/* Central station-esque silhouette */}
            <path d="M980 520 L980 430 L1015 400 L1050 430 L1050 390 L1095 360 L1140 390 L1140 520 Z" fill="url(#pa-g1)" stroke="var(--accent)" strokeWidth="1" opacity="0.35" />
            <circle cx="1095" cy="420" r="16" fill="none" stroke="var(--accent-2)" strokeWidth="1" opacity="0.3" />
            {/* Flying gulls */}
            <path className="chennai-gull gull-a" d="M620 260 C640 245 660 245 680 260" fill="none" stroke="var(--accent)" strokeWidth="1" opacity="0.25" />
            <path className="chennai-gull gull-b" d="M700 300 C715 290 730 290 745 300" fill="none" stroke="var(--accent)" strokeWidth="1" opacity="0.2" />
          </g>
        )}
        {accent === "mylapore" && (
          <g>
            {/* Kapaleeshwarar gopuram + temple tank */}
            <path d="M820 560 L900 260 L980 560 Z" fill="url(#pa-g1)" stroke="var(--accent)" strokeWidth="1" opacity="0.55" />
            <path d="M850 560 L900 340 L950 560" fill="none" stroke="var(--accent-2)" strokeWidth="1" opacity="0.35" />
            <path d="M875 560 L900 420 L925 560" fill="none" stroke="var(--accent-3)" strokeWidth="1" opacity="0.3" />
            <path d="M900 260 L900 235" stroke="var(--accent-2)" strokeWidth="1.5" opacity="0.5" />
            <circle cx="900" cy="228" r="5" fill="var(--accent-2)" opacity="0.4" />
            <path d="M120 620 L420 620 L390 700 L150 700 Z" fill="none" stroke="var(--accent)" strokeWidth="1" opacity="0.3" />
            <path d="M150 660 L390 660" stroke="var(--accent-2)" strokeWidth="0.8" opacity="0.25" />
            <path d="M135 640 C200 630 260 650 320 640 C360 634 380 644 405 640" {...common} opacity={0.25} />
          </g>
        )}
        {accent === "maravali" && (
          <g>
            {/* Green fields / Marudham landscape */}
            <path d="M0 640 C120 610 240 660 360 630 C480 600 600 660 720 630 C840 600 980 650 1200 620 L1200 800 L0 800 Z" fill="url(#pa-g1)" />
            <path d="M80 700 C120 620 160 620 200 700" {...common} />
            <path d="M170 700 C220 600 270 600 320 700" {...common} />
            <path d="M290 700 C340 610 390 610 440 700" {...common} />
            <path d="M860 520 C900 460 940 460 980 520 C960 520 920 540 900 560 C880 540 860 520 860 520 Z" fill="none" stroke="var(--accent)" strokeWidth="1" opacity="0.28" />
            <path d="M900 560 L900 640" stroke="var(--accent)" strokeWidth="1" opacity="0.25" />
            <circle cx="980" cy="220" r="60" fill="var(--accent-2)" opacity="0.08" />
          </g>
        )}
        {accent === "temple" && (
          <g>
            {/* Generic temple gopuram with mandapam */}
            <path d="M760 560 L860 280 L960 560 Z" fill="url(#pa-g1)" stroke="var(--accent)" strokeWidth="1" opacity="0.5" />
            <path d="M790 560 L860 360 L930 560" fill="none" stroke="var(--accent-2)" strokeWidth="1" opacity="0.35" />
            {[0,1,2,3].map(i => <path key={i} d={`M${790+i*20} ${520-i*45} L${930-i*20} ${520-i*45}`} stroke="var(--accent)" strokeWidth="0.8" opacity="0.25" />)}
            <path d="M960 560 L1040 430 L1120 560" fill="url(#pa-g1)" stroke="var(--accent)" strokeWidth="1" opacity="0.35" />
            <path d="M700 560 L1160 560" {...common} />
          </g>
        )}
        {accent === "thanjavur" && (
          <g className="thanjavur-art">
            <defs>
              <linearGradient id="pa-tj-bg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1a1206" />
                <stop offset="55%" stopColor="#2a1d08" />
                <stop offset="100%" stopColor="#120c04" />
              </linearGradient>
              <linearGradient id="pa-tj-gold" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#c9a24a" stopOpacity="0.3" />
                <stop offset="50%" stopColor="#f0d27a" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#c9a24a" stopOpacity="0.3" />
              </linearGradient>
              <radialGradient id="pa-tj-mask" cx="50%" cy="48%" r="62%">
                <stop offset="0%" stopColor="#fff" stopOpacity="1" />
                <stop offset="72%" stopColor="#fff" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#fff" stopOpacity="0" />
              </radialGradient>
              <mask id="pa-tj-fade"><rect width="1200" height="800" fill="url(#pa-tj-mask)" /></mask>
            </defs>
            <rect width="1200" height="800" fill="url(#pa-tj-bg)" opacity="0.55" />
            <g mask="url(#pa-tj-fade)" stroke="#e6c46a" fill="none" strokeWidth="1" opacity="0.55">
              {/* sun + birds */}
              <circle cx="130" cy="150" r="22" strokeWidth="0.9" />
              {[0,1,2,3,4,5].map(i => <path key={`sr${i}`} d={`M${130 + Math.cos(i * Math.PI / 3) * 30} ${150 + Math.sin(i * Math.PI / 3) * 30} L${130 + Math.cos(i * Math.PI / 3) * 38} ${150 + Math.sin(i * Math.PI / 3) * 38}`} strokeWidth="0.6" />)}
              <path d="M220 140 C232 130 248 130 260 140" strokeWidth="0.6" opacity="0.6" />
              <path d="M270 168 C280 160 292 160 302 168" strokeWidth="0.5" opacity="0.5" />
              {/* lotus pond + boat */}
              <path d="M0 670 C120 650 240 686 360 668 C480 650 600 684 720 666" strokeWidth="0.8" opacity="0.6" />
              <path d="M0 696 C140 678 280 706 420 690 C560 674 700 700 840 686" strokeWidth="0.6" opacity="0.4" />
              <path d="M120 660 C132 646 152 646 164 660 C152 672 132 672 120 660 Z" strokeWidth="0.7" />
              <path d="M150 640 L150 620" strokeWidth="0.6" />
              <path d="M150 620 C142 610 134 612 130 618 C138 624 144 624 150 620 Z" strokeWidth="0.5" />
              {/* palm trees */}
              <path d="M250 668 L250 580 M250 580 C232 562 222 570 216 580 M250 580 C268 558 278 568 284 582 M250 580 C240 550 230 556 228 566 M250 580 C262 552 272 558 274 568" strokeWidth="0.7" opacity="0.8" />
              <path d="M760 668 L760 596 M760 596 C746 582 738 588 734 596 M760 596 C774 580 782 588 786 598 M760 596 C752 574 744 578 742 586" strokeWidth="0.6" opacity="0.7" />
              {/* Big Temple vimana */}
              <g className="tj-bigtemple">
                <path d="M420 660 L420 600 L460 560 L480 470 L500 360 L520 470 L540 560 L580 600 L580 660" strokeWidth="1.2" opacity="0.95" />
                <path d="M455 600 L520 320 L585 600" strokeWidth="0.7" opacity="0.7" />
                {[0,1,2,3,4].map(i => <path key={`bt${i}`} d={`M${462 + i * 6} ${560 - i * 40} L${578 - i * 6} ${560 - i * 40}`} strokeWidth="0.6" opacity="0.6" />)}
                <path d="M508 340 L520 300 L532 340 Z" strokeWidth="0.8" />
                <circle cx="520" cy="294" r="4" strokeWidth="0.7" />
                <path d="M400 660 L600 660" strokeWidth="1" />
                <path d="M470 660 L470 630 L570 630 L570 660" strokeWidth="0.7" opacity="0.7" />
              </g>
              {/* Nandi mandapam */}
              <path d="M360 660 L360 620 L380 606 L400 620 L400 660" strokeWidth="0.8" opacity="0.8" />
              <ellipse cx="380" cy="646" rx="12" ry="6" strokeWidth="0.6" opacity="0.7" />
              {/* palace / Durbar Hall arches */}
              <g className="tj-palace">
                <path d="M640 660 L640 560 C640 520 660 500 690 500 C720 500 740 520 740 560 L740 660" strokeWidth="1" opacity="0.9" />
                <path d="M656 660 L656 570 C656 540 668 528 690 528 C712 528 724 540 724 570 L724 660" strokeWidth="0.7" opacity="0.7" />
                {[0,1,2,3].map(i => <path key={`pa${i}`} d={`M${600 + i * 52} 660 L${600 + i * 52} 600 L${622 + i * 52} 586 L${644 + i * 52} 600 L${644 + i * 52} 660`} strokeWidth="0.6" opacity="0.6" />)}
              </g>
              {/* Saraswathi Mahal / art gallery building */}
              <g className="tj-gallery">
                <path d="M820 660 L820 590 L840 576 L860 590 L860 660" strokeWidth="0.8" opacity="0.8" />
                <path d="M836 660 L836 600 L844 594 L852 600 L852 660" strokeWidth="0.6" opacity="0.7" />
                <path d="M810 576 L870 576" strokeWidth="0.7" opacity="0.7" />
              </g>
              {/* church */}
              <g className="tj-church">
                <path d="M920 660 L920 560 L940 520 L960 560 L960 660" strokeWidth="0.9" opacity="0.85" />
                <path d="M936 560 L936 540 C936 530 944 530 944 540 L944 560" strokeWidth="0.6" opacity="0.7" />
                <path d="M940 520 L940 500 M932 508 L948 508" strokeWidth="0.7" opacity="0.7" />
                <path d="M900 660 L980 660" strokeWidth="0.7" opacity="0.7" />
              </g>
              {/* gopuram right */}
              <g className="tj-gopuram">
                <path d="M1040 660 L1070 500 L1100 660 Z" strokeWidth="1" opacity="0.9" />
                <path d="M1055 660 L1070 560 L1085 660" strokeWidth="0.6" opacity="0.7" />
                <path d="M1064 500 L1070 480 L1076 500" strokeWidth="0.7" />
                <path d="M1020 660 L1120 660" strokeWidth="0.8" opacity="0.8" />
              </g>
              {/* temple car (ther) */}
              <g className="tj-ther">
                <path d="M290 670 L290 620 L310 600 L330 620 L330 670" strokeWidth="0.8" />
                <path d="M300 620 L320 560 L330 600" strokeWidth="0.7" opacity="0.8" />
                <circle cx="298" cy="676" r="6" strokeWidth="0.7" />
                <circle cx="322" cy="676" r="6" strokeWidth="0.7" />
              </g>
              {/* auto rickshaw */}
              <g className="tj-auto">
                <path d="M500 690 L500 672 L520 672 L526 686 L540 686 L540 694 L500 694 Z" strokeWidth="0.8" />
                <circle cx="508" cy="696" r="4" strokeWidth="0.6" />
                <circle cx="532" cy="696" r="4" strokeWidth="0.6" />
              </g>
              {/* Bharatanatyam dancer */}
              <g className="tj-dancer">
                <circle cx="620" cy="560" r="8" strokeWidth="0.9" />
                <path d="M620 568 L620 600 M620 578 L604 590 M620 578 L636 570 M620 600 L606 632 M620 600 L634 630" strokeWidth="0.9" />
                <path d="M604 590 L596 604 M636 570 L648 558" strokeWidth="0.7" />
                <path d="M606 632 C600 640 604 648 612 648 M634 630 C640 640 636 646 628 646" strokeWidth="0.7" />
              </g>
              {/* veena */}
              <g className="tj-veena">
                <path d="M700 640 C690 620 692 596 706 588 C720 596 722 620 712 640 Z" strokeWidth="0.8" />
                <path d="M708 590 L750 540" strokeWidth="0.9" />
                <path d="M750 540 L756 532" strokeWidth="0.7" />
                <path d="M706 610 L748 560" strokeWidth="0.5" opacity="0.7" />
              </g>
              {/* mridangam + jathi */}
              <g className="tj-drums">
                <path d="M770 640 C762 624 764 610 776 606 C788 610 790 624 782 640 Z" strokeWidth="0.8" />
                <path d="M762 624 L790 624" strokeWidth="0.5" opacity="0.7" />
                <ellipse cx="806" cy="628" rx="10" ry="6" strokeWidth="0.6" opacity="0.7" />
              </g>
              {/* garland / toran */}
              <path d="M560 120 C600 170 660 170 700 120" strokeWidth="0.8" opacity="0.7" />
              {[0,1,2,3,4,5].map(i => <path key={`gr${i}`} d={`M${572 + i * 24} 130 L${578 + i * 24} 156 L${584 + i * 24} 130`} strokeWidth="0.8" opacity="0.6" />)}
              {/* Tanjore painting arch motif */}
              <path d="M980 300 C980 240 1010 210 1040 210 C1070 210 1100 240 1100 300" strokeWidth="0.9" opacity="0.6" />
              <path d="M990 300 C990 250 1014 226 1040 226 C1066 226 1090 250 1090 300" strokeWidth="0.6" opacity="0.45" />
              <circle cx="1040" cy="262" r="8" strokeWidth="0.7" opacity="0.6" />
              {/* kolam diamond border */}
              {[0,1,2,3,4,5,6,7,8,9].map(i => (
                <path key={`tk${i}`} d={`M${60 + i * 120} 730 L${110 + i * 120} 700 L${160 + i * 120} 730 L${110 + i * 120} 760 Z`} strokeWidth="0.7" opacity="0.45" />
              ))}
              {/* paisley + flowers */}
              {[0,1,2,3,4,5].map(i => (
                <path key={`tp${i}`} d={`M${520 + i * 120} ${200 + (i % 2) * 50} c 16 -20 38 -6 30 12 c -8 18 -32 22 -40 8 c -6 -8 0 -16 8 -16`} strokeWidth="0.7" opacity="0.5" />
              ))}
              {[0,1,2,3,4,5,6,7].map(i => (
                <g key={`tf${i}`} opacity="0.5" transform={`translate(${150 + i * 140} ${330 + (i % 3) * 30})`}>
                  {[0,1,2,3,4,5].map(k => <ellipse key={k} cx="0" cy="-6" rx="2.2" ry="5" strokeWidth="0.5" transform={`rotate(${k * 60})`} />)}
                  <circle cx="0" cy="0" r="1.4" strokeWidth="0.5" />
                </g>
              ))}
            </g>
            {/* glowing gold wave */}
            <path
              className="thanjavur-wave"
              d="M-60 520 C120 440 220 620 400 540 C580 460 680 640 860 560 C1040 480 1140 620 1260 540"
              fill="none" stroke="url(#pa-tj-gold)" strokeWidth="2.2" strokeLinecap="round"
              style={{ filter: "drop-shadow(0 0 6px #e6c46a)" }}
            />
          </g>
        )}
        {accent === "kumbakonam" && (
          <g>
            {/* Mahamaham tank / temple pot (kumbha) + gopuram */}
            <path d="M960 560 L1030 340 L1100 560 Z" fill="url(#pa-g1)" stroke="var(--accent)" strokeWidth="1" opacity="0.45" />
            <path d="M985 560 L1030 410 L1075 560" fill="none" stroke="var(--accent-2)" strokeWidth="0.9" opacity="0.3" />
            {/* Kumbha pot */}
            <path d="M740 560 C740 500 770 470 820 470 C870 470 900 500 900 560 C900 610 870 640 820 640 C770 640 740 610 740 560 Z" fill="url(#pa-g1)" stroke="var(--accent)" strokeWidth="1.2" opacity="0.45" />
            <path d="M790 470 L790 445 L850 445 L850 470" fill="none" stroke="var(--accent-2)" strokeWidth="1" opacity="0.4" />
            <path d="M805 445 C805 430 835 430 835 445" fill="none" stroke="var(--accent)" strokeWidth="1" opacity="0.35" />
            {/* tank steps */}
            <path d="M640 640 L700 600 L940 600 L1000 640" fill="none" stroke="var(--accent)" strokeWidth="0.9" opacity="0.25" />
          </g>
        )}
        {accent === "chettinad" && (
          <g className="chettinad-art">
            {/* soft maroon glow */}
            <ellipse cx="600" cy="420" rx="560" ry="260" fill="url(#pa-g1)" opacity="0.7" />
            {/* animated red wave, like the glowing line in the reference */}
            <path
              className="chettinad-wave"
              d="M-60 520 C120 440 220 620 400 540 C580 460 680 640 860 560 C1040 480 1140 620 1260 540"
              fill="none" stroke="var(--accent)" strokeWidth="2.2" strokeLinecap="round"
              style={{ filter: "drop-shadow(0 0 6px var(--accent))" }}
            />
            <path
              className="chettinad-wave chettinad-wave-2"
              d="M-60 545 C140 470 240 640 420 565 C600 490 700 660 880 585 C1060 510 1160 640 1260 565"
              fill="none" stroke="var(--accent-2)" strokeWidth="1" strokeLinecap="round" opacity="0.5"
            />
            {/* hanging toran / garland */}
            <path d="M180 120 C260 180 380 180 460 120" fill="none" stroke="var(--accent)" strokeWidth="1" opacity="0.3" />
            {[0,1,2,3,4,5,6].map((i) => (
              <path key={`t${i}`} d={`M${200 + i * 36} ${140 + Math.sin(i) * 8} L${206 + i * 36} ${168 + Math.sin(i) * 8} L${212 + i * 36} ${140 + Math.sin(i) * 8}`} fill="none" stroke="var(--accent)" strokeWidth="0.9" opacity="0.28" />
            ))}
            {/* Chettinad mansion with columns */}
            <g opacity="0.4" stroke="var(--accent)" strokeWidth="1" fill="none">
              <path d="M120 640 L120 430 L200 380 L280 430 L280 640" />
              <path d="M140 640 L140 460 L260 460 L260 640" />
              {[0,1,2,3].map((i) => <path key={`c${i}`} d={`M${152 + i * 32} 460 L${152 + i * 32} 640`} />)}
              <path d="M110 430 L200 372 L290 430" />
              <path d="M200 372 L200 340" />
              <circle cx="200" cy="334" r="5" fill="var(--accent-2)" stroke="none" opacity="0.6" />
              <path d="M100 640 L300 640" />
            </g>
            {/* temple horse */}
            <g opacity="0.35" stroke="var(--accent-2)" strokeWidth="1" fill="none">
              <path d="M420 520 C440 490 470 480 492 492 C500 470 516 462 524 476 L512 500 C520 520 522 536 516 552 L500 552 L496 530 L448 530 L444 552 L428 552 C420 536 414 528 420 520 Z" />
              <path d="M492 492 C486 480 490 466 500 458" />
              <circle cx="505" cy="470" r="2" fill="var(--accent-2)" stroke="none" />
              <path d="M446 530 L446 548 M480 530 L480 548" />
            </g>
            {/* Athangudi tile stack */}
            {[0,1,2,3].map((i) => (
              <g key={`tile${i}`} opacity={0.3}>
                <rect x={330 + i * 72} y={270 + (i % 2) * 26} width="54" height="54" rx="3" fill="none" stroke="var(--accent)" strokeWidth="1" transform={`rotate(${i % 2 ? 8 : -7} ${357 + i * 72} ${297 + (i % 2) * 26})`} />
                <path d={`M${340 + i * 72} ${297 + (i % 2) * 26} L${374 + i * 72} ${297 + (i % 2) * 26} M${357 + i * 72} ${280 + (i % 2) * 26} L${357 + i * 72} ${314 + (i % 2) * 26}`} stroke="var(--accent-2)" strokeWidth="0.8" opacity="0.6" transform={`rotate(${i % 2 ? 8 : -7} ${357 + i * 72} ${297 + (i % 2) * 26})`} />
              </g>
            ))}
            {/* brass lamp / kuthuvilakku */}
            <g opacity="0.4" stroke="var(--accent-2)" strokeWidth="1" fill="none">
              <path d="M700 560 L700 500 L690 490 L710 490 L700 500" />
              <path d="M676 560 L724 560 L716 540 L684 540 Z" />
              <path d="M690 490 C686 476 700 470 700 456 C700 470 714 476 710 490" />
              <circle cx="700" cy="452" r="4" fill="var(--accent)" stroke="none" opacity="0.7" />
            </g>
            {/* weaving loom */}
            <g opacity="0.32" stroke="var(--accent)" strokeWidth="1" fill="none">
              <path d="M800 560 L800 430 L900 430 L900 560" />
              <path d="M820 450 L880 450 M820 470 L880 470 M820 490 L880 490 M820 510 L880 510" />
              <path d="M830 430 L850 400 L870 430" />
            </g>
            {/* wooden chest + pots */}
            <g opacity="0.32" stroke="var(--accent-2)" strokeWidth="1" fill="none">
              <rect x="960" y="510" width="80" height="50" rx="4" />
              <path d="M960 530 L1040 530 M980 510 L980 560 M1020 510 L1020 560" />
              <path d="M1060 560 C1052 540 1056 520 1070 510 C1084 520 1088 540 1080 560 Z" />
            </g>
            {/* temple gopuram silhouette */}
            <g opacity="0.3" stroke="var(--accent)" strokeWidth="1" fill="url(#pa-g1)">
              <path d="M1080 560 L1120 400 L1160 560 Z" />
              <path d="M1100 560 L1120 470 L1140 560" fill="none" />
            </g>
            {/* peacock */}
            <g opacity="0.3" stroke="var(--accent-2)" strokeWidth="1" fill="none">
              <path d="M1140 600 C1120 590 1116 570 1128 556 C1136 546 1150 548 1154 558 C1158 548 1172 546 1180 556 C1192 570 1188 590 1168 600 Z" />
              <circle cx="1148" cy="556" r="3" />
              <path d="M1150 600 L1150 620 M1150 620 L1140 630 M1150 620 L1160 630" />
            </g>
            {/* kolam border */}
            {[0,1,2,3,4,5,6,7,8,9].map((i) => (
              <path key={`k${i}`} d={`M${60 + i * 120} 690 L${110 + i * 120} 660 L${160 + i * 120} 690 L${110 + i * 120} 720 Z`} fill="none" stroke="var(--accent)" strokeWidth="0.8" opacity="0.18" />
            ))}
            {/* paisley sprinkles */}
            {[0,1,2,3,4].map((i) => (
              <path key={`p${i}`} d={`M${520 + i * 140} ${180 + (i % 2) * 60} c 18 -22 40 -6 32 14 c -8 20 -34 24 -44 10 c -6 -8 0 -18 8 -18`} fill="none" stroke="var(--accent-2)" strokeWidth="0.8" opacity="0.22" />
            ))}
          </g>
        )}
        {accent === "silambu" && (
          <g>
            {/* Silambu anklet rings + dance arc */}
            <circle cx="920" cy="320" r="150" fill="none" stroke="var(--accent)" strokeWidth="1" opacity="0.18" />
            <circle cx="920" cy="320" r="110" fill="none" stroke="var(--accent-2)" strokeWidth="1" opacity="0.22" />
            <circle cx="920" cy="320" r="72" fill="none" stroke="var(--accent)" strokeWidth="1" opacity="0.18" />
            <circle cx="920" cy="320" r="35" fill="url(#pa-g1)" />
            {/* dancer abstract */}
            <path d="M260 640 C280 560 300 520 340 500 C360 470 380 450 400 460 C430 430 460 440 450 480 C470 500 460 540 430 560 C420 590 400 620 380 640" fill="none" stroke="var(--accent)" strokeWidth="1.2" opacity="0.35" />
            <path d="M340 500 C320 480 290 470 270 490" fill="none" stroke="var(--accent-2)" strokeWidth="1" opacity="0.3" />
            <path d="M430 540 C470 530 500 550 520 580" fill="none" stroke="var(--accent-2)" strokeWidth="1" opacity="0.3" />
          </g>
        )}
        {accent === "palani" && (
          <g className="palani-art">
            <defs>
              <linearGradient id="pa-palani-bg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0b2418" />
                <stop offset="55%" stopColor="#0e3a24" />
                <stop offset="100%" stopColor="#071a10" />
              </linearGradient>
              <linearGradient id="pa-palani-gold" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#c9a24a" stopOpacity="0.35" />
                <stop offset="50%" stopColor="#e8c96a" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#c9a24a" stopOpacity="0.35" />
              </linearGradient>
              <radialGradient id="pa-palani-mask" cx="50%" cy="48%" r="62%">
                <stop offset="0%" stopColor="#fff" stopOpacity="1" />
                <stop offset="72%" stopColor="#fff" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#fff" stopOpacity="0" />
              </radialGradient>
              <mask id="pa-palani-fade"><rect width="1200" height="800" fill="url(#pa-palani-mask)" /></mask>
            </defs>
            <rect width="1200" height="800" fill="url(#pa-palani-bg)" opacity="0.55" />
            <g mask="url(#pa-palani-fade)" stroke="#d9b45a" fill="none" strokeWidth="1" opacity="0.5">
              {/* far hills */}
              <path d="M0 560 L120 470 L240 540 L380 430 L520 530 L660 450 L800 540 L940 440 L1080 530 L1200 460" strokeWidth="0.9" opacity="0.7" />
              <path d="M0 600 L140 520 L280 580 L420 490 L560 570 L700 500 L840 580 L980 500 L1120 570 L1200 520" strokeWidth="0.7" opacity="0.5" />
              {/* waterfall */}
              <path d="M690 520 C700 560 688 600 700 640" strokeWidth="0.8" opacity="0.6" />
              <path d="M706 530 C716 566 704 600 716 636" strokeWidth="0.5" opacity="0.4" />
              {/* Palani hill with temple + steps */}
              <path d="M120 700 L260 500 L360 590 L470 420 L580 560 L640 700" strokeWidth="1.2" opacity="0.9" />
              <path d="M447 470 L470 420 L493 470 L470 500 Z" opacity="0.9" />
              <path d="M452 470 L470 440 L488 470" strokeWidth="0.7" />
              {Array.from({length:10}).map((_,i)=> <path key={`st${i}`} d={`M${440-i*6} ${500+i*17} L${500+i*6} ${500+i*17}`} strokeWidth="0.6" opacity={0.5} />)}
              {/* rope car */}
              <path d="M180 440 C260 420 380 430 440 460" strokeWidth="0.7" opacity="0.6" />
              <rect x="270" y="426" width="22" height="12" rx="3" strokeWidth="0.7" />
              <path d="M281 426 L281 418" strokeWidth="0.6" />
              <circle cx="281" cy="416" r="2" strokeWidth="0.6" />
              {/* small temple left */}
              <path d="M30 640 L30 580 L60 560 L90 580 L90 640 Z M40 640 L40 596 L80 596 L80 640" strokeWidth="0.8" opacity="0.8" />
              <path d="M55 560 L60 540 L65 560" strokeWidth="0.6" />
              {/* palm trees */}
              <path d="M640 640 L640 580 M640 580 C620 560 610 570 604 580 M640 580 C660 558 670 570 676 582 M640 580 C630 550 620 556 618 566 M640 580 C652 552 662 558 664 568" strokeWidth="0.7" opacity="0.7" />
              <path d="M760 660 L760 610 M760 610 C744 594 736 602 732 610 M760 610 C776 592 784 602 788 612 M760 610 C752 586 744 590 742 598" strokeWidth="0.6" opacity="0.6" />
              {/* vel (spear) */}
              <g className="palani-vel">
                <path d="M380 300 L394 360 L386 360 L386 560 L374 560 L374 360 L366 360 Z" strokeWidth="1.3" fill="url(#pa-palani-gold)" fillOpacity="0.25" />
                <path d="M356 350 C366 340 394 340 404 350" strokeWidth="1" />
                <path d="M362 368 C372 358 388 358 398 368" strokeWidth="0.7" opacity="0.7" />
                <circle cx="380" cy="290" r="4" strokeWidth="0.8" />
              </g>
              {/* peacock standing */}
              <g className="palani-peacock">
                <path d="M470 610 C450 590 452 560 470 548 C478 542 492 544 496 554 C504 546 518 550 520 562 C522 580 506 604 490 612 Z" strokeWidth="1" />
                <path d="M470 610 L462 640 M474 612 L474 640 M486 610 L496 636" strokeWidth="0.8" />
                <circle cx="482" cy="552" r="2.2" strokeWidth="0.7" />
                <path d="M520 562 C536 556 544 562 548 570 C538 574 528 572 520 566" strokeWidth="0.8" />
                {[0,1,2,3,4].map(i => <path key={`pf${i}`} d={`M${452-i*7} ${600+i*9} C${430-i*7} ${580+i*9} ${430-i*7} ${550+i*9} ${452-i*7} ${540+i*9}`} strokeWidth="0.6" opacity="0.55" />)}
              </g>
              {/* Murugan group with flag */}
              <g className="palani-murugan">
                <path d="M540 640 L540 560 M520 640 L520 580 M560 640 L560 580" strokeWidth="1" />
                <circle cx="540" cy="545" r="6" strokeWidth="0.8" />
                <path d="M530 560 C536 552 544 552 550 560 L552 600 L528 600 Z" strokeWidth="0.8" />
                <path d="M580 640 L580 540 M580 540 L600 550 L580 560" strokeWidth="0.9" />
                <path d="M600 550 L610 570" strokeWidth="0.7" opacity="0.7" />
                {[0,1,2,3].map(i => <g key={`mg${i}`}><circle cx={620+i*26} cy={600} r="4" strokeWidth="0.6" /><path d={`M${620+i*26} 604 L${620+i*26} 630`} strokeWidth="0.6" /></g>)}
              </g>
              {/* offerings: pots, bananas, drum */}
              <g className="palani-offerings">
                <path d="M800 640 C790 610 794 590 812 580 C830 590 834 610 824 640 Z" strokeWidth="1" />
                <path d="M812 580 L812 566" strokeWidth="0.7" />
                <path d="M844 640 C834 616 838 600 852 592 C866 600 870 616 860 640 Z" strokeWidth="0.9" />
                <path d="M760 640 C754 620 758 606 770 600 C782 606 786 620 780 640 Z" strokeWidth="0.8" />
                <path d="M880 620 C880 600 900 590 912 600 L908 640 L884 640 Z" strokeWidth="0.9" />
                <path d="M890 590 C896 580 906 580 912 590" strokeWidth="0.6" />
                <path d="M700 640 C700 620 716 610 730 618 C742 624 744 640 740 648 L704 648 Z" strokeWidth="0.8" />
                <path d="M716 612 L716 600 M726 614 L730 602" strokeWidth="0.6" />
              </g>
              {/* temple gopuram right */}
              <g className="palani-gopuram">
                <path d="M980 640 L980 560 L1010 540 L1040 560 L1040 640 Z" strokeWidth="1" />
                <path d="M990 640 L990 574 L1030 574 L1030 640" strokeWidth="0.7" />
                <path d="M1005 540 L1010 520 L1015 540" strokeWidth="0.7" />
                <path d="M960 640 L1060 640" strokeWidth="0.8" />
              </g>
              {/* cow */}
              <g className="palani-cow">
                <path d="M1080 620 C1090 600 1110 598 1122 608 C1132 616 1134 630 1126 640 L1090 640 C1080 636 1074 630 1080 620 Z" strokeWidth="0.9" />
                <path d="M1122 608 C1132 600 1140 604 1142 612" strokeWidth="0.7" />
                <path d="M1092 640 L1092 650 M1116 640 L1116 650" strokeWidth="0.7" />
              </g>
              {/* kolam border */}
              {[0,1,2,3,4,5,6,7,8,9].map((i) => (
                <path key={`pk${i}`} d={`M${60 + i * 120} 730 L${110 + i * 120} 700 L${160 + i * 120} 730 L${110 + i * 120} 760 Z`} strokeWidth="0.7" opacity="0.45" />
              ))}
              {/* paisley + flowers */}
              {[0,1,2,3,4].map((i) => (
                <path key={`pp${i}`} d={`M${560 + i * 130} ${200 + (i % 2) * 50} c 16 -20 38 -6 30 12 c -8 18 -32 22 -40 8 c -6 -8 0 -16 8 -16`} strokeWidth="0.7" opacity="0.55" />
              ))}
              {[0,1,2,3,4,5,6,7].map((i) => (
                <g key={`fl${i}`} opacity="0.5" transform={`translate(${120 + i * 145} ${160 + (i % 3) * 26})`}>
                  {[0,1,2,3,4].map((k) => <ellipse key={k} cx="0" cy="-6" rx="2.2" ry="5" strokeWidth="0.5" transform={`rotate(${k * 72})`} />)}
                  <circle cx="0" cy="0" r="1.4" strokeWidth="0.5" />
                </g>
              ))}
              {/* moon + birds */}
              <path d="M1080 170 C1096 170 1104 184 1096 196 C1092 202 1082 204 1076 198 C1086 194 1088 180 1080 170 Z" strokeWidth="0.8" opacity="0.7" />
              <path d="M900 150 C910 142 922 142 932 150" strokeWidth="0.6" opacity="0.5" />
              <path d="M940 175 C948 168 958 168 966 175" strokeWidth="0.5" opacity="0.4" />
            </g>
            {/* glowing gold wave */}
            <path
              className="palani-wave"
              d="M-60 520 C120 440 220 620 400 540 C580 460 680 640 860 560 C1040 480 1140 620 1260 540"
              fill="none" stroke="url(#pa-palani-gold)" strokeWidth="2.2" strokeLinecap="round"
              style={{ filter: "drop-shadow(0 0 6px #d9b45a)" }}
            />
            {/* Tamil words woven into the art */}
            <g fill="#d9b45a" stroke="none" opacity="0.4" fontFamily="sans-serif" fontWeight="700">
              <text x="120" y="380" fontSize="26">முருகா</text>
              <text x="560" y="220" fontSize="20" opacity="0.8">வெற்றிவேல்</text>
              <text x="880" y="360" fontSize="24" opacity="0.7">பழனி</text>
              <text x="1020" y="600" fontSize="18" opacity="0.6">ஓம்</text>
            </g>
            {/* Murugan flying on peacock vahana */}
            <g className="palani-vahanam">
              <g>
                {/* peacock body */}
                <path d="M0 0 C-14 -6 -18 -22 -8 -30 C-2 -35 8 -34 12 -26 C18 -30 28 -26 28 -18 C28 -6 16 4 6 6 Z" fill="none" stroke="#e8c96a" strokeWidth="1.1" opacity="0.95" />
                {/* wings */}
                <g className="palani-wing">
                  <path d="M-6 -24 C-28 -40 -46 -30 -46 -12 C-30 -14 -18 -18 -6 -24 Z" fill="none" stroke="#e8c96a" strokeWidth="0.9" opacity="0.8" />
                  <path d="M-8 -20 C-30 -28 -40 -18 -40 -2 C-26 -8 -16 -14 -8 -20 Z" fill="none" stroke="#d9b45a" strokeWidth="0.7" opacity="0.6" />
                </g>
                {/* tail feathers */}
                {[0,1,2,3].map(i => (
                  <path key={`vt${i}`} d={`M14 -12 C${30 + i * 6} ${-6 + i * 4} ${38 + i * 6} ${6 + i * 4} ${30 + i * 6} ${14 + i * 4}`} fill="none" stroke="#d9b45a" strokeWidth="0.6" opacity={0.55 - i * 0.08} />
                ))}
                {/* Murugan rider */}
                <g className="palani-rider">
                  <circle cx="10" cy="-46" r="4.5" fill="none" stroke="#f0d98a" strokeWidth="0.9" />
                  <path d="M6 -42 C10 -46 14 -46 16 -42 L18 -30 L6 -30 Z" fill="none" stroke="#f0d98a" strokeWidth="0.8" />
                  <path d="M4 -32 L-2 -24 M18 -32 L24 -26" stroke="#f0d98a" strokeWidth="0.7" />
                  <path d="M22 -48 L34 -62 M34 -62 L38 -58" stroke="#f0d98a" strokeWidth="0.8" />
                  <circle cx="10" cy="-52" r="2.2" fill="none" stroke="#f0d98a" strokeWidth="0.6" />
                </g>
              </g>
              <animateMotion dur="30s" repeatCount="indefinite"
                path="M120 300 C340 180 560 360 760 240 C960 140 1120 260 1080 400 C1040 540 820 520 640 440 C460 360 240 460 120 380 C40 330 60 330 120 300 Z" />
            </g>
          </g>
        )}
        {accent === "trichy" && (
          <g>
            {/* Rockfort temple on rock + Kaveri river */}
            <path d="M760 660 L860 420 L980 660 Z" fill="url(#pa-g1)" stroke="var(--accent)" strokeWidth="1.1" opacity="0.5" />
            <path d="M830 660 L870 520 L910 660" fill="none" stroke="var(--accent-2)" strokeWidth="1" opacity="0.35" />
            <path d="M850 520 L870 470 L890 520 Z" fill="none" stroke="var(--accent-2)" strokeWidth="1" opacity="0.4" />
            <path d="M700 660 L1040 660" {...common} />
            <path d="M0 700 C180 670 340 730 520 700 C700 670 860 730 1040 700 C1120 688 1160 700 1200 695" {...common} opacity={0.35} />
            <path d="M0 740 C200 715 360 760 560 735 C760 710 920 755 1200 730" {...common} opacity={0.2} />
          </g>
        )}
        {accent === "tamilsilk" && (
          <g>
            {/* Kanjeevaram silk border motifs */}
            {[0,1,2,3,4,5,6,7].map((i) => <path key={i} d={`M${80+i*140} 120 C${140+i*140} 260 ${20+i*140} 420 ${100+i*140} 700`} fill="none" stroke="var(--accent)" strokeWidth="1" opacity={0.14 + (i%3)*0.04} />)}
            {[0,1,2,3,4,5,6,7,8,9].map((i) => <path key={`z${i}`} d={`M${60+i*110} 700 L${115+i*110} 660 L${170+i*110} 700 Z`} fill="none" stroke="var(--accent-2)" strokeWidth="0.9" opacity="0.22" />)}
            <path d="M0 700 C300 660 600 740 900 680 C1000 660 1100 700 1200 690" fill="url(#pa-g1)" opacity="0.8" />
          </g>
        )}
        {accent === "coffee" && (
          <g className="coffee-art">
            {/* coffee plantation hills */}
            <path d="M0 620 L160 470 L320 580 L480 430 L640 570 L800 460 L960 590 L1120 490 L1200 560 L1200 800 L0 800 Z" fill="url(#pa-g1)" opacity="0.75" />
            <path d="M0 620 L160 470 L320 580 L480 430 L640 570 L800 460 L960 590 L1120 490 L1200 560" fill="none" stroke="var(--accent)" strokeWidth="1" opacity="0.3" />
            {/* coffee plants with beans */}
            {[0,1,2,3,4].map((i) => (
              <g key={`cp${i}`} className="coffee-plant" style={{ animationDelay: `${i * 0.4}s` }} opacity="0.35" stroke="var(--accent-2)" fill="none" strokeWidth="0.8">
                <path d={`M${120 + i * 200} 650 C${128 + i * 200} 610 ${112 + i * 200} 580 ${124 + i * 200} 545`} />
                <path d={`M${124 + i * 200} 600 C${110 + i * 200} 588 ${106 + i * 200} 576 ${110 + i * 200} 562`} />
                <path d={`M${122 + i * 200} 585 C${138 + i * 200} 574 ${142 + i * 200} 562 ${138 + i * 200} 548`} />
                {[0,1,2].map((k) => <ellipse key={k} cx={116 + i * 200 + k * 10} cy={560 + k * 14} rx="4" ry="6" />)}
              </g>
            ))}
            {/* brass filter with dripping decoction */}
            <g className="coffee-filter" opacity="0.55" stroke="var(--accent)" fill="none" strokeWidth="1.1">
              <path d="M760 300 L860 300 L850 332 L770 332 Z" />
              <path d="M770 332 L850 332 L840 382 L780 382 Z" />
              <path d="M780 382 L840 382 L832 430 L788 430 Z" />
              <path d="M810 430 L810 520" className="coffee-stream" stroke="var(--accent-2)" strokeWidth="2" />
              <ellipse cx="810" cy="300" rx="50" ry="7" strokeWidth="0.8" />
              <path d="M800 276 L820 276" strokeWidth="0.8" opacity="0.7" />
            </g>
            {/* davara tumbler + saucer */}
            <g className="coffee-tumbler" opacity="0.6" stroke="var(--accent)" fill="none" strokeWidth="1.2">
              <ellipse cx="540" cy="620" rx="82" ry="14" strokeWidth="0.9" />
              <path d="M476 612 L476 550 C476 538 490 532 504 532 L576 532 C590 532 604 538 604 550 L604 612" />
              <ellipse cx="540" cy="534" rx="64" ry="9" strokeWidth="0.9" />
              <path className="coffee-steam steam-a" d="M516 512 C506 490 524 476 514 456" stroke="var(--accent-2)" strokeWidth="1.2" />
              <path className="coffee-steam steam-b" d="M548 508 C538 486 556 470 546 450" stroke="var(--accent-2)" strokeWidth="1" />
              <path className="coffee-steam steam-c" d="M576 514 C568 494 584 480 576 462" stroke="var(--accent-2)" strokeWidth="0.8" />
            </g>
            {/* scattered coffee beans */}
            {[0,1,2,3,4,5,6,7].map((i) => (
              <g key={`cb${i}`} className="coffee-bean" style={{ animationDelay: `${i * 0.35}s` }} transform={`translate(${320 + i * 92} ${690 - (i % 3) * 22}) rotate(${i * 37})`} opacity="0.4">
                <ellipse cx="0" cy="0" rx="7" ry="10" fill="none" stroke="var(--accent-2)" strokeWidth="0.9" />
                <path d="M0 -8 C3 -4 3 4 0 8" fill="none" stroke="var(--accent-2)" strokeWidth="0.7" />
              </g>
            ))}
            {/* kolam border */}
            {[0,1,2,3,4,5,6,7,8,9].map((i) => (
              <path key={`ck${i}`} d={`M${60 + i * 120} 730 L${110 + i * 120} 700 L${160 + i * 120} 730 L${110 + i * 120} 760 Z`} fill="none" stroke="var(--accent)" strokeWidth="0.7" opacity="0.4" />
            ))}
          </g>
        )}

      </svg>
    </div>
  );
}

function LiquidBackground({ accent }: { accent: string }) {
  return (
    <div className="liquid-bg" aria-hidden="true">
      <span className="moving-gradient" />
      {PLACE_ART_ACCENTS.includes(accent) && <PlaceArt accent={accent} />}
      <span className="liquid-blob blob-1" />
      <span className="liquid-blob blob-2" />
      <span className="liquid-blob blob-3" />
    </div>
  );
}

const COFFEE_SHADES = ["#2e1a0e", "#4a2b17", "#6b3f22", "#8a5530", "#a86e42", "#c48d5c"];

function CoffeePour() {
  const pixels = useMemo(
    () => Array.from({ length: 96 }, (_, i) => ({
      left: (i % 16) * (100 / 16) + Math.random() * 2.4,
      delay: Math.random() * 0.9,
      dur: 1.1 + Math.random() * 1.1,
      shade: COFFEE_SHADES[i % COFFEE_SHADES.length],
      size: 24 + Math.random() * 24,
    })),
    [],
  );
  return (
    <div className="coffee-pour" aria-hidden="true">
      <div className="coffee-fill" />
      {pixels.map((px, i) => (
        <span
          key={i}
          className="coffee-pixel"
          style={{
            left: `${px.left}%`,
            width: px.size,
            height: px.size,
            background: px.shade,
            animationDelay: `${px.delay}s`,
            animationDuration: `${px.dur}s`,
          }}
        />
      ))}
      <div className="coffee-foam" />
    </div>
  );
}

export default function App() {
  const [state, setState] = useState<AppState>(() => loadState());
  const [active, setActive] = useState<NavKey>("dashboard");
  const [history, setHistory] = useState<NavKey[]>([]);
  const [systemDark, setSystemDark] = useState(() => !!window.matchMedia?.("(prefers-color-scheme: dark)").matches);
  const [updateInfo, setUpdateInfo] = useState<UpdateInfo | null>(null);
  const [showSplash, setShowSplash] = useState(true);
  const [glassLabOpen, setGlassLabOpen] = useState(false);
  const firstRun = useRef(true);
  const [chennaiSparkle, setChennaiSparkle] = useState(false);
  useEffect(() => { const t = window.setTimeout(() => setShowSplash(false), 1900); return () => window.clearTimeout(t); }, []);
  useEffect(() => {
    if (firstRun.current) return;
    if (state.accent === "chennai") {
      discoverEgg("chennai");
      setChennaiSparkle(true);
      const t = window.setTimeout(() => setChennaiSparkle(false), 1400);
      return () => window.clearTimeout(t);
    }
    setChennaiSparkle(false);
  }, [state.accent]);
  const [palaniWords, setPalaniWords] = useState<{ word: string; left: number; top: number; delay: number }[]>([]);
  useEffect(() => {
    if (firstRun.current) return;
    if (state.accent !== "palani") { setPalaniWords([]); return; }
    discoverEgg("palani");
    const words = [...TAMIL_WORDS].sort(() => Math.random() - 0.5).slice(0, 7);
    setPalaniWords(words.map((word, i) => ({
      word,
      left: 6 + Math.random() * 82,
      top: 8 + Math.random() * 76,
      delay: i * 0.16,
    })));
    const t = window.setTimeout(() => setPalaniWords([]), 3200);
    return () => window.clearTimeout(t);
  }, [state.accent]);
  const [thanjavurPaint, setThanjavurPaint] = useState(false);
  useEffect(() => {
    if (firstRun.current) return;
    if (state.accent !== "thanjavur") { setThanjavurPaint(false); return; }
    discoverEgg("thanjavur");
    setThanjavurPaint(true);
    const t = window.setTimeout(() => setThanjavurPaint(false), 3300);
    return () => window.clearTimeout(t);
  }, [state.accent]);
  const [coffeePour, setCoffeePour] = useState(false);
  useEffect(() => {
    if (firstRun.current) return;
    if (state.accent !== "coffee") { setCoffeePour(false); return; }
    setCoffeePour(true);
    const t = window.setTimeout(() => setCoffeePour(false), 3200);
    return () => window.clearTimeout(t);
  }, [state.accent]);
  useEffect(() => { firstRun.current = false; }, []);
  const [splashTaps, setSplashTaps] = useState(0);
  const [stars, setStars] = useState<{ left: number; delay: number; dur: number; size: number; ch: string }[]>([]);
  const triggerStarShower = () => {
    haptic(8);
    discoverEgg("stars");
    setStars(Array.from({ length: 16 }, () => ({
      left: Math.random() * 100,
      delay: Math.random() * 0.9,
      dur: 1.5 + Math.random() * 1.8,
      size: 10 + Math.random() * 16,
      ch: Math.random() > 0.5 ? "✦" : "★",
    })));
    window.setTimeout(() => setStars([]), 3600);
  };

  // Debounced persistence keeps typing and navigation smooth.
  useEffect(() => {
    const timer = window.setTimeout(() => saveState(state), 220);
    return () => window.clearTimeout(timer);
  }, [state]);

  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-color-scheme: dark)");
    if (!mq) return;
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  useEffect(() => {
    if (!state.timer.running) return;
    const timer = window.setInterval(() => {
      setState((s) => {
        if (!s.timer.running) return s;
        if (s.timer.secondsLeft <= 1) return { ...s, timer: { ...s.timer, secondsLeft: 0, running: false } };
        return { ...s, timer: { ...s.timer, secondsLeft: s.timer.secondsLeft - 1 } };
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [state.timer.running]);

  // A gentle haptic pulse when a focus session completes.
  const wasRunning = useRef(false);
  useEffect(() => {
    const running = state.timer.running;
    if (!running && wasRunning.current && state.timer.secondsLeft === 0) haptic(18);
    wasRunning.current = running;
  }, [state.timer.running, state.timer.secondsLeft]);

  useEffect(() => {
    document.documentElement.lang = state.language === "ta" ? "ta" : "en";
  }, [state.language]);

  // Check for a newer published version on launch, on resume and when back online.
  useEffect(() => {
    let alive = true;
    let inFlight = false;
    let lastSuccess = 0;

    const run = () => {
      if (inFlight) return;
      if (lastSuccess && Date.now() - lastSuccess < 30_000) return;
      inFlight = true;
      checkForUpdate()
        .then((info) => {
          inFlight = false;
          if (!info) return;
          lastSuccess = Date.now();
          if (alive && compareVersions(info.version, APP_VERSION) > 0) setUpdateInfo(info);
        })
        .catch(() => {
          inFlight = false;
        });
    };

    run();
    const onVisible = () => {
      if (document.visibilityState === "visible") run();
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("online", run);
    return () => {
      alive = false;
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("online", run);
    };
  }, []);

  const navigate = (next: NavKey) => {
    if (active === next) return;
    setHistory((h) => [...h.slice(-10), active]);
    setActive(next);
  };
  const goBack = () => {
    haptic(6);
    if (history.length === 0) {
      setActive("dashboard");
      return;
    }
    setHistory((h) => h.slice(0, -1));
    setActive(history[history.length - 1]);
  };

  // Keep Android/browser back inside the app instead of exiting abruptly.
  useEffect(() => {
    const pushState = () => {
      try { window.history.pushState({ ak: true }, ""); } catch { /* ignore */ }
    };
    pushState();
    const onPop = () => { goBack(); pushState(); };
    window.addEventListener("popstate", onPop);

    let remove: any;
    (async () => {
      try {
        const mod: any = await import("@capacitor/app");
        remove = await mod.App.addListener("backButton", () => {
          if (history.length > 0) goBack();
        });
      } catch { /* web */ }
    })();
    return () => {
      window.removeEventListener("popstate", onPop);
      try { remove?.remove?.(); } catch { /* ignore */ }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [history.length]);

  const api = useMemo(() => ({
    setThemeMode: (themeMode: ThemeMode) => setState((s) => ({ ...s, themeMode })),
    setMenuMotion: (menuMotion: "flow-vertical" | "flow-horizontal" | "calm") => setState((s) => ({ ...s, menuMotion })),
    cycleThemeMode: () => {
      haptic(6);
      setState((s) => ({ ...s, themeMode: s.themeMode === "light" ? "dark" : s.themeMode === "dark" ? "amoled" : s.themeMode === "amoled" ? "auto" : "light" }));
    },
    setLanguage: (language: AppState["language"]) => setState((s) => ({ ...s, language })),
    setAccent: (accent: AccentKey) => setState((s) => ({ ...s, accent })),
    setTransparency: (transparency: number) => setState((s) => ({
      ...s,
      transparency: Math.max(0, Math.min(100, Number.isFinite(transparency) ? Math.round(transparency) : s.transparency)),
    })),
    setGlassBlur: (glassBlur: number) => setState((s) => ({
      ...s,
      glassBlur: Math.max(0, Math.min(100, Number.isFinite(glassBlur) ? Math.round(glassBlur) : s.glassBlur)),
    })),
    setGlassResonance: (glassResonance: number) => setState((s) => ({
      ...s,
      glassResonance: Math.max(80, Math.min(220, Number.isFinite(glassResonance) ? Math.round(glassResonance) : s.glassResonance)),
    })),
    completeOnboarding: (name: string, currency: "INR" | "USD", focus: string) =>
      setState((s) => ({
        ...s,
        introSeen: true,
        profile: { name: name.trim() || "Friend", currency, focus: focus.trim(), role: "", bio: "", avatar: { ...DEFAULT_AVATAR } },
      })),
    updateProfile: (patch: Partial<NonNullable<AppState["profile"]>>) => {
      if (patch.name && patch.name.trim().toLowerCase() === "filter coffee") discoverEgg("coffee");
      setState((s) => ({
        ...s,
        profile: {
          ...(s.profile ?? { name: "Friend", currency: "INR" as const, focus: "", role: "", bio: "", avatar: { ...DEFAULT_AVATAR } }),
          ...patch,
        },
      }));
    },
    addTask: (title: string, priority: Task["priority"], due: string, tag: string) =>
      setState((s) => ({ ...s, tasks: [{ id: id(), title, priority, due, tag, done: false, createdAt: new Date().toISOString() }, ...s.tasks] })),
    toggleTask: (taskId: string) => setState((s) => ({ ...s, tasks: s.tasks.map((t) => t.id === taskId ? { ...t, done: !t.done } : t) })),
    deleteTask: (taskId: string) => setState((s) => ({ ...s, tasks: s.tasks.filter((t) => t.id !== taskId) })),
    addTx: (tx: NewTx) => setState((s) => ({ ...s, txs: [{ ...tx, amount: round2(tx.amount), id: id(), date: tx.date || todayISO() }, ...s.txs] })),
    deleteTx: (txId: string) => setState((s) => ({ ...s, txs: s.txs.filter((t) => t.id !== txId) })),
    addNote: (title: string, body: string, tag: NewNoteTag = "All") =>
      setState((s) => ({
        ...s,
        notes: [{ id: id(), title, body, pinned: false, tag, updatedAt: new Date().toISOString(), todos: [] }, ...s.notes],
      })),
    updateNote: (noteId: string, patch: Partial<{ title: string; body: string; tag: NewNoteTag }>) =>
      setState((s) => ({ ...s, notes: s.notes.map((n) => n.id === noteId ? { ...n, ...patch, updatedAt: new Date().toISOString() } : n) })),
    deleteNote: (noteId: string) => setState((s) => ({ ...s, notes: s.notes.filter((n) => n.id !== noteId) })),
    togglePinNote: (noteId: string) =>
      setState((s) => ({ ...s, notes: s.notes.map((n) => n.id === noteId ? { ...n, pinned: !n.pinned, updatedAt: new Date().toISOString() } : n) })),
    addTodoToNote: (noteId: string, text: string) => setState((s) => ({
      ...s,
      notes: s.notes.map((n) => n.id === noteId
        ? { ...n, todos: [...n.todos, { id: id(), text, done: false }], updatedAt: new Date().toISOString() }
        : n),
    })),
    toggleTodo: (noteId: string, todoId: string) => setState((s) => ({
      ...s,
      notes: s.notes.map((n) => n.id === noteId
        ? { ...n, todos: n.todos.map((td) => td.id === todoId ? { ...td, done: !td.done } : td), updatedAt: new Date().toISOString() }
        : n),
    })),
    deleteTodo: (noteId: string, todoId: string) => setState((s) => ({
      ...s,
      notes: s.notes.map((n) => n.id === noteId
        ? { ...n, todos: n.todos.filter((td) => td.id !== todoId), updatedAt: new Date().toISOString() }
        : n),
    })),
    addGlobalTodo: (text: string, noteTitle?: string) => setState((s) => {
      const wanted = (noteTitle || "").trim().toLowerCase();
      const existing = wanted
        ? s.notes.find((n) => n.title.trim().toLowerCase() === wanted || n.title.trim().toLowerCase().includes(wanted))
        : s.notes.find((n) => n.tag === "To-Do" || ["to-do", "todo"].includes(n.title.trim().toLowerCase()));
      const todo: TodoItem = { id: id(), text, done: false };
      const now = new Date().toISOString();
      if (existing) {
        return {
          ...s,
          notes: s.notes.map((n) => n.id === existing.id ? { ...n, todos: [...n.todos, todo], updatedAt: now } : n),
        };
      }
      return {
        ...s,
        notes: [
          { id: id(), title: noteTitle?.trim() || "To-Do", body: "", pinned: false, tag: "To-Do" as const, updatedAt: now, todos: [todo] },
          ...s.notes,
        ],
      };
    }),
    removeTodoByText: (query: string) => setState((s) => {
      const q = query.trim().toLowerCase();
      if (!q) return s;
      let removed = false;
      const notes = s.notes.map((n) => {
        const todos = n.todos.filter((td) => {
          if (removed) return true;
          const text = td.text.toLowerCase();
          if (text.includes(q) || q.includes(text)) {
            removed = true;
            return false;
          }
          return true;
        });
        return todos.length === n.todos.length ? n : { ...n, todos, updatedAt: new Date().toISOString() };
      });
      return removed ? { ...s, notes } : s;
    }),
    addMemory: (text: string) => setState((s) => ({
      ...s,
      memories: [{ id: id(), text, createdAt: new Date().toISOString() }, ...s.memories],
    })),
    deleteMemory: (memoryId: string) => setState((s) => ({ ...s, memories: s.memories.filter((m) => m.id !== memoryId) })),
    addBill: (name: string, amount: number, dueDay: number, frequency: Bill["frequency"]) =>
      setState((s) => ({
        ...s,
        bills: [{ id: id(), name, amount: round2(amount), dueDay, frequency, paid: false, createdAt: new Date().toISOString() }, ...s.bills],
      })),
    toggleBillPaid: (billId: string) => setState((s) => ({ ...s, bills: s.bills.map((b) => b.id === billId ? { ...b, paid: !b.paid } : b) })),
    deleteBill: (billId: string) => setState((s) => ({ ...s, bills: s.bills.filter((b) => b.id !== billId) })),
    addLedgerEntry: (person: string, type: LedgerEntry["type"], amount: number, note: string) =>
      setState((s) => ({
        ...s,
        ledger: [{ id: id(), person, type, amount: round2(amount), note, status: "awaiting", createdAt: new Date().toISOString() }, ...s.ledger],
      })),
    setLedgerStatus: (entryId: string, status: LedgerEntry["status"]) =>
      setState((s) => ({ ...s, ledger: s.ledger.map((e) => e.id === entryId ? { ...e, status } : e) })),
    deleteLedger: (entryId: string) => setState((s) => ({ ...s, ledger: s.ledger.filter((e) => e.id !== entryId) })),
    contraSettle: (person: string) => setState((s) => {
      const key = person.trim().toLowerCase();
      if (!key) return s;
      const open = s.ledger.filter((e) => e.person.trim().toLowerCase() === key && e.status !== "settled");
      const receive = open.filter((e) => e.type === "receivable").reduce((a, b) => a + b.amount, 0);
      const pay = open.filter((e) => e.type === "payable").reduce((a, b) => a + b.amount, 0);
      if (receive <= 0 || pay <= 0) return s;
      const net = Math.round((receive - pay) * 100) / 100;
      const displayPerson = open[0].person;
      const rest = s.ledger.filter((e) => !(e.person.trim().toLowerCase() === key && e.status !== "settled"));
      if (Math.abs(net) < 0.005) return { ...s, ledger: rest };
      const combined: LedgerEntry = {
        id: id(),
        person: displayPerson,
        type: net > 0 ? "receivable" : "payable",
        amount: round2(Math.abs(net)),
        note: "Contra net",
        status: "awaiting",
        createdAt: new Date().toISOString(),
      };
      return { ...s, ledger: [combined, ...rest] };
    }),
    addSheetRow: (category: string, planned: number, actual: number) =>
      setState((s) => ({ ...s, sheetRows: [...s.sheetRows, { id: id(), category, planned: round2(planned), actual: round2(actual) }] })),
    deleteSheetRow: (rowId: string) => setState((s) => ({ ...s, sheetRows: s.sheetRows.filter((r) => r.id !== rowId) })),
    startTimer: () => setState((s) => {
      const total = Math.max(1, s.timer.totalSeconds || s.timer.secondsLeft || 25 * 60);
      const secondsLeft = s.timer.secondsLeft > 0 ? s.timer.secondsLeft : total;
      return { ...s, timer: { ...s.timer, totalSeconds: total, secondsLeft, running: true } };
    }),
    pauseTimer: () => setState((s) => ({ ...s, timer: { ...s.timer, running: false } })),
    resetTimer: (seconds = 25 * 60, label = "time.session") =>
      setState((s) => ({ ...s, timer: { ...s.timer, running: false, secondsLeft: seconds, totalSeconds: seconds, label } })),
    setTimerSeconds: (seconds: number, label = "time.session") =>
      setState((s) => ({ ...s, timer: { ...s.timer, running: false, secondsLeft: seconds, totalSeconds: seconds, label } })),
    setSelectedDay: (day: number) => setState((s) => ({ ...s, selectedDay: day })),
    addChat: (role: "user" | "assistant", text: string) =>
      setState((s) => ({ ...s, chats: [...s.chats, { id: id(), role, text, at: new Date().toISOString() }] })),
    clearChats: () => setState((s) => ({ ...s, chats: [] })),
    dismissUpdate: (version: string) => setState((s) => ({ ...s, dismissedUpdate: version })),
  }), []);

  const resolvedTheme = useMemo(
    () => resolveTheme(state.themeMode, state.theme, systemDark),
    [state.themeMode, state.theme, systemDark],
  );
  const themeClass = `theme-root theme-${resolvedTheme} accent-${state.accent} motion-${state.menuMotion || 'flow-vertical'}`;
  const themeStyle = {
    ...accentVars(state.accent, state.transparency, state.glassBlur, resolvedTheme),
    "--glass-sat": `${state.glassResonance}%`,
  } as React.CSSProperties;

  // Keep the native status/navigation bar in sync with the app theme.
  useEffect(() => {
    // The Glass Lab manages its own system-bar colours while it is open.
    if (glassLabOpen) return;
    const el = document.querySelector(".theme-root") as HTMLElement | null;
    const cssBg = el ? getComputedStyle(el).getPropertyValue("--bg").trim() : "";
    const color = cssBg || (resolvedTheme === "frosted-light" ? "#f6f1f4" : "#18151c");
    const isDark = resolvedTheme !== "frosted-light";
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", color);
    if (Capacitor.isNativePlatform()) {
      StatusBar.setBackgroundColor({ color }).catch(() => undefined);
      StatusBar.setStyle({ style: isDark ? Style.Dark : Style.Light }).catch(() => undefined);
    }
  }, [resolvedTheme, state.accent, glassLabOpen]);

  if (!state.profile) {
    return (
      <div className={themeClass} style={themeStyle}>
        <LiquidBackground accent={state.accent} />
        <OnboardingPage
          lang={state.language}
          themeMode={state.themeMode}
          accent={state.accent}
          onLanguageChange={api.setLanguage}
          onThemeModeChange={api.setThemeMode}
          onAccentChange={api.setAccent}
          onComplete={api.completeOnboarding}
        />
      </div>
    );
  }

  const page = (() => {
    switch (active) {
      case "dashboard":
        return <DashboardPage state={state} onNavigate={navigate} onSelectDay={api.setSelectedDay} />;
      case "tasks":
        return <TasksPage state={state} onAdd={api.addTask} onToggle={api.toggleTask} onDelete={api.deleteTask} />;
      case "time":
        return <TimePage state={state} onStart={api.startTimer} onPause={api.pauseTimer} onReset={api.resetTimer} />;
      case "notes":
        return (
          <NotesPage
            state={state}
            onAdd={api.addNote}
            onDelete={api.deleteNote}
            onTogglePin={api.togglePinNote}
            onUpdate={api.updateNote}
            onAddTodo={api.addTodoToNote}
            onToggleTodo={api.toggleTodo}
            onDeleteTodo={api.deleteTodo}
          />
        );
      case "sheets":
        return (
          <SheetsPage
            state={state}
            onAddRow={api.addSheetRow}
            onDeleteRow={api.deleteSheetRow}
            onAddBill={api.addBill}
            onToggleBillPaid={api.toggleBillPaid}
            onDeleteBill={api.deleteBill}
          />
        );
      case "finance":
        return <FinancePage state={state} onAdd={api.addTx} onDelete={api.deleteTx} />;
      case "ledger":
        return <LedgerPage state={state} onAdd={api.addLedgerEntry} onStatus={api.setLedgerStatus} onDelete={api.deleteLedger} onNet={api.contraSettle} />;
      case "settings":
        return (
          <SettingsPage
            state={state}
            onThemeModeChange={api.setThemeMode}
            onMenuMotionChange={api.setMenuMotion}
            onLanguageChange={api.setLanguage}
            onAccentChange={api.setAccent}
            onTransparencyChange={api.setTransparency}
            onGlassBlurChange={api.setGlassBlur}
            onGlassResonanceChange={api.setGlassResonance}
            onOpenGlassLab={() => setGlassLabOpen(true)}
            onUpdateProfile={api.updateProfile}
            onNavigate={navigate}
          />
        );
      case "avatar":
        return <AvatarPage state={state} onUpdateProfile={api.updateProfile} onNavigate={navigate} />;
      case "profile":
        return <ProfilePage state={state} onUpdateProfile={api.updateProfile} onNavigate={navigate} />;
      case "ai":
        return (
          <AiPage
            state={state}
            onAddChat={api.addChat}
            onClear={api.clearChats}
            onAddTask={api.addTask}
            onToggleTask={api.toggleTask}
            onDeleteTask={api.deleteTask}
            onAddNote={api.addNote}
            onDeleteNote={api.deleteNote}
            onAddTodo={api.addGlobalTodo}
            onRemoveTodo={api.removeTodoByText}
            onAddTx={api.addTx}
            onDeleteTx={api.deleteTx}
            onAddMemory={api.addMemory}
            onDeleteMemory={api.deleteMemory}
            onSetTimer={api.setTimerSeconds}
            onStartTimer={api.startTimer}
            onPauseTimer={api.pauseTimer}
            onResetTimer={api.resetTimer}
          />
        );
      default:
        return <DashboardPage state={state} onNavigate={navigate} onSelectDay={api.setSelectedDay} />;
    }
  })();

  const closeUpdate = () => {
    if (updateInfo) setState((s) => ({ ...s, dismissedUpdate: updateInfo.version }));
    setUpdateInfo(null);
  };

  if (glassLabOpen) {
    const themeLabel = state.themeMode === "light" ? "Light" : state.themeMode === "dark" ? "Dark" : state.themeMode === "amoled" ? "AMOLED" : "Auto";
    return (
      <div className={`${themeClass} glasslab-root`} style={themeStyle}>
        <GlassLab
          onClose={() => setGlassLabOpen(false)}
          transparency={state.transparency}
          blur={state.glassBlur}
          resonance={state.glassResonance}
          themeLabel={themeLabel}
          onChange={(patch) => {
            if (patch.transparency !== undefined) api.setTransparency(patch.transparency);
            if (patch.blur !== undefined) api.setGlassBlur(patch.blur);
            if (patch.resonance !== undefined) api.setGlassResonance(patch.resonance);
          }}
        />
      </div>
    );
  }

  return (
    <div className={themeClass} style={themeStyle}>
      <LiquidBackground accent={state.accent} />
      {chennaiSparkle && <div className="chennai-sparkle" aria-hidden="true" />}
      <ThanjavurPainting active={thanjavurPaint} />
      {palaniWords.length > 0 && (
        <div className="palani-words" aria-hidden="true">
          {palaniWords.map((w, i) => (
            <span key={`${w.word}-${i}`} className="palani-word" style={{ left: `${w.left}%`, top: `${w.top}%`, animationDelay: `${w.delay}s` }}>
              {w.word}
            </span>
          ))}
        </div>
      )}
      <div className={`splash-screen ${showSplash ? "" : "hide"}`} aria-hidden={!showSplash}>
        <div className="splash-art" aria-hidden="true">
          <span className="splash-orb splash-orb-a" />
          <span className="splash-orb splash-orb-b" />
          <span className="splash-ring splash-ring-a" />
          <span className="splash-ring splash-ring-b" />
        </div>
        <div className="splash-inner">
          <div
            className="splash-logo"
            role="button"
            tabIndex={0}
            aria-label="AkiToolkit"
            onClick={() => {
              const n = splashTaps + 1;
              setSplashTaps(n);
              if (n >= 3) { setSplashTaps(0); triggerStarShower(); }
            }}
          >
            <svg width="52" height="52" viewBox="0 0 64 64" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
              <path d="M22 44 L30 20 L34 20 L42 44" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M26.5 36 L37.5 36" fill="none" stroke="rgba(255,255,255,0.8)" strokeWidth="2.8" strokeLinecap="round" />
              <circle cx="32" cy="16.5" r="2.4" fill="#fff" opacity="0.95" />
            </svg>
          </div>
          <h1 className="splash-title">AkiToolkit</h1>
          <p className="splash-sub">Your calm space to get things done.</p>
          <div className="splash-bar"><span className="splash-bar-fill" /></div>
        </div>
      </div>
      {stars.length > 0 && (
        <div className="star-shower" aria-hidden="true">
          <span className="star-shower-haze" />
          {stars.map((s, i) => (
            <span
              key={i}
              className="star-meteor"
              style={{ left: `${s.left}%`, fontSize: `${s.size}px`, animationDelay: `${s.delay}s`, animationDuration: `${s.dur}s` }}
            >
              {s.ch}
            </span>
          ))}
        </div>
      )}
      {coffeePour && <CoffeePour />}
      <AppShell
        lang={state.language}
        active={active}
        onNavigate={navigate}
        onBack={goBack}
        canBack={history.length > 0}
        profileName={state.profile.name}
        profileHumation={state.profile.humation}
        themeMode={state.themeMode}
        onCycleThemeMode={api.cycleThemeMode}
      >
        <div key={active} className="page-transition">
          {page}
        </div>
      </AppShell>
      {updateInfo && state.dismissedUpdate !== updateInfo.version && (
        <UpdateModal
          lang={state.language}
          current={APP_VERSION}
          info={updateInfo}
          onLater={closeUpdate}
        />
      )}
    </div>
  );
}
