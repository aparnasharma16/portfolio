type PageQuoteProps = {
  quote: { readonly text: string; readonly attribution: string };
};

/** Small closing line after a page's content: the quote, then its source. */
export function PageQuote({ quote }: PageQuoteProps) {
  return (
    // Upright: the font ships no italic, and a slanted fake reads as a rendering glitch.
    <figure className="mt-20 max-w-md border-l border-[var(--border-strong)] pl-4 print:hidden">
      <blockquote className="text-small text-pretty text-[var(--muted-fg)]">
        &ldquo;{quote.text}&rdquo;
      </blockquote>
      <figcaption className="mt-1 text-caption text-[var(--muted-fg)]">
        {quote.attribution}
      </figcaption>
    </figure>
  );
}
