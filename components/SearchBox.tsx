import { IconSearch } from './icons';

export default function SearchBox({ defaultValue = '', autoFocus = false }: { defaultValue?: string; autoFocus?: boolean }) {
  return (
    <form className="search-form" action="/search" method="get" role="search">
      <span className="search-icon">
        <IconSearch width={16} height={16} />
      </span>
      <input
        className="search-input"
        type="search"
        name="q"
        placeholder="Search Sudonews…"
        aria-label="Search"
        defaultValue={defaultValue}
        autoFocus={autoFocus}
      />
    </form>
  );
}
