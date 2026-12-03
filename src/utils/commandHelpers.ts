import { CommandItem } from '../types/command';

export function resolveCommandText(
  command: string,
  values?: Record<string, string>,
  placeholders?: { token: string; defaultValue: string }[]
): string {
  if (!placeholders || placeholders.length === 0) {
    return command;
  }
  let resolved = command;
  for (const item of placeholders) {
    const val = values?.[item.token]?.trim();
    const replacement = val && val.length > 0 ? val : item.defaultValue;
    resolved = resolved.split(item.token).join(replacement);
  }
  return resolved;
}

export function splitCommandTokens(command: string): Array<{ text: string; isPlaceholder: boolean }> {
  const parts = command.split(/(<[^>]+>)/g);
  return parts
    .filter((part) => part.length > 0)
    .map((part) => ({
      text: part,
      isPlaceholder: /^<[^>]+>$/.test(part),
    }));
}

export function matchesSearch(item: CommandItem, query: string, categoryName: string): boolean {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return true;

  const terms = trimmed.split(/\s+/).filter(Boolean);
  const haystack = [
    item.command,
    item.title,
    item.description,
    item.example ?? '',
    categoryName,
    item.level,
    ...item.keywords,
    ...(item.flags?.map((f) => `${f.flag} ${f.meaning}`) ?? []),
  ]
    .join(' ')
    .toLowerCase();

  return terms.every((term) => haystack.includes(term));
}
