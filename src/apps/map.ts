/**
 * The Map app on the pad (program key `map`). STUB: not built yet, so its tile keeps the old behavior
 * (BankCorp and Messages: the built-in screens in index.ts; Spacebook and Mesh: their panels; the rest: Open on the pad).
 * See src/apps/types.ts for the contract and ~/work/wristpad/notes/canvas-map.md for the design.
 */
import type { AppModule } from './types';

export const app: AppModule = {
  keys: ['map'],
  title: 'Map',
  stub: true,
  open: () => false,
  render: () => [],
};
