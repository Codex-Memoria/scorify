import { Platform } from 'react-native';
import * as Updates from 'expo-updates';
import { displayVersion } from './appVersion';

/** The build, the system and the phone it runs on, one line each: what a report and the shared log carry. */
export function buildInfo(): readonly string[] {
  // Android adds the maker and model to the constants; the shared type, and iOS, have neither.
  const { Manufacturer, Model } = Platform.constants as { Manufacturer?: string; Model?: string };

  return [
    `Scorify ${displayVersion()}`,
    `Update: ${Updates.updateId ?? 'embedded'} (${Updates.channel ?? 'no channel'})`,
    `${Platform.OS} ${Platform.Version}`,
    ...(Model ? [`Device: ${[Manufacturer, Model].filter(Boolean).join(' ')}`] : []),
  ];
}
