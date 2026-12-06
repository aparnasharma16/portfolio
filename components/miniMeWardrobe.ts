/**
 * Mini-me's wardrobe, drawn from real photos of Aparna. She starts in one at random and
 * changes on every new page, whenever she twirls, and on request (`changeOutfit` in
 * lib/mini-me.ts: the ⌘K palette and the terminal's `outfit` command).
 *
 * Shapes are in her local units: feet at 0, up is negative, about 48 tall. Fills are CSS
 * variables (`--mini-*` in globals.css) or the patterns defined in MiniMe (`url(#mm-…)`).
 */
export type Outfit = {
  /** Short name, for the ⌘K palette and the terminal's `outfit` command. */
  name: string;
  /** What she says when she changes into it. */
  line: string;
  glasses: 'sun' | 'clear';
  top: 'tee' | 'bodice' | 'tank';
  topFill: string;
  /** `tee` has its own sleeves; the rest draw sleeves over the arm. */
  sleeves: 'none' | 'short' | 'elbow' | 'long';
  sleeveFill?: string;
  /** `hem`: how high the hem sits above her feet (negative); `flare`: half-width at the hem. */
  skirt: {
    fill: string;
    hem: number;
    flare: number;
    band?: { fill: string; height: number; edge?: string };
  };
  details: readonly ('flower' | 'tassel' | 'buttons' | 'placket')[];
  belt?: { fill: string; buckle?: string };
  shoes: string;
};

export const wardrobe: readonly Outfit[] = [
  {
    name: 'Tee and denim',
    line: 'Tee and denim.',
    glasses: 'sun',
    top: 'tee',
    topFill: 'var(--mini-tee)',
    sleeves: 'none',
    skirt: { fill: 'var(--mini-denim)', hem: -9.6, flare: 7.2 },
    details: ['flower'],
    shoes: 'var(--mini-line)',
  },
  {
    name: 'Red ribbed dress',
    line: 'The red dress.',
    glasses: 'clear',
    top: 'bodice',
    topFill: 'url(#mm-ribs)',
    sleeves: 'long',
    sleeveFill: 'url(#mm-ribs)',
    skirt: { fill: 'url(#mm-ribs)', hem: -2.2, flare: 8.6 },
    details: [],
    shoes: 'var(--mini-shades)',
  },
  {
    name: 'Printed maxi',
    line: 'Printed maxi, my favourite.',
    glasses: 'clear',
    top: 'tank',
    topFill: 'url(#mm-print)',
    sleeves: 'none',
    skirt: {
      fill: 'url(#mm-print)',
      hem: -1.8,
      flare: 9.2,
      band: { fill: 'var(--mini-print-green)', height: 2.8, edge: 'var(--mini-print-orange)' },
    },
    details: [],
    shoes: 'var(--mini-slide)',
  },
  {
    name: 'Pink florals',
    line: 'Pink florals.',
    glasses: 'clear',
    top: 'bodice',
    topFill: 'url(#mm-floral)',
    sleeves: 'elbow',
    sleeveFill: 'url(#mm-floral)',
    skirt: { fill: 'url(#mm-floral)', hem: -6.4, flare: 8 },
    details: ['buttons'],
    belt: { fill: 'var(--mini-pink-deep)' },
    shoes: 'var(--mini-line)',
  },
  {
    name: 'Black paisley',
    line: 'The black paisley one.',
    glasses: 'clear',
    top: 'bodice',
    topFill: 'url(#mm-paisley)',
    sleeves: 'elbow',
    sleeveFill: 'url(#mm-paisley)',
    skirt: {
      fill: 'url(#mm-paisley)',
      hem: -6.8,
      flare: 8.2,
      band: { fill: 'var(--mini-paisley-blue)', height: 2.2 },
    },
    details: ['tassel'],
    shoes: 'var(--mini-line)',
  },
  {
    name: 'Yellow and denim',
    line: 'Yellow and denim.',
    glasses: 'clear',
    top: 'tank',
    topFill: 'var(--mini-yellow)',
    sleeves: 'none',
    skirt: { fill: 'var(--mini-denim-light)', hem: -9.8, flare: 7.4 },
    details: [],
    shoes: 'var(--mini-sneaker)',
  },
  {
    name: 'Navy dress',
    line: 'Navy, and comfy shoes.',
    glasses: 'clear',
    top: 'bodice',
    topFill: 'var(--mini-navy)',
    sleeves: 'short',
    sleeveFill: 'var(--mini-navy)',
    skirt: { fill: 'var(--mini-navy)', hem: -8.4, flare: 8 },
    details: [],
    shoes: 'var(--mini-sneaker)',
  },
  {
    name: 'White dress',
    line: 'White dress, sunglasses on.',
    glasses: 'sun',
    top: 'bodice',
    topFill: 'var(--mini-print)',
    sleeves: 'long',
    sleeveFill: 'var(--mini-print)',
    skirt: { fill: 'var(--mini-print)', hem: -3.6, flare: 8.4 },
    details: ['placket'],
    belt: { fill: 'var(--mini-belt)', buckle: 'var(--mini-buckle)' },
    shoes: 'var(--mini-shades)',
  },
];
