/** The cause an error carries, undefined for a value that is not an error, so a test can compare it by identity. */
export function causeOf(error: unknown): unknown {
  return error instanceof Error ? error.cause : undefined;
}
