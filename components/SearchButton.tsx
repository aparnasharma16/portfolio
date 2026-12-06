'use client';

import { buttonClass } from '@/components/ButtonLink';
import { SearchIcon } from '@/components/icons';
import { openSearch } from '@/components/SearchCommand';

/** An outline button that opens the search palette, for pages where search is the way on. */
export function SearchButton({ label = 'Search the site' }: { label?: string }) {
  return (
    <button type="button" onClick={openSearch} className={buttonClass('outline')}>
      <SearchIcon className="h-4 w-4" />
      {label}
    </button>
  );
}
