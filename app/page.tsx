import { ButtonLink } from '@/components/ButtonLink';
import { CaseStudiesPreview } from '@/components/CaseStudiesList';
import { CopyEmailButton, EmailPill } from '@/components/EmailPill';
import { HomeExperiencePreview } from '@/components/HomeExperiencePreview';
import { IntentLink } from '@/components/IntentLink';
import { FileIcon, LinkedInIcon, MailIcon } from '@/components/icons';
import { SocialLinks } from '@/components/SocialLinks';
import { MotionReveal } from '@/components/SubtleMotion';
import { StackPreview } from '@/components/Stack';
import { TestimonialsPreview } from '@/components/Testimonials';
import {
  caseStudies,
  currentRole,
  education,
  experience,
  groupExperience,
  profile,
  readingList,
  stack,
  publishedTestimonials,
} from '@/lib/portfolio-data';
import { pageMetadata } from '@/lib/metadata';
import type { Metadata } from 'next';
import { getImageProps } from 'next/image';

const pageTitle = `${profile.name} — ${profile.title}`;

export const metadata: Metadata = pageMetadata({
  title: pageTitle,
  description: profile.valueProposition,
});

export default function HomePage() {
  return (
    <main className="mx-auto max-w-page px-5 pt-10 pb-16 md:pt-16">
      {/* The page's one orchestrated moment: the hero settles in on load. */}
      <MotionReveal>
        <Hero />
      </MotionReveal>

      <div className="mt-20 space-y-20">
        <HomeExperiencePreview
          groups={groupExperience(experience).slice(0, 3)}
          education={education}
        />
        <CaseStudiesPreview studies={caseStudies.slice(0, 3)} total={caseStudies.length} />
        <StackPreview groups={stack} href="/impact#stack" />
        <TestimonialsPreview items={publishedTestimonials} href="/impact#testimonials" />
        <ContactCard />
      </div>
    </main>
  );
}

const { props: avatar } = getImageProps({
  src: profile.avatarPath,
  // Decorative: the name is the heading right beside it.
  alt: '',
  // Fixed 64px circle: a 1x/2x srcset picks the same files as `fill` + `sizes="64px"`.
  width: 64,
  height: 64,
  className: 'absolute inset-0 h-full w-full object-cover object-top',
  // Above the fold, so never lazy; but it's a small avatar, not the LCP element
  // (the headline is), so it doesn't take a high-priority preload.
  loading: 'eager',
});

const readingNow = readingList.find((book) => book.status === 'reading');

function Hero() {
  return (
    <header>
      <div className="flex items-center gap-4">
        <div className="relative shrink-0">
          <div className="relative h-16 w-16 overflow-hidden rounded-full border border-[var(--border)]">
            {/* A plain <img> from `getImageProps`: same optimised output as <Image>, but
                rendered on the server with no client component. The <picture> keeps React
                from adding a preload for it, which every prefetch of this page would fetch. */}
            <picture>
              <img {...avatar} alt="" />
            </picture>
          </div>
        </div>
        <div className="min-w-0">
          <h1 className="text-subheading text-[var(--foreground)]">{profile.name}</h1>
          <p className="text-small text-[var(--muted-fg)]">
            {profile.title}
            {currentRole ? ` at ${currentRole.company}` : null}
          </p>
          <p className="text-caption text-[var(--muted-fg)]">{profile.location}</p>
        </div>
      </div>

      {/* `data-perch`: the mini avatar (MiniMe) can stand on it. The gap above leaves room
          for her head, so she never stands in front of the role line. */}
      <p
        data-perch
        className="mt-12 max-w-[18ch] text-display text-balance text-[var(--foreground)] sm:max-w-none md:text-display-lg"
      >
        {profile.headline}
      </p>
      <p className="mt-5 max-w-xl text-lead text-pretty text-[var(--muted-fg)]">
        {profile.subhead}
      </p>

      {/* One action row: contact first, resume second, then profiles. On phones the two
          buttons share a row at equal width (stacked below 360px, where both labels won't
          fit side by side) and the icons sit underneath. */}
      <div className="mt-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">
        <div className="grid gap-3 min-[360px]:grid-cols-2 sm:flex">
          <ButtonLink href={profile.links.email}>
            <MailIcon className="h-4 w-4" />
            Get in touch
          </ButtonLink>
          <ButtonLink href="/resume" variant="outline">
            <FileIcon className="h-4 w-4" />
            View resume
          </ButtonLink>
        </div>
        <div className="-ml-1.5 flex items-center gap-1 sm:ml-0 pointer-coarse:gap-4">
          <SocialLinks />
          <span className="mx-1 h-4 w-px bg-[var(--border-strong)] print:hidden" aria-hidden />
          <CopyEmailButton />
        </div>
      </div>

      {/* The human line: who she is outside work, from the same data as the Hobbies page. */}
      {readingNow ? (
        <p className="mt-8 text-small text-pretty text-[var(--muted-fg)]">
          {profile.awayFromWork}{' '}
          <IntentLink
            href="/hobbies"
            className="font-medium text-[var(--foreground)] underline decoration-[var(--border-strong)] underline-offset-4 transition-colors hover:decoration-[var(--accent-ink)]"
          >
            {readingNow.title}
          </IntentLink>
          .
        </p>
      ) : null}
    </header>
  );
}

function ContactCard() {
  return (
    <section
      aria-labelledby="home-contact"
      className="rounded-xl bg-[var(--secondary)] px-5 py-6 sm:px-6 print:hidden"
    >
      <h2 id="home-contact" className="text-heading text-[var(--foreground)]">
        {profile.contactHeadline}
      </h2>
      <p className="mt-2 max-w-lg text-body text-[var(--muted-fg)]">{profile.contactNote}</p>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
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
      </div>
    </section>
  );
}
