/**
 * The Outfit app on the pad (program key `outfit`). STUB: not built yet, so its tile keeps the old behavior
 * (BankCorp and Messages: the built-in screens in index.ts; Spacebook and Mesh: their panels; the rest: Open on the pad).
 * See src/apps/types.ts for the contract and ~/work/wristpad/notes/canvas-outfit.md for the design.
 */
import type { AppModule } from './types';

export const app: AppModule = {
  keys: ['outfit'],
  title: 'Outfit',
  stub: true,
  open: () => false,
  render: () => [],
};
