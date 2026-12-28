/** The built-in player avatars: what a player wears, and the palette place that gives them their colour. */

/** The picker's sections, in display order. */
export const AVATAR_FAMILIES = ['characters', 'retro', 'animals', 'toys', 'vehicles', 'objects', 'meeples'] as const;

/** A section of the picker. */
export type AvatarFamily = (typeof AVATAR_FAMILIES)[number];

/**
 * Every avatar in picker order. A family holds one avatar of each palette place, so every colour is in
 * every family; a test keeps it so.
 */
const AVATAR_LIST = [
  // characters
  { id: 'astronaut', family: 'characters', place: 5 },
  { id: 'alien', family: 'characters', place: 1 },
  { id: 'cometHeroine', family: 'characters', place: 6 },
  { id: 'wizard', family: 'characters', place: 3 },
  { id: 'ninja', family: 'characters', place: 7 },
  { id: 'explorer', family: 'characters', place: 8 },
  { id: 'superhero', family: 'characters', place: 0 },
  { id: 'wheelchairAthlete', family: 'characters', place: 4 },
  { id: 'scientist', family: 'characters', place: 9 },
  { id: 'chef', family: 'characters', place: 2 },
  // retro
  { id: 'pixelKnight', family: 'retro', place: 0 },
  { id: 'pixelWitch', family: 'retro', place: 8 },
  { id: 'slime', family: 'retro', place: 1 },
  { id: 'skeleton', family: 'retro', place: 7 },
  { id: 'dragon', family: 'retro', place: 4 },
  { id: 'potion', family: 'retro', place: 6 },
  { id: 'treasureChest', family: 'retro', place: 9 },
  { id: 'goldCoin', family: 'retro', place: 5 },
  { id: 'pixelPrincess', family: 'retro', place: 3 },
  { id: 'key', family: 'retro', place: 2 },
  // animals
  { id: 'fox', family: 'animals', place: 2 },
  { id: 'panda', family: 'animals', place: 8 },
  { id: 'axolotl', family: 'animals', place: 6 },
  { id: 'wolf', family: 'animals', place: 0 },
  { id: 'owl', family: 'animals', place: 9 },
  { id: 'cat', family: 'animals', place: 1 },
  { id: 'penguin', family: 'animals', place: 7 },
  { id: 'monkey', family: 'animals', place: 4 },
  { id: 'dog', family: 'animals', place: 5 },
  { id: 'rabbit', family: 'animals', place: 3 },
  // toys
  { id: 'blocks', family: 'toys', place: 8 },
  { id: 'spinningTop', family: 'toys', place: 3 },
  { id: 'teddyBear', family: 'toys', place: 9 },
  { id: 'dino', family: 'toys', place: 1 },
  { id: 'windUpRobot', family: 'toys', place: 7 },
  { id: 'yoYo', family: 'toys', place: 4 },
  { id: 'kite', family: 'toys', place: 6 },
  { id: 'paperBoat', family: 'toys', place: 0 },
  { id: 'beachBall', family: 'toys', place: 2 },
  { id: 'puzzlePiece', family: 'toys', place: 5 },
  // vehicles
  { id: 'rocket', family: 'vehicles', place: 6 },
  { id: 'motorbike', family: 'vehicles', place: 4 },
  { id: 'toyCar', family: 'vehicles', place: 2 },
  { id: 'scooter', family: 'vehicles', place: 8 },
  { id: 'hotAirBalloon', family: 'vehicles', place: 5 },
  { id: 'wheelchair', family: 'vehicles', place: 3 },
  { id: 'skateboard', family: 'vehicles', place: 1 },
  { id: 'bike', family: 'vehicles', place: 0 },
  { id: 'train', family: 'vehicles', place: 9 },
  { id: 'plane', family: 'vehicles', place: 7 },
  // objects
  { id: 'gamepad', family: 'objects', place: 0 },
  { id: 'arcadeJoystick', family: 'objects', place: 4 },
  { id: 'prideFlag', family: 'objects', place: 3 },
  { id: 'rainbowHeart', family: 'objects', place: 2 },
  { id: 'd20', family: 'objects', place: 1 },
  { id: 'headphones', family: 'objects', place: 6 },
  { id: 'trophy', family: 'objects', place: 5 },
  { id: 'hourglass', family: 'objects', place: 9 },
  { id: 'playingCards', family: 'objects', place: 8 },
  { id: 'pawn', family: 'objects', place: 7 },
  // meeples
  { id: 'cowboyMeeple', family: 'meeples', place: 2 },
  { id: 'knightMeeple', family: 'meeples', place: 9 },
  { id: 'kingMeeple', family: 'meeples', place: 3 },
  { id: 'gentlemanMeeple', family: 'meeples', place: 1 },
  { id: 'pirateMeeple', family: 'meeples', place: 4 },
  { id: 'robotMeeple', family: 'meeples', place: 8 },
  { id: 'fairyMeeple', family: 'meeples', place: 6 },
  { id: 'astronautMeeple', family: 'meeples', place: 7 },
  { id: 'sportWheelchairMeeple', family: 'meeples', place: 5 },
  { id: 'powerWheelchairMeeple', family: 'meeples', place: 0 },
] as const satisfies readonly { readonly id: string; readonly family: AvatarFamily; readonly place: number }[];

/** An avatar's id, as stored on the player. */
export type AvatarId = (typeof AVATAR_LIST)[number]['id'];

/** An avatar, its picker section, and its place in the theme's palette (decision 0011). */
export interface Avatar {
  readonly id: AvatarId;
  readonly family: AvatarFamily;
  readonly place: number;
}

/** Every avatar, in picker order. */
export const AVATARS: readonly Avatar[] = AVATAR_LIST;

const BY_ID: ReadonlyMap<string, Avatar> = new Map(AVATARS.map((a) => [a.id, a]));
/** The palette places the avatars colour, in order: every place of the palette (a test checks it). */
const PLACES: readonly number[] = [...new Set(AVATARS.map((a) => a.place))].sort((a, b) => a - b);

/** The avatars of `family`, in picker order. */
export function familyAvatars(family: AvatarFamily): readonly Avatar[] {
  return AVATARS.filter((a) => a.family === family);
}

/** Whether `value` names an avatar of this version; an id read back from a file or the database is checked with it. */
export function isAvatarId(value: unknown): value is AvatarId {
  return typeof value === 'string' && BY_ID.has(value);
}

/** The palette place that colours a player wearing `id`. */
export function avatarPlace(id: AvatarId): number {
  const avatar = BY_ID.get(id);
  if (!avatar) throw new Error(`Unknown avatar ${id}`);
  return avatar.place;
}

/** An avatar of the palette `place`: the first nobody in `worn` wears, else the place's first. */
export function avatarOfPlace(place: number, worn: ReadonlySet<AvatarId>): AvatarId {
  const ofPlace = AVATARS.filter((a) => a.place === place);
  const first = ofPlace[0];
  if (!first) throw new Error(`No avatar of place ${place}`);
  return (ofPlace.find((a) => !worn.has(a.id)) ?? first).id;
}

/** A new player's avatar, on the palette place the fewest players wear, so players spread over the colours. */
export function newPlayerAvatar(worn: readonly AvatarId[]): AvatarId {
  const wearers = (place: number): number => worn.filter((id) => avatarPlace(id) === place).length;
  const place = PLACES.reduce((fewest, next) => (wearers(next) < wearers(fewest) ? next : fewest));
  return avatarOfPlace(place, new Set(worn));
}
