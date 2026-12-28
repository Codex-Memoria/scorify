import { describe, expect, it } from '@jest/globals';
import { readFileSync } from 'fs';
import { join } from 'path';
import app from '../../../../app.json';
import { required } from '@/test/required';
import { LAUNCH_BACKGROUND, LAUNCH_HEIGHT_PT, LAUNCH_PT_PER_PX, LAUNCH_WIDTH_PT } from '@/ui/feedback/launchAnimation';

/** A picture's size in pixels. */
interface SizePx {
  readonly width: number;
  readonly height: number;
}

const ASSETS = join(__dirname, '../../../../assets/splash');

/** An Android 12+ splash icon sits on a 288 dp canvas of which a circle of two thirds, 96 dp in radius, shows. */
const ANDROID_ICON_RADIUS_PT = 96;
/**
 * The farthest the logo's ink reaches from the centre of `launch-first.png`, in pixels: the crown's tip (180.7).
 * Measured on the PNG's pixels differing from the background by more than 40 per channel; the PNG is final,
 * and no PNG reader is a dependency to measure it here.
 */
const INK_RADIUS_PX = 181;

/** Where an animated WebP keeps its extended header (VP8X chunk, with the canvas size) and its animation header (ANIM chunk, with the loop count). */
const VP8X_AT = 12;
const CANVAS_AT = 24;
const ANIM_AT = 30;
const LOOP_COUNT_AT = 42;

/** `file` when it is an animated WebP, as the offsets above lay it out. */
function animatedWebp(file: Buffer): Buffer {
  if (file.toString('latin1', 0, 4) !== 'RIFF' || file.toString('latin1', 8, 12) !== 'WEBP') throw new Error('Not a WebP');
  if (file.toString('latin1', VP8X_AT, VP8X_AT + 4) !== 'VP8X' || file.toString('latin1', ANIM_AT, ANIM_AT + 4) !== 'ANIM') {
    throw new Error('Not an animated WebP');
  }
  return file;
}

/** The canvas of an animated WebP: three bytes each, one less than the size. */
function animationCanvas(file: Buffer): SizePx {
  return { width: file.readUIntLE(CANVAS_AT, 3) + 1, height: file.readUIntLE(CANVAS_AT + 3, 3) + 1 };
}

/** The size of a PNG, from its IHDR chunk. */
function pngSize(file: Buffer): SizePx {
  return { width: file.readUInt32BE(16), height: file.readUInt32BE(20) };
}

const animation = animatedWebp(readFileSync(join(ASSETS, 'launch.webp')));
const canvas = animationCanvas(animation);
const splash = required(
  app.expo.plugins.find((plugin) => Array.isArray(plugin) && plugin[0] === 'expo-splash-screen'),
  'the expo-splash-screen plugin'
);
// The JSON's typing makes every plugin a loose array; this one is [name, options].
const [, splashOptions] = splash as [string, { backgroundColor: string; image: string; imageWidth: number }];

describe('launch animation', () => {
  it('plays once', () => {
    expect(animation.readUInt16LE(LOOP_COUNT_AT)).toBe(1);
  });

  it('is shown at its fixed scale along both axes', () => {
    expect({ width: LAUNCH_WIDTH_PT, height: LAUNCH_HEIGHT_PT }).toEqual({
      width: canvas.width * LAUNCH_PT_PER_PX,
      height: canvas.height * LAUNCH_PT_PER_PX,
    });
  });
});

describe('native splash screen', () => {
  it('sits on the launch screen background, whatever the theme', () => {
    expect(splashOptions.backgroundColor).toBe(LAUNCH_BACKGROUND);
  });

  it('is the first frame of the animation, as a picture the splash screen plugin finds', () => {
    expect(splashOptions.image).toBe('./assets/splash/launch-first.png');
  });

  it('draws that picture at the scale of the animation, in the square the plugin fits it in', () => {
    const { width, height } = pngSize(readFileSync(join(ASSETS, 'launch-first.png')));

    // The plugin fits the picture in a square of `imageWidth` on both platforms, so the longer side sets the scale.
    expect(splashOptions.imageWidth).toBe(Math.max(width, height) * LAUNCH_PT_PER_PX);
  });

  it('keeps the logo inside the circle Android 12+ shows of a splash icon', () => {
    expect(INK_RADIUS_PX * LAUNCH_PT_PER_PX).toBeLessThanOrEqual(ANDROID_ICON_RADIUS_PT);
  });
});
