import { describe, expect, it } from '@jest/globals';
import app from '../../../../app.json';
import { required } from '@/test/required';
import { LAUNCH_BACKGROUND, LAUNCH_PT_PER_PX } from '@/ui/feedback/launchAnimation';

/** An Android 12+ splash icon sits on a 288 dp canvas of which a circle of two thirds, 96 dp in radius, shows. */
const ANDROID_ICON_RADIUS_PT = 96;
/**
 * The farthest the logo's ink reaches from the centre of `launch-first.png`, in pixels: the crown's tip (180.7).
 * Measured on the PNG's pixels differing from the background by more than 40 per channel; the PNG is final,
 * and no PNG reader is a dependency to measure it here.
 */
const INK_RADIUS_PX = 181;

const splash = required(
  app.expo.plugins.find((plugin) => Array.isArray(plugin) && plugin[0] === 'expo-splash-screen'),
  'the expo-splash-screen plugin'
);
// The JSON's typing makes every plugin a loose array; this one is [name, options].
const [, splashOptions] = splash as [string, { backgroundColor: string; image: string; imageWidth: number }];

describe('native splash screen', () => {
  it('sits on the launch screen background, whatever the theme', () => {
    expect(splashOptions.backgroundColor).toBe(LAUNCH_BACKGROUND);
  });

  it('is the first frame of the animation, as a picture the splash screen plugin finds', () => {
    expect(splashOptions.image).toBe('./assets/splash/launch-first.png');
  });

  it('keeps the logo inside the circle Android 12+ shows of a splash icon', () => {
    expect(INK_RADIUS_PX * LAUNCH_PT_PER_PX).toBeLessThanOrEqual(ANDROID_ICON_RADIUS_PT);
  });
});
