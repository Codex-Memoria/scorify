/**
 * What opens round `index`'s menu: nothing on a read-only sheet, which has no `chooseRoundAction`.
 * @param chooseRoundAction - the sheet's way to ask whether to edit or delete a round.
 */
export function roundMenu(chooseRoundAction: ((index: number) => void) | undefined, index: number): (() => void) | undefined {
  return chooseRoundAction ? () => chooseRoundAction(index) : undefined;
}
