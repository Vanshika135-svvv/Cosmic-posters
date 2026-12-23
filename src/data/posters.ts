import type { PosterItem } from "../types/poster";

export const TOTAL_POSTERS = 33;

const ACCENT_PALETTE = [
  "#22d3ee",
  "#38bdf8",
  "#818cf8",
  "#a855f7",
  "#c084fc",
];

function padNumber(num: number): string {
  return String(num).padStart(2, "0");
}

export const POSTERS: PosterItem[] = Array.from(
  { length: TOTAL_POSTERS },
  (_, index) => {
    const id = index + 1;
    const code = padNumber(id);

    return {
      id,
      index,
      slug: `poster-${code}`,
      title: `Poster ${code}`,
      year: 2026,
      medium: "Digital Print / Editorial",
      dimensions: "A2 · 420 × 594 mm",
      tags: ["eclipse-archive", "poster"],
      summary: `Add notes, concept, and typography details for Poster ${code}.`,
      thumbUrl: `/posters/poster-${code}.webp`,
      fullUrl: `/posters/full/poster-${code}.webp`,
      accentColor: ACCENT_PALETTE[index % ACCENT_PALETTE.length],
    };
  },
);