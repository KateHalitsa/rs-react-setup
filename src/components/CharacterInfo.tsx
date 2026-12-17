interface CharacterInfoProps {
  title: string;
  items: string[];
}

export function CharacterInfo({ title, items }: CharacterInfoProps) {
  if (items.length === 0) return null;

  return (
    <p>
      {title}: {items.join(', ')}
    </p>
  );
}
