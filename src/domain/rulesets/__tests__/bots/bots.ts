import type { BotGame } from './botKit';
import { skyjoBot } from './skyjoBot';
import { tarotBot } from './tarotBot';
import { unoBot } from './unoBot';
import { yamsBot } from './yamsBot';

/** The four games simulated players can play. */
export const BOTS: readonly BotGame[] = [yamsBot, unoBot, skyjoBot, tarotBot];
