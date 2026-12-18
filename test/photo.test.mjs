/** Your Spacebook photo: the crop math, the photo cache, and the pad's portrait → pick → frame → Wristpad.PhotoSet path. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { win, loadSource, FIXTURES, clone, tick, setup } from './harness.mjs';

const P = await loadSource('src/photo.ts');
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

test('photo: only image data URLs count as photos', () => {
  assert.ok(P.isPhotoUrl(PNG));
  assert.ok(P.isPhotoUrl('data:image/jpeg;base64,/9j/4AAQ'));
  for (const bad of ['https://example.com/a.jpg', 'data:text/html;base64,PGI+', 'data:image/svg+xml;base64,PHN2Zz4=', 'data:image/png;base64,ab"onerror', '', 7, null])
    assert.equal(P.isPhotoUrl(bad), false, String(bad));
  assert.ok(P.isPhotoType('image/webp'));
  assert.equal(P.isPhotoType('image/gif'), false);
});

test('photo: the crop covers the frame, clamps zoom and offset, and maps to the right source rectangle', () => {
  const { frameW: W, frameH: H } = P.PHOTO;
  // A landscape 800×400 picture: covered by height (scale 240/400 = .6 → 480×240).
  const s = P.coverSize(800, 400, W, H, 1);
  assert.equal(s.h, H); assert.equal(s.w, 480);
  // Centered: the middle 208/.6 px of the source.
  const r = P.cropRect({ z: 1, x: 0, y: 0 }, 800, 400);
  assert.ok(Math.abs(r.sw - W / 0.6) < 1e-6 && Math.abs(r.sh - 400) < 1e-6);
  assert.ok(Math.abs(r.sx - (800 - W / 0.6) / 2) < 1e-6 && Math.abs(r.sy) < 1e-6);
  // Dragged far right: stops with the picture's left edge on the frame's.
  const c = P.clampCrop({ z: 1, x: 9999, y: 50 }, 800, 400);
  assert.equal(c.x, (480 - W) / 2); assert.equal(c.y, 0);
  assert.ok(Math.abs(P.cropRect(c, 800, 400).sx) < 1e-6);
  // Zoom is 1..max, never less than cover.
  assert.equal(P.clampCrop({ z: 0.2, x: 0, y: 0 }, 800, 400).z, 1);
  assert.equal(P.clampCrop({ z: 99, x: 0, y: 0 }, 800, 400).z, P.PHOTO.maxZoom);
  assert.equal(P.clampCrop({ z: NaN, x: NaN, y: 0 }, 800, 400).x, 0);
  // Zooming about a point keeps that point still.
  const z = P.zoomAt({ z: 1, x: 0, y: 0 }, 2, 40, -30, 800, 800);
  const before = P.cropRect({ z: 1, x: 0, y: 0 }, 800, 800), after = P.cropRect(z, 800, 800);
  const under = (rr) => [rr.sx + (40 + W / 2) * rr.sw / W, rr.sy + (-30 + H / 2) * rr.sh / H];
  const [a, b] = [under(before), under(after)];
  assert.ok(Math.abs(a[0] - b[0]) < 1e-6 && Math.abs(a[1] - b[1]) < 1e-6, `${a} vs ${b}`);
});

test('photo: the cache asks once per token, paces the asking, and keeps only good pictures', async () => {
  const asked = [];
  const cache = new P.PhotoCache((sid, key) => asked.push([sid, key]), 2);
  assert.equal(cache.get('s1', '', ''), null);
  assert.equal(cache.get('s1', '', 't1'), null);
  assert.equal(cache.get('s1', '', 't1'), null);
  assert.equal(cache.get('s1', 'k2', 't2'), null);
  assert.equal(cache.get('s1', 'k3', 't3'), null);
  assert.deepEqual(asked, [['s1', ''], ['s1', 'k2']]); // the third waits for the minute
  assert.equal(cache.put('t1', 'https://example.com/x.png'), false);
  assert.equal(cache.get('s1', '', 't1'), null);
  assert.equal(asked.length, 2); // a refused answer is not asked again
  assert.equal(cache.put('t2', PNG), true);
  assert.equal(cache.put('t2', PNG), false);
  assert.equal(cache.get('s1', 'k2', 't2'), PNG);
  cache.stop();
});

/** A stand-in for the picked picture: happy-dom does not decode images, so loadImage is answered by the Image stub. */
function fakeImages(w, h) {
  const Real = win.Image;
  class Img extends win.HTMLElement {
    constructor() { super(); this.naturalWidth = w; this.naturalHeight = h; }
    set src(v) { this._src = v; setTimeout(() => this.onload?.(), 0); }
    get src() { return this._src; }
    decode() { return Promise.resolve(); }
  }
  if (!win.customElements.get('fake-img')) win.customElements.define('fake-img', Img);
  globalThis.Image = win.Image = Img;
  const [c, r] = [URL.createObjectURL, URL.revokeObjectURL];
  URL.createObjectURL = () => 'blob:x'; URL.revokeObjectURL = () => {};
  return () => { globalThis.Image = win.Image = Real; URL.createObjectURL = c; URL.revokeObjectURL = r; };
}

