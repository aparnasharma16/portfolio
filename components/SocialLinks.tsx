import { IconTooltip } from '@/components/IconTooltip';
import { GithubIcon, InstagramIcon, LinkedInIcon, XBrandIcon } from '@/components/icons';
import { profile } from '@/lib/portfolio-data';

/** "@name" from a profile URL's last path segment, shown as the tooltip's hint. */
function handle(url: string) {
  return `@${new URL(url).pathname.split('/').filter(Boolean).pop()}`;
}

export const socialLinks = [
  // LinkedIn URLs end in a generated slug, not a handle people know, so no hint.
  { key: 'linkedin', href: profile.links.linkedin, label: 'LinkedIn', Icon: LinkedInIcon },
  {
    key: 'github',
    href: profile.links.github,
    label: 'GitHub',
    hint: handle(profile.links.github),
    Icon: GithubIcon,
  },
  {
    key: 'twitter',
    href: profile.links.twitter,
    label: 'X / Twitter',
    hint: handle(profile.links.twitter),
    Icon: XBrandIcon,
  },
  {
    key: 'instagram',
    href: profile.links.instagram,
    label: 'Instagram',
    hint: handle(profile.links.instagram),
    Icon: InstagramIcon,
  },
] as const;

type SocialLinksProps = {
  className?: string;
  /** The row ends at the page's right edge from `sm` up, so its last labels open leftwards. */
  atPageEnd?: boolean;
};

/** Icon-only profile links with hover labels (hero and footer). Email has its own pill and link. */
export function SocialLinks({ className, atPageEnd = false }: SocialLinksProps) {
  return (
    <ul
      className={`flex flex-wrap items-center gap-1 print:hidden pointer-coarse:gap-4 ${className ?? ''}`}
      aria-label="Social links"
    >
      {socialLinks.map((link, index) => {
        const { key, href, label, Icon } = link;
        const hint = 'hint' in link ? link.hint : undefined;
        const external = href.startsWith('http');
        return (
          <li key={key}>
            <a
              href={href}
              aria-label={label}
              className={`group touch-target inline-flex rounded-md p-1.5 text-[var(--muted-fg)] transition-all hover:bg-[var(--secondary)] hover:text-[var(--foreground)]`}
              {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            >
              <Icon className="h-4 w-4" />
              {/* The first icon sits at the page's left edge; a centred label would clip.
                  The same goes for the last two where the row ends at the right edge. */}
              <IconTooltip
                label={label}
                hint={hint}
                align={index === 0 ? 'start' : atPageEnd && index >= 2 ? 'endFromSm' : 'center'}
              />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
