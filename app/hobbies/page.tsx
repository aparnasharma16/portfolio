import { BookList } from '@/components/BookList';
import { ContactCard } from '@/components/ContactCard';
import { Hobbies } from '@/components/Hobbies';
import { PageHeader } from '@/components/PageHeader';
import { PageQuote } from '@/components/PageQuote';
import { closingQuote, hobbies, pageIntros, readingList } from '@/lib/portfolio-data';
import { pageMetadata, titleFor } from '@/lib/metadata';
import type { Metadata } from 'next';

const description = 'The things I enjoy outside of engineering.';

export const metadata: Metadata = pageMetadata({
  title: titleFor('Hobbies'),
  description,
  path: '/hobbies',
});

export default function HobbiesPage() {
  return (
    <main className="mx-auto max-w-page px-5 pt-8 pb-16 md:pt-12">
      <PageHeader title="Hobbies" description={pageIntros.hobbies} />

      <div className="mt-12 space-y-14">
        <Hobbies items={hobbies} />
        <BookList books={readingList} />
      </div>

      <PageQuote quote={closingQuote} />

      <div className="mt-20">
        <ContactCard />
      </div>
    </main>
  );
}