test('pad: your portrait opens the photo screen; Use photo sends Wristpad.PhotoSet and the game answer closes it', async () => {
  const restore = fakeImages(640, 480);
  const { host, mount, gmcpOut } = await setup();
  const picks = [];
  host.mu.files.open = async (o) => { picks.push(o); return [new win.File(['x'], 'me.png', { type: 'image/png' })]; };
  const p = mount();
  host.gmcp('s1', 'Wristpad.Status', FIXTURES.pro);
  const btn = p.q('[data-testid="wp-portrait"]');
  assert.ok(btn, 'portrait is a button on your own pad');
  assert.equal(btn.getAttribute('title'), 'Change your photo');
  p.click(btn);
  await tick(20);
  assert.deepEqual(picks[0].accept, ['image/jpeg', 'image/png', 'image/webp']);
  assert.ok(p.q('[data-testid="wp-photo-frame"]'), 'the crop screen is up');
  assert.match(p.el.textContent, /Profile photo/);
  assert.match(p.el.textContent, /Drag to frame your face\. Pinch or scroll to zoom\./);
  assert.match(p.q('[data-testid="wp-photo-use"]').textContent, /Use photo/);
  assert.match(p.q('[data-testid="wp-photo-cancel"]').textContent, /Cancel/);
  // happy-dom has no canvas encoder: stand in a small JPEG.
  const proto = win.HTMLCanvasElement.prototype;
  const saved = [proto.getContext, proto.toDataURL];
  proto.getContext = () => ({ fillRect() {}, drawImage() {}, set fillStyle(_) {}, set imageSmoothingEnabled(_) {}, set imageSmoothingQuality(_) {} });
  proto.toDataURL = () => 'data:image/jpeg;base64,/9j/4AAQSkZJRg==';
  p.click('[data-testid="wp-photo-use"]');
  [proto.getContext, proto.toDataURL] = saved;
  const sent = gmcpOut('Wristpad.PhotoSet');
  assert.equal(sent.length, 1);
  assert.equal(sent[0].data.data, 'data:image/jpeg;base64,/9j/4AAQSkZJRg==');
  assert.match(p.q('[data-testid="wp-photo-use"]').textContent, /Sending/);
  // A refusal stays on the screen, in the game's words.
  host.gmcp('s1', 'Wristpad.Result', { action: 'photoset', ok: false, text: 'That picture is too large.' });
  assert.match(p.q('[data-testid="wp-photo-msg"]').textContent, /That picture is too large\./);
  // Success: back to home, and the new photo is drawn without asking for it.
  host.gmcp('s1', 'Wristpad.Result', { action: 'photoset', ok: true, text: '', photo: 'tok1' });
  // (the refusal re-enabled the button; the success closes whatever photo screen is up)
  assert.equal(p.q('[data-testid="wp-photo-frame"]'), null);
  const st = clone(FIXTURES.pro); st.account.photo = 'tok1';
  host.gmcp('s1', 'Wristpad.Status', st);
  assert.equal(p.q('[data-testid="wp-portrait"] img.ph')?.getAttribute('src'), 'data:image/jpeg;base64,/9j/4AAQSkZJRg==');
  assert.equal(gmcpOut('Wristpad.PhotoGet').length, 0);
  p.off(); await host.unload(); restore();
});

test('pad: a photo token you have not seen is fetched once with Wristpad.PhotoGet and drawn when it comes', async () => {
  const { host, mount, gmcpOut } = await setup();
  const p = mount();
  const st = clone(FIXTURES.pro); st.account.photo = 'tok9';
  host.gmcp('s1', 'Wristpad.Status', st);
  host.gmcp('s1', 'Wristpad.Status', st);
  assert.deepEqual(gmcpOut('Wristpad.PhotoGet').map((s) => s.data), [{}]);
  assert.equal(p.q('[data-testid="wp-portrait"] img'), null);
  host.gmcp('s1', 'Wristpad.Photo', { key: '', token: 'tok9', data: PNG });
  assert.equal(p.q('[data-testid="wp-portrait"] img.ph')?.getAttribute('src'), PNG);
  // Someone else's pad: a picture, not a button.
  const other = clone(FIXTURES.pro); other.account.mine = false;
  host.gmcp('s1', 'Wristpad.Status', other);
  assert.equal(p.q('[data-testid="wp-portrait"]'), null);
  assert.ok(p.q('.portrait[role="img"]'));
  p.off(); await host.unload();
});

test('pad: a file that is not a picture is refused before anything is sent', async () => {
  const { host, mount, gmcpOut } = await setup();
  host.mu.files.open = async () => [new win.File(['<b>'], 'x.html', { type: 'text/html' })];
  const p = mount();
  host.gmcp('s1', 'Wristpad.Status', FIXTURES.pro);
  p.click('[data-testid="wp-portrait"]');
  await tick(20);
  assert.match(p.q('[data-testid="wp-photo-error"]').textContent, /That file isn't a picture your pad can read\./);
  assert.equal(gmcpOut('Wristpad.PhotoSet').length, 0);
  p.click('[data-testid="wp-photo-cancel"]');
  assert.ok(p.q('[data-testid="wp-portrait"]'));
  p.off(); await host.unload();
});
