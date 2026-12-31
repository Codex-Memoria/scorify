import Constants from 'expo-constants';
import * as Updates from 'expo-updates';
import { versionLabel } from '@/lib/versionLabel';

/** The version shown to people, from what the phone reports of the installed build. */
export function displayVersion(): string {
  return versionLabel({
    version: Constants.expoConfig?.version ?? '?',
    // Android tells its build number through expo-application only, which the app does not have.
    build: Constants.platform?.ios?.buildNumber ?? null,
    channel: Updates.channel,
    dev: __DEV__,
  });
}
