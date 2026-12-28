/** Typed walks over records whose keys are known: literal unions and branded ids. */

/**
 * The keys of `record`, as its key type. Object.keys widens them to string[]; the one cast here holds
 * because callers pass closed literals or records typed by their keys, which hold no other key.
 */
export function keysOf<K extends string>(record: Readonly<Partial<Record<K, unknown>>>): K[] {
  return Object.keys(record) as K[];
}

/** The entries of `record`, keyed as it is typed; same constraint as {@link keysOf}. */
export function entriesOf<K extends string, V>(record: Readonly<Partial<Record<K, V>>>): [K, V][] {
  return Object.entries(record) as [K, V][];
}
