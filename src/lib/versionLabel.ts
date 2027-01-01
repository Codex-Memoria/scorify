/** The installed build: its version, the build number, the update channel it follows, and whether it runs in development mode. */
export interface BuildInfo {
  readonly version: string;
  /** What tells apart the builds of a same version; null when the phone does not say. */
  readonly build: string | null;
  readonly channel: string | null;
  readonly dev: boolean;
}

/**
 * The version shown to people: prerelease builds get a suffix and their number, so testers know what they run.
 * Based on the build's update channel, which stays right after over-the-air updates.
 */
export function versionLabel({ version, build, channel, dev }: Readonly<BuildInfo>): string {
  if (dev || channel === 'development') return `${version}-dev`;
  if (channel === 'preview') return build === null ? `${version}-beta` : `${version}-beta (${build})`;
  return version;
}
