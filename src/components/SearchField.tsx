interface SearchFieldProps {
  search: string;
  onSearchChange: (value: string) => void;
}
export function SearchField({ search, onSearchChange }: SearchFieldProps) {
  return (
    <input
      type="search"
      aria-label="Search characters"
      value={search}
      onChange={(event) => {
        onSearchChange(event.currentTarget.value);
      }}
    />
  );
}
