import { LogoImage } from '@/components/LogoImage';
import { tileLogos } from '@/lib/portfolio-data';
import { getImageProps } from 'next/image';

type CompanyLogoProps = {
  /** Remote or local logo. When missing or broken, a monogram tile is shown instead. */
  src?: string;
  /** Organisation name, used for the monogram fallback. */
  name: string;
  size?: 'sm' | 'md';
};

const styles = {
  sm: { frame: 'h-8 w-8 rounded-lg text-caption', image: 'p-1', px: 32 },
  md: { frame: 'h-11 w-11 rounded-xl text-body', image: 'p-1.5', px: 44 },
} as const;

/** Up to two initials ("ONS Tech" → "OT"), so a missing logo still reads as a mark. */
function monogram(name: string) {
  return name
    .split(/\s+/)
    .filter((word) => /^[a-z0-9]/i.test(word))
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('');
}

/**
 * Decorative company/school mark. The name is always rendered as visible text next to
 * it, so the logo is hidden from assistive tech. Rendered on the server: the optimised
 * `<img>` props come from `getImageProps`, and only the small `LogoImage` leaf ships as
 * client code, to fall back to the monogram if the image fails to load.
 */
export function CompanyLogo({ src, name, size = 'md' }: CompanyLogoProps) {
  const variant = styles[size];
  const image = src
    ? getImageProps({
        src,
        alt: '',
        // A fixed-size tile, so a 1x/2x srcset: the same files `fill` + `sizes` would pick,
        // in a far shorter attribute.
        width: variant.px,
        height: variant.px,
        className: `absolute inset-0 h-full w-full object-contain ${tileLogos.includes(src) ? '' : variant.image}`,
      }).props
    : null;

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden border border-[var(--border)] bg-[var(--card)] font-semibold tracking-tight text-[var(--muted-fg)] ${variant.frame}`}
      aria-hidden
    >
      {image ? <LogoImage {...image} /> : null}
      {/* Shown only without an image: none given, or `LogoImage` dropped a broken one. */}
      <span className="[img+&]:hidden">{monogram(name)}</span>
    </div>
  );
}
