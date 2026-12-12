import { ButtonLink } from '@/components/ButtonLink';
import { DownloadIcon, FileIcon } from '@/components/icons';
import { PageHeader } from '@/components/PageHeader';
import { IntentLink } from '@/components/IntentLink';
import { profile } from '@/lib/portfolio-data';
import { pageMetadata, titleFor } from '@/lib/metadata';
import type { Metadata } from 'next';

const description = `View or download ${profile.name}'s resume.`;

export const metadata: Metadata = pageMetadata({ title: titleFor('Resume'), description });

const pdf = profile.resumePdfPath;
const fileName = pdf.split('/').pop() ?? 'resume.pdf';

const inlineLink =
  'text-[var(--foreground)] underline decoration-[var(--border-strong)] underline-offset-4 transition-colors hover:decoration-[var(--accent-ink)]';

export default function ResumePage() {
  return (
    <main className="mx-auto max-w-page px-5 pt-8 pb-16 md:pt-12">
      <PageHeader
        title="Resume"
        description={
          <>
            Updated {profile.resumeLastUpdated}. The full story is on{' '}
            <IntentLink href="/work" className={inlineLink}>
              Work
            </IntentLink>{' '}
            and{' '}
            <IntentLink href="/impact" className={inlineLink}>
              Impact
            </IntentLink>
            .
          </>
        }
      >
        <ButtonLink href={pdf} download>
          <DownloadIcon className="h-4 w-4" />
          Download PDF
        </ButtonLink>
      </PageHeader>

      {/* The preview below can't print, so a printout says where the resume itself is. */}
      <p className="mt-8 hidden text-body print:block">
        The full resume is a PDF: {new URL(pdf, profile.siteUrl).toString()}
      </p>

      <div className="mt-10 print:hidden">
        {/* Inline PDF preview is unreliable on phones and tablets (iOS shows one page and
            won't scroll it), so touch screens get just the Download button above. */}
        <figure className="hidden overflow-hidden rounded-xl border border-[var(--border)] sm:pointer-fine:block">
          <figcaption className="flex items-center gap-2 border-b border-[var(--border)] bg-[var(--secondary)] px-4 py-2.5 text-small text-[var(--muted-fg)]">
            <FileIcon className="h-3.5 w-3.5" />
            {fileName}
          </figcaption>
          {/* The placeholder sits behind the frame; the PDF viewer covers it once it paints.
              Sized like a page (plus the viewer's toolbar), so the whole resume shows at once. */}
          <div className="relative aspect-[1/1.4] bg-[var(--secondary)]">
            <div
              className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-6 text-center"
              aria-hidden
            >
              <FileIcon className="h-6 w-6 text-[var(--subtle)]" />
              <p className="text-small font-medium text-[var(--foreground)]">Loading preview…</p>
              <p className="max-w-xs text-small text-[var(--muted-fg)]">
                If it doesn’t appear, use Download PDF above.
              </p>
            </div>
            <iframe
              title={`${profile.name} resume`}
              // Fit the page to the frame's width and hide the thumbnail sidebar (Chrome, Edge,
              // Firefox); other viewers ignore the fragment.
              src={`${pdf}#view=FitH&navpanes=0&pagemode=none`}
              className="relative block h-full w-full"
            />
          </div>
        </figure>
      </div>
    </main>
  );
}
