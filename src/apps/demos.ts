/** DEV ONLY: every app's demo answers (src/apps/<key>.demo.ts). Imported only by src/demo.ts, which the build drops. */
import type { AppDemo } from './demo-types';
import { demo as map } from './map.demo';
import { demo as spacebook } from './spacebook.demo';
import { demo as board } from './board.demo';
import { demo as radio } from './radio.demo';
import { demo as bankcorp } from './bankcorp.demo';
import { demo as outfit } from './outfit.demo';
import { demo as messages } from './messages.demo';
import { demo as gigs } from './gigs.demo';
import { demo as nya } from './nya.demo';
import { demo as vid } from './vid.demo';
import { demo as texed } from './texed.demo';

export const APP_DEMOS: AppDemo[] = [map, spacebook, board, radio, bankcorp, outfit, messages, gigs, nya, vid, texed];
