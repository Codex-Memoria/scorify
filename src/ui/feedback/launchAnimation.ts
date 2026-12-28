/** The launch animation: an opaque animated WebP, played once, with the logo at the centre of its canvas. */
export const LAUNCH_ANIMATION: number = require('@/assets/splash/launch.webp');

/** How long the animation plays. */
export const LAUNCH_ANIMATION_MS = 3000;

/**
 * The colour behind the animation in every theme, which the native splash screen (app.json) shares.
 * Not a theme colour: the launch screen is the same whatever theme is chosen.
 */
export const LAUNCH_BACKGROUND = '#F1F6F5';

/**
 * dp per animation pixel, fixed so the native splash image cut from the first frame lines up on every phone;
 * 0.5 keeps the logo inside the circle of 96 dp radius Android 12+ shows of a splash icon (decision 0030).
 */
export const LAUNCH_PT_PER_PX = 0.5;

/** The animation's canvas, in source pixels. */
const CANVAS_WIDTH_PX = 540;
const CANVAS_HEIGHT_PX = 960;

/** The animation's width on screen. */
export const LAUNCH_WIDTH_PT = CANVAS_WIDTH_PX * LAUNCH_PT_PER_PX;

/** The animation's height on screen. */
export const LAUNCH_HEIGHT_PT = CANVAS_HEIGHT_PX * LAUNCH_PT_PER_PX;
