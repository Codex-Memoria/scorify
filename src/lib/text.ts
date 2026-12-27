/**
 * Lowercase, without accents, apostrophes or punctuation; ł becomes l, and every other character outside a-z and 0-9 (ß, ø, œ, non-Latin
 * scripts) a space.
 */
export function fold(text: string): string {
  return (
    text
      .normalize('NFD')
      // The combining accents NFD splits off, written as escapes: the marks themselves are invisible.
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/['’]/g, '')
      .replace(/ł/g, 'l')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim()
  );
}

/** Whether `text` contains `query`, ignoring case, accents and punctuation; a query with nothing left once folded matches everything. */
export function matchesQuery(text: string, query: string): boolean {
  const needle = fold(query);
  return !needle || fold(text).includes(needle);
}
