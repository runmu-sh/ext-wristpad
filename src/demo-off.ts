/** The published build's stand-in for demo.ts (scripts/build.mjs swaps it in): no demo feed, no fixtures. */
import type { DemoSink } from './demo';

export type { DemoSink };
export const demoWanted = () => false;
export function startDemo(_sink: DemoSink): { sid: string; stop: () => void; answer: (pkg: string, data: unknown) => void } {
  throw new Error('the demo feed is not in this build');
}
