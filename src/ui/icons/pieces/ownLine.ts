import { filled, polygon, tile } from '@/ui/icons/pieces/piece';

/** A star, for a line that stands for no piece of a game. */
export const STAR_TILE = tile('#1F3350', '#4A6C9B', [
  filled('#8A5C08', polygon('16,5.5 19.4,12.4 27,13.5 21.5,18.9 22.8,26.5 16,22.9 9.2,26.5 10.5,18.9 5,13.5 12.6,12.4')),
  filled('#F7CB4D', polygon('16,7.6 18.7,13.3 25,14.2 20.4,18.5 21.5,24.7 16,21.7 10.5,24.7 11.6,18.5 7,14.2 13.3,13.3')),
]);
