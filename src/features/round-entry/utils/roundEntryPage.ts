import { Platform } from 'react-native';

/** Whether the free round entry opens as a page, which no swipe down closes: as a sheet it froze the app on an iPhone. Android shows it as its other sheets. */
export function isRoundEntryAPage(): boolean {
  return Platform.OS !== 'android';
}
