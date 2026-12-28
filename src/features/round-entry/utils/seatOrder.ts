/** The first seat after position `at` that `isLeft` accepts, going round the table and leaving out the one at `at`. */
export function seatAfter<T>(seats: readonly T[], at: number, isLeft: (seat: T) => boolean): T | undefined {
  return [...seats.slice(at + 1), ...seats.slice(0, Math.max(at, 0))].find(isLeft);
}
