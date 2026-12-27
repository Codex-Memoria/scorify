/** The installed build: its version, the update channel it follows, and whether it runs in development mode. */
export interface BuildInfo {
  readonly version: string;
  readonly channel: string | null;
  readonly dev: boolean;
}

/**
 * The version shown to people: prerelease builds get a suffix so testers know what they run.
 * Based on the build's update channel, which stays right after over-the-air updates.
 */
export function versionLabel({ version, channel, dev }: Readonly<BuildInfo>): string {
  if (dev || channel === 'development') return `${version}-dev`;
  if (channel === 'preview') return `${version}-beta`;
  return version;
}
