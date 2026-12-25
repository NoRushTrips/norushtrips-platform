// One tree through the year (owner decision, 17 December 2026): in blossom, in leaf, in autumn
// colour and bare in snow. Decorative; its colours are used only in these drawings.
import type { ReactNode } from "react";

type Season = "spring" | "summer" | "autumn" | "winter";

/** The drawing for a season's name in the admin; undefined for another name, e.g. "Monsoon". */
export function seasonOf(name: string): Season | undefined {
  const n = name.toLowerCase();
  if (n.includes("spring")) return "spring";
  if (n.includes("summer")) return "summer";
  if (n.includes("autumn") || /\bfall\b/.test(n)) return "autumn";
  if (n.includes("winter")) return "winter";
  return undefined;
}

/** The crown: x, y and radius of each round of leaves. */
const CROWN = [
  [44, 60, 17],
  [58, 44, 18],
  [78, 40, 19],
  [95, 54, 16],
  [70, 58, 19],
  [52, 66, 12],
  [88, 64, 12],
] as const;

const PINKS = ["#ee9ca7", "#ffffff", "#f2b3bb"];
/** Blossoms: x, y and an index into PINKS. */
// prettier-ignore
const BLOSSOMS = [[44, 62, 1], [42, 60, 0], [31, 69, 0], [46, 69, 1], [47, 46, 1], [62, 60, 2], [63, 30, 0], [61, 48, 2], [73, 40, 1], [67, 50, 2], [74, 43, 0], [76, 40, 2], [78, 40, 1], [63, 33, 2], [81, 48, 1], [93, 55, 1], [94, 67, 0], [105, 57, 1], [85, 53, 2], [86, 67, 0], [86, 65, 2], [66, 54, 1], [60, 62, 2], [54, 52, 0], [77, 47, 1], [53, 59, 0], [60, 74, 1], [52, 66, 2], [62, 72, 1], [51, 55, 0], [86, 67, 0], [89, 59, 2], [88, 63, 2], [90, 69, 0], [88, 71, 0]];
/** Fallen leaves: x, y, turn and colour. */
const LEAVES = [
  [30, 92, 20, "#d9772f"],
  [108, 86, -30, "#ffc533"],
  [98, 106, 10, "#d9772f"],
  [44, 108, -15, "#eba23b"],
  [84, 96, 40, "#e38b33"],
] as const;
// prettier-ignore
const SNOW = [[24, 30], [38, 20], [60, 16], [98, 22], [114, 40], [24, 78], [112, 78], [100, 94], [38, 92], [84, 20]];

const GREENS = ["#4f8463", "#5f9570", "#6ba27b", "#4f8463", "#5f9570", "#47785a", "#47785a"];
const AMBERS = ["#d9772f", "#eba23b", "#ffc533", "#d9772f", "#e38b33", "#c4602a", "#eba23b"];

const crown = (colours: string[], grow = 0, opacity = 1) =>
  CROWN.map(([x, y, r], i) => (
    <circle
      key={i}
      cx={x}
      cy={y}
      r={r + grow}
      fill={colours[i % colours.length]}
      opacity={opacity}
    />
  ));

const trunk = (
  <g fill="none" stroke="var(--color-pine)" strokeLinecap="round">
    <path strokeWidth="5" d="M70 112C71 96 68 86 70 72" />
    <path
      strokeWidth="3.2"
      d="M70 84C62 74 54 70 46 60M70 76C78 66 88 62 94 52M70 74C69 60 72 50 69 36"
    />
    <path
      strokeWidth="2"
      d="M55 68C50 66 42 66 36 66M50 63C49 56 46 50 46 44M86 59C92 60 98 60 104 58M90 56C88 48 90 44 88 38M70 54C64 48 60 44 58 36M70 50C76 44 78 40 80 32"
    />
  </g>
);

const DRAWINGS: Record<Season, ReactNode> = {
  spring: (
    <>
      {crown(["#f7cfd3"], 0, 0.75)}
      {trunk}
      {BLOSSOMS.map(([x, y, c], i) => (
        <circle key={i} cx={x} cy={y} r="2.3" fill={PINKS[c!]} />
      ))}
      <g fill="#ee9ca7">
        <circle cx="30" cy="98" r="1.8" />
        <circle cx="104" cy="90" r="1.8" />
        <circle cx="96" cy="108" r="1.8" />
      </g>
    </>
  ),
  summer: (
    <>
      <circle cx="112" cy="24" r="10" fill="var(--color-yellow)" />
      {trunk}
      {crown(GREENS, 2)}
    </>
  ),
  autumn: (
    <>
      {trunk}
      {crown(AMBERS, 0, 0.93)}
      {LEAVES.map(([x, y, turn, fill]) => (
        <ellipse
          key={x}
          cx={x}
          cy={y}
          rx="4"
          ry="2.2"
          fill={fill}
          transform={`rotate(${turn} ${x} ${y})`}
        />
      ))}
    </>
  ),
  winter: (
    <>
      {trunk}
      <path
        d="M46 57C51 61 55 65 60 70M94 49C90 56 84 60 78 64M36 63.5H47M96 57H104M66 37C66 44 67 50 67 55"
        fill="none"
        stroke="#ffffff"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <ellipse cx="70" cy="111" rx="20" ry="4" fill="#ffffff" />
      {SNOW.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="2" fill="#b3c6cb" />
      ))}
    </>
  ),
};

export function SeasonTree({ season, className }: { season: Season; className?: string }) {
  return (
    <svg viewBox="16 10 108 110" aria-hidden="true" className={className}>
      <ellipse cx="70" cy="113" rx="46" ry="5" fill="var(--color-pine)" opacity="0.08" />
      {DRAWINGS[season]}
    </svg>
  );
}
