import { hostChildren, styleOf } from './hostElements';
import type { HostElement } from './hostElements';
import { required } from './required';

/** Slots a podium's stage row always holds, whether or not each is filled. */
const PODIUM_SLOT_COUNT = 3;

/** The three slots of a podium's stage row, found from one of its steps: the nearest ancestor laid out as a row of three. */
export function podiumSlotsOf(step: HostElement): HostElement[] {
  let row = step.parent;
  while (row && !(styleOf(row).flexDirection === 'row' && hostChildren(row).length === PODIUM_SLOT_COUNT)) row = row.parent;
  return hostChildren(required(row, 'the podium row'));
}
