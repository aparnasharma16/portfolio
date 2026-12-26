import { currentRole, education, profile } from '@/lib/portfolio-data';

const { linkedin, github, twitter, instagram } = profile.links;

/**
 * Who the site is about, for search engines (schema.org). Ready for an inline JSON-LD script:
 * `<` is escaped so no value can close the tag.
 */
export const profileJsonLd = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  url: profile.siteUrl,
  mainEntity: {
    '@type': 'Person',
    name: profile.name,
    jobTitle: profile.title,
    description: profile.metaDescription,
    url: profile.siteUrl,
    image: new URL(profile.avatarPath, profile.siteUrl).toString(),
    ...(currentRole ? { worksFor: { '@type': 'Organization', name: currentRole.company } } : {}),
    alumniOf: { '@type': 'CollegeOrUniversity', name: education.school },
    homeLocation: { '@type': 'Place', name: profile.location },
    sameAs: [linkedin, github, twitter, instagram],
  },
}).replace(/</g, '\\u003c');
