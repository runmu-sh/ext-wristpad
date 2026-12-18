/**
 * DEV ONLY (`?wpdemo`): the game's side of the Map app (Wristpad.MapScan → Wristpad.MapGrid), on a SYNTHETIC deck.
 * Every room and coworker name is invented. Each scan answers after the game's pauses (typing + the scan's 2 s);
 * every fourth scan comes back as static, so the static screen can be seen too.
 */
import type { AppDemo } from './demo-types';

type R = { x: number; y: number; icon: string; name: string; kind?: string; mark?: string; n?: number };
/** A cargo-ring canteen, x east and y south of you (you stand in the Quiet Booth). */
const ROOMS: R[] = [
  { x: 0, y: 0, icon: '[]', name: 'Quiet Booth' },
  { x: -1, y: 0, icon: '::', name: 'Serving Line' },
  { x: -2, y: 0, icon: '[]', name: 'Long Tables' },
  { x: -1, y: 1, icon: '||', name: 'Turnstile' },
  { x: -1, y: 2, icon: '==', name: 'Spoke Seven Concourse', kind: 'street' },
  { x: 0, y: 2, icon: '==', name: 'Spoke Seven Concourse', kind: 'street' },
  { x: 1, y: 2, icon: '<>', name: 'Hydroponics Annex', kind: 'edge' },
  { x: -1, y: -1, icon: 'L]', name: 'Galley', mark: 'job' },
  { x: 0, y: -1, icon: '\\ ', name: 'Service Corridor' },
  { x: 1, y: -2, icon: ' )', name: 'Service Corridor' },
  { x: 0, y: -2, icon: '??', name: '', kind: 'dark' },
  { x: -2, y: -1, icon: '%%', name: 'Cold Store', mark: 'crew', n: 1 },
  { x: 1, y: -3, icon: '##', name: 'Loading Apron', kind: 'outdoor' },
];
const LINKS = [
  { x: -1, y: 0, dir: 'e', door: true }, { x: -2, y: 0, dir: 'e', door: false }, { x: -1, y: 0, dir: 's', door: false },
  { x: -1, y: 1, dir: 's', door: true }, { x: -1, y: 2, dir: 'e', door: false }, { x: 0, y: 2, dir: 'e', door: true },
  { x: -1, y: -1, dir: 's', door: true }, { x: -2, y: -1, dir: 'e', door: true }, { x: 0, y: -1, dir: 's', door: false },
  { x: 0, y: -2, dir: 's', door: false }, { x: 1, y: -2, dir: 'sw', door: false }, { x: 1, y: -3, dir: 's', door: true },
];
const LEGEND = [
  { mark: 'crew', n: 1, name: 'Ilse Marrow' },
  { icon: '<>', name: 'Hydroponics Annex', kind: 'edge' },
  { icon: '==', name: 'Spoke Seven Concourse', kind: 'street' },
  { icon: '%%', name: 'Cold Store', kind: 'room' },
  { icon: 'L]', name: 'Galley', kind: 'room' },
  { icon: '\\ ', name: 'Service Corridor', kind: 'room' },
  { icon: '||', name: 'Turnstile', kind: 'room' },
  { icon: '::', name: 'Serving Line', kind: 'room' },
  { icon: '[]', name: 'Long Tables', kind: 'room' },
  { icon: '##', name: 'Loading Apron', kind: 'outdoor' },
];

export function demoGrid() {
  return {
    area: 'Spoke Seven Canteen',
    rooms: ROOMS.map((r) => (r.x === 0 && r.y === 0 ? { ...r, icon: '()', kind: 'room', here: true } : { kind: 'room', ...r })),
    links: LINKS,
    legend: LEGEND,
    job: true,
  };
}

let scans = 0;
let last = 0;
export const demo: AppDemo = {
  answer(pkg, _data, reply) {
    if (pkg !== 'Wristpad.MapScan') return false;
    if (Date.now() - last < 2000) return true;
    last = Date.now();
    scans++;
    if (scans % 4 === 0) reply('Wristpad.MapGrid', { state: 'static', text: 'Hm.  Nothing but static.', area: '', rooms: [], links: [], legend: [], job: false }, 2700);
    else reply('Wristpad.MapGrid', demoGrid(), 2700);
    return true;
  },
};
