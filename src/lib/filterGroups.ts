/** One choice of a filter group: the key it is made by, and what it is called. */
export interface FilterOption {
  readonly key: string;
  readonly label: string;
}

/** A filter: its name, the choices besides « all », and the one in force. */
export interface FilterGroup<G extends string> {
  readonly key: G;
  /** Titles the group in the sheet. */
  readonly label: string;
  /** The choice that lifts the filter, listed first. */
  readonly allLabel: string;
  readonly options: readonly FilterOption[];
  /** The choice in force; undefined for « all ». Kept apart from `options` so a filter whose choice left the options still shows and clears. */
  readonly selected: FilterOption | undefined;
}

/** What a screen hands the filter control: its groups, and how a choice changes the filter. */
export interface FilterModel<G extends string> {
  readonly groups: readonly FilterGroup<G>[];
  /** Keeps what the option names in the group, or lifts the group's filter for an undefined option. */
  readonly choose: (groupKey: G, optionKey: string | undefined) => void;
}

/** A filter in force: its group, and the name of the choice made. */
export interface ActiveFilter<G extends string> {
  readonly groupKey: G;
  readonly label: string;
}

/** The filters in force, in the order of their groups. */
export function activeFilters<G extends string>(groups: readonly FilterGroup<G>[]): ActiveFilter<G>[] {
  return groups.flatMap((group) => (group.selected ? [{ groupKey: group.key, label: group.selected.label }] : []));
}
