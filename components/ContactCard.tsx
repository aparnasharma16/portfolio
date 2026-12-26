import { ButtonLink } from '@/components/ButtonLink';
import { ClosingCard } from '@/components/ClosingCard';
import { EmailPill } from '@/components/EmailPill';
import { LinkedInIcon } from '@/components/icons';
import { profile } from '@/lib/portfolio-data';

/** How to reach her, at the end of the Home, Impact, and Hobbies pages. */
export function ContactCard() {
  return (
    <ClosingCard id="contact" title={profile.contactHeadline} note={profile.contactNote}>
      <EmailPill className="w-full sm:w-auto" />
      <ButtonLink
        href={profile.links.linkedin}
        variant="outline"
        external
        className="w-full sm:w-auto"
      >
        <LinkedInIcon className="h-4 w-4" />
        LinkedIn
      </ButtonLink>
    </ClosingCard>
  );
}
