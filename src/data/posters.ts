import type { PosterItem } from "../types/poster";
import manifest from "./posters.manifest.json";

interface PosterMeta {
  title: string;
  summary: string;
  tags?: string[];
  year?: number;
  medium?: string;
  dimensions?: string;
  accentColor?: string;
}

interface ManifestEntry {
  id: number;
  index: number;
  slug: string;
  thumbUrl: string;
  fullUrl: string;
}

const ACCENT_PALETTE = ["#e4e4e7", "#d4d4d8", "#a1a1aa", "#f4f4f5", "#cbd5e1"];

const POSTER_META: Record<number, PosterMeta> = {
  1: {
    title: "Ar-Rahman — The Most Compassionate",
    summary: "Rippling water and lotus study exploring boundless mercy and typographic balance.",
    tags: ["asma-ul-husna", "ar-rahman", "mercy", "editorial"],
  },
  2: {
    title: "Ar-Rahim — The Most Merciful",
    summary: "Desert well composition pairing warm ochre gradients with calm display lettering.",
    tags: ["asma-ul-husna", "ar-rahim", "grace", "editorial"],
  },
  3: {
    title: "Al-Malik — The Sovereign",
    summary: "Planetary rings and deep indigo orbit framing royal hierarchy.",
    tags: ["asma-ul-husna", "al-malik", "cosmos", "sovereignty"],
  },
  4: {
    title: "Al-Quddus — The Most Holy",
    summary: "Luminous lotus reflection and airy blue calligraphy focused on negative space.",
    tags: ["asma-ul-husna", "al-quddus", "purity", "minimal"],
  },
  5: {
    title: "As-Salam — The Source of Peace",
    summary: "Architectural archways and doves rendered in soft daylight tones.",
    tags: ["asma-ul-husna", "as-salam", "peace", "editorial"],
  },
  6: {
    title: "Al-Mu'min — The Granter of Security",
    summary: "Protective shelter motif and muted palette balancing trust and quiet structure.",
    tags: ["asma-ul-husna", "al-mumin", "security", "trust"],
  },
  7: {
    title: "Al-Muhaymin — The Guardian",
    summary: "Coastal pearl and tide study emphasizing watchful clarity and contrast.",
    tags: ["asma-ul-husna", "al-muhaymin", "guardian", "watchfulness"],
  },
  8: {
    title: "Al-Aziz — The Almighty",
    summary: "Sculpted vertical ribbons and high-contrast lettering expressing unshakeable poise.",
    tags: ["asma-ul-husna", "al-aziz", "might", "typography"],
  },
  9: {
    title: "Al-Jabbar — The Compeller",
    summary: "Botanical tension and layered blooms contrasting restoration with authority.",
    tags: ["asma-ul-husna", "al-jabbar", "restoration", "editorial"],
  },
  10: {
    title: "Al-Mutakabbir — The Supreme",
    summary: "Mountain ridges and gilded script framing monumental scale.",
    tags: ["asma-ul-husna", "al-mutakabbir", "majesty", "landscape"],
  },
  11: {
    title: "Al-Khaliq — The Creator",
    summary: "Generative forms and interlocking grids celebrating origination.",
    tags: ["asma-ul-husna", "al-khaliq", "creation", "grid"],
  },
  12: {
    title: "Al-Bari' — The Maker of Order",
    summary: "Atmospheric cloud layers and balanced spacing symbolizing harmonious form.",
    tags: ["asma-ul-husna", "al-bari", "harmony", "sky"],
  },
  13: {
    title: "Al-Musawwir — The Shaper",
    summary: "Nautilus proportions and curved contours studying natural geometry.",
    tags: ["asma-ul-husna", "al-musawwir", "geometry", "form"],
  },
  14: {
    title: "Al-Ghaffar — The Repeatedly Forgiving",
    summary: "Soft overlapping washes evoking renewal and quiet acceptance.",
    tags: ["asma-ul-husna", "al-ghaffar", "forgiveness", "texture"],
  },
  15: {
    title: "Al-Qahhar — The Subduer",
    summary: "Dense obsidian framing and decisive axis lines conveying command.",
    tags: ["asma-ul-husna", "al-qahhar", "command", "contrast"],
  },
  16: {
    title: "Al-Wahhab — The Bestower",
    summary: "Radiant light rays and open composition reflecting unmeasured generosity.",
    tags: ["asma-ul-husna", "al-wahhab", "generosity", "light"],
  },
  17: {
    title: "Ar-Razzaq — The Provider",
    summary: "Warm harvest tones and rhythmic cadence centered on sustenance.",
    tags: ["asma-ul-husna", "ar-razzaq", "sustenance", "editorial"],
  },
  18: {
    title: "Al-Fattah — The Opener",
    summary: "Threshold geometry and parting horizons representing clarity and breakthrough.",
    tags: ["asma-ul-husna", "al-fattah", "opening", "horizon"],
  },
  19: {
    title: "Al-Alim — The All-Knowing",
    summary: "Concentric star charts and fine typographic hierarchy mapping depth.",
    tags: ["asma-ul-husna", "al-alim", "knowledge", "celestial"],
  },
  20: {
    title: "Al-Qabid — The Restrainer",
    summary: "Inward-pulling margins and disciplined framing exploring containment.",
    tags: ["asma-ul-husna", "al-qabid", "restraint", "minimal"],
  },
  21: {
    title: "Al-Basit — The Expander",
    summary: "Wide lateral breathing room and luminous gradients evoking openness.",
    tags: ["asma-ul-husna", "al-basit", "expansion", "space"],
  },
  22: {
    title: "Al-Khafid — The Abaser",
    summary: "Descending tonal steps grounding elevated highlights into stillness.",
    tags: ["asma-ul-husna", "al-khafid", "humility", "gradation"],
  },
  23: {
    title: "Ar-Rafi' — The Exalter",
    summary: "Ascending vertical lines and lifted focal points suggesting elevation.",
    tags: ["asma-ul-husna", "ar-rafi", "elevation", "vertical"],
  },
  24: {
    title: "Al-Mu'izz — The Honourer",
    summary: "Framed emblem accents and crisp serif rhythm honoring distinction.",
    tags: ["asma-ul-husna", "al-muizz", "honor", "print"],
  },
  25: {
    title: "Al-Mudhill — The Humbler",
    summary: "Subdued shadow planes testing restraint against overstatement.",
    tags: ["asma-ul-husna", "al-mudhill", "restraint", "shadow"],
  },
  26: {
    title: "As-Sami' — The All-Hearing",
    summary: "Acoustic wave rings radiating cleanly from a single typographic anchor.",
    tags: ["asma-ul-husna", "as-sami", "resonance", "sound"],
  },
  27: {
    title: "Al-Basir — The All-Seeing",
    summary: "Aperture framing and sharp focal contrast celebrating perceptual clarity.",
    tags: ["asma-ul-husna", "al-basir", "perception", "clarity"],
  },
  28: {
    title: "Al-Hakam — The Arbiter",
    summary: "Strict Swiss-inspired baseline grid articulating measured judgment.",
    tags: ["asma-ul-husna", "al-hakam", "judgment", "grid"],
  },
  29: {
    title: "Al-Adl — The Utterly Just",
    summary: "Split crimson-and-parchment balance scale examining symmetry and moral weight.",
    tags: ["asma-ul-husna", "al-adl", "justice", "symmetry"],
  },
  30: {
    title: "Al-Latif — The Subtle One",
    summary: "Translucent cerulean gradients and delicate linework honoring nuance.",
    tags: ["asma-ul-husna", "al-latif", "subtlety", "gradient"],
  },
  31: {
    title: "Al-Khabir — The All-Aware",
    summary: "Layered micro-details and deep cyan depth conveying quiet omniscience.",
    tags: ["asma-ul-husna", "al-khabir", "awareness", "detail"],
  },
  32: {
    title: "Al-Halim — The Forbearing",
    summary: "Hourglass stillness and calm amber lighting studying patience and time.",
    tags: ["asma-ul-husna", "al-halim", "forbearance", "time"],
  },
  33: {
    title: "Al-Azim — The Magnificent",
    summary: "Spiral nebula sweep and bold display contrast closing the archive cycle.",
    tags: ["asma-ul-husna", "al-azim", "magnificence", "cosmos"],
  },
};

const manifestMap = new Map<number, ManifestEntry>(
  (manifest as ManifestEntry[]).map((entry) => [entry.id, entry]),
);

export const POSTERS: PosterItem[] = Array.from({ length: 33 }, (_, index) => {
  const id = index + 1;
  const padded = String(id).padStart(2, "0");
  const slug = `poster-${padded}`;
  const entry = manifestMap.get(id);
  const meta = POSTER_META[id];

  return {
    id,
    index,
    slug: entry?.slug ?? slug,
    title: meta?.title ?? `Poster ${padded}`,
    year: meta?.year ?? 2026,
    medium: meta?.medium ?? "Digital Print / Editorial",
    dimensions: meta?.dimensions ?? "A2 · 420 × 594 mm",
    summary: meta?.summary ?? `Add notes, concept, and typography details for Poster ${padded}.`,
    tags: meta?.tags ?? ["eclipse-archive", "poster"],
    accentColor: meta?.accentColor ?? ACCENT_PALETTE[index % ACCENT_PALETTE.length],
    thumbUrl: entry?.thumbUrl ?? `/posters/${slug}.webp`,
    fullUrl: entry?.fullUrl ?? `/posters/full/${slug}.webp`,
  };
});