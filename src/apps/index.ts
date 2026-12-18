/**
 * Every app module the pad draws itself, by program key. One file per app (src/apps/<key>.ts), so each can be built on
 * its own; this list is the only place they meet. A module with `stub: true` is skipped (the old behavior stays).
 */
import type { AppModule } from './types';
import { app as map } from './map';
import { app as spacebook } from './spacebook';
import { app as board } from './board';
import { app as radio } from './radio';
import { app as bankcorp } from './bankcorp';
import { app as outfit } from './outfit';
import { app as messages } from './messages';
import { app as gigs } from './gigs';
import { app as nya } from './nya';
import { app as vid } from './vid';
import { app as texed } from './texed';

export const APP_MODULES: AppModule[] = [map, spacebook, board, radio, bankcorp, outfit, messages, gigs, nya, vid, texed];

/** The live module for a program key, or null (a stub or no module). */
export function moduleFor(key: string): AppModule | null {
  for (const m of APP_MODULES) if (!m.stub && m.keys.includes(key)) return m;
  return null;
}
/** Every non-stub module. */
export const liveModules = () => APP_MODULES.filter((m) => !m.stub);
