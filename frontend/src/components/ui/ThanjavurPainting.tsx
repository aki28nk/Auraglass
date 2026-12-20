type Props = { active: boolean };

/**
 * Full-screen Thanjavur painting animation.
 * Gold line art draws itself in like a Tanjore painting being brushed,
 * then the overlay fades away.
 */
export function ThanjavurPainting({ active }: Props) {
  if (!active) return null;
  const draw = (i: number) => ({ animationDelay: `${i * 0.09}s` });
  return (
    <div className="thanjavur-paint" aria-hidden="true">
      <div className="thanjavur-paint-wash" />
      <svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
        <g fill="none" stroke="#f0d27a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          {/* Big Temple vimana */}
          <path className="tp-draw" style={draw(0)} d="M420 640 L420 580 L470 520 L500 380 L530 520 L580 580 L580 640" />
          <path className="tp-draw" style={draw(1)} d="M470 580 L500 340 L530 580" />
          <path className="tp-draw" style={draw(2)} d="M488 380 L500 300 L512 380" />
          <circle className="tp-draw" style={draw(2)} cx="500" cy="290" r="7" />
          {/* Gopuram */}
          <path className="tp-draw" style={draw(3)} d="M760 640 L800 440 L840 640 Z" />
          <path className="tp-draw" style={draw(4)} d="M775 640 L800 500 L825 640" />
          <path className="tp-draw" style={draw(4)} d="M792 440 L800 410 L808 440" />
          {/* Palace arch */}
          <path className="tp-draw" style={draw(5)} d="M620 640 L620 540 C620 490 650 460 690 460 C730 460 760 490 760 540 L760 640" />
          <path className="tp-draw" style={draw(6)} d="M640 640 L640 550 C640 510 660 490 690 490 C720 490 740 510 740 550 L740 640" />
          {/* Dancer */}
          <circle className="tp-draw" style={draw(7)} cx="330" cy="440" r="14" />
          <path className="tp-draw" style={draw(8)} d="M330 454 L330 510 M330 470 L300 492 M330 470 L362 452 M330 510 L306 570 M330 510 L356 566" />
          <path className="tp-draw" style={draw(9)} d="M300 492 L286 512 M362 452 L382 432" />
          {/* Veena */}
          <path className="tp-draw" style={draw(9)} d="M900 600 C880 560 884 516 912 500 C940 516 944 560 924 600 Z" />
          <path className="tp-draw" style={draw(10)} d="M916 504 L980 430" />
          <path className="tp-draw" style={draw(11)} d="M912 540 L972 466" />
          {/* Peacock */}
          <path className="tp-draw" style={draw(10)} d="M180 560 C160 530 166 492 190 484 C200 476 216 480 218 494 C230 484 246 490 246 506 C246 530 222 556 200 562 Z" />
          <path className="tp-draw" style={draw(11)} d="M190 562 L184 600 M200 562 L200 600 M212 560 L220 596" />
          {/* Lotus */}
          <path className="tp-draw" style={draw(12)} d="M540 700 C520 680 520 656 540 640 C560 656 560 680 540 700 Z" />
          <path className="tp-draw" style={draw(13)} d="M540 700 C512 692 500 672 508 652 C528 660 540 678 540 700 Z" />
          <path className="tp-draw" style={draw(13)} d="M540 700 C568 692 580 672 572 652 C552 660 540 678 540 700 Z" />
          {/* Kolam diamond */}
          <path className="tp-draw" style={draw(14)} d="M680 700 L720 670 L760 700 L720 730 Z" />
          <path className="tp-draw" style={draw(15)} d="M700 700 L720 684 L740 700 L720 716 Z" />
          {/* Gold wave */}
          <path className="tp-draw tp-wave" style={draw(6)} d="M-40 620 C140 540 260 700 440 620 C620 540 740 700 920 620 C1100 540 1180 660 1260 600" stroke="#f0d27a" strokeWidth="3" />
          {/* Corner flourishes */}
          <path className="tp-draw" style={draw(12)} d="M60 60 C110 30 170 40 200 80 C150 90 100 90 60 60 Z" />
          <path className="tp-draw" style={draw(13)} d="M1140 60 C1090 30 1030 40 1000 80 C1050 90 1100 90 1140 60 Z" />
          <path className="tp-draw" style={draw(14)} d="M60 740 C110 770 170 760 200 720 C150 710 100 710 60 740 Z" />
          <path className="tp-draw" style={draw(15)} d="M1140 740 C1090 770 1030 760 1000 720 C1050 710 1100 710 1140 740 Z" />
        </g>
      </svg>
      <div className="thanjavur-paint-label">தஞ்சை ஓவியம்</div>
    </div>
  );
}
