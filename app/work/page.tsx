import { PageHeader, StatRow } from '@/components/PageHeader';
import { WorkExperienceList } from '@/components/WorkExperienceList';
import { experience, groupExperience, pageIntros, profile } from '@/lib/portfolio-data';
import { pageMetadata, titleFor } from '@/lib/metadata';
import type { Metadata } from 'next';

const description = 'Roles, companies, and what I worked on at each.';

export const metadata: Metadata = pageMetadata({ title: titleFor('Work'), description });

const companies = groupExperience(experience);

export default function WorkPage() {
  return (
    <main className="mx-auto max-w-page px-5 pt-8 pb-16 md:pt-12">
      <PageHeader title="Work" description={pageIntros.work} />

      <div className="mt-5">
        <WorkExperienceList
          groups={companies}
          summary={
            <StatRow
              items={[
                { value: profile.experienceYears, label: 'years' },
                { value: companies.length, label: 'companies' },
                { value: experience.length, label: 'roles' },
              ]}
            />
          }
        />
      </div>
    </main>
  );
}
