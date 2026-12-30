import { Platform } from 'react-native';
import * as Updates from 'expo-updates';
import type { InstalledBuild } from '@/domain/telemetry/errorReport';
import { displayVersion } from './appVersion';

/** The update channel the installed build follows; null for a build made without one. */
export function updateChannel(): string | null {
  return Updates.channel;
}

/** The build and the system it runs on: what an error report carries. */
export function installedBuild(): InstalledBuild {
  // The code the build came with has an update id of its own, which says nothing of where it came from.
  const update = (Updates.isEmbeddedLaunch ? null : Updates.updateId) ?? 'embedded';

  return { version: displayVersion(), update, system: `${Platform.OS} ${Platform.Version}` };
}

/** The build, the system and the phone it runs on, one line each: what a report and the shared log carry. */
export function buildInfo(): readonly string[] {
  // Android adds the maker and model to the constants; the shared type, and iOS, have neither.
  const { Manufacturer, Model } = Platform.constants as { Manufacturer?: string; Model?: string };
  const { version, update, system } = installedBuild();

  return [
    `Scorify ${version}`,
    `Update: ${update} (${Updates.channel ?? 'no channel'})`,
    system,
    ...(Model ? [`Device: ${[Manufacturer, Model].filter(Boolean).join(' ')}`] : []),
  ];
}
