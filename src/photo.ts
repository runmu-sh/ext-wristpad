/**
 * Spacebook photos on the pad: the crop math, the shrink to a small JPEG, and the cache of photos by token.
 *
 * Wire (CONTRACT.md "Photos"): `Wristpad.Status.account.photo` and every Spacebook card's `photo` are a token (a short
 * hash of the picture) or ''. The picture itself is fetched once with `Wristpad.PhotoGet {key?}` (no key: your own) and
 * comes back as `Wristpad.Photo {key, token, data}`, a `data:image/...;base64,` URL. `Wristpad.PhotoSet {data}` sends
 * a new one; the game answers `Wristpad.Result {action: 'photoset', ok, text, photo}` and tells the player in the main
 * window. The game checks who may see a photo (themself, buddies, or everyone when the profile is public).
 */

/** The crop frame on the photo screen, which is also the size a photo is sent at (the ID card shows it at half size, 104×120, sharp on 2x screens). */
export const PHOTO = { frameW: 208, frameH: 240, outW: 208, outH: 240, maxChars: 22_000, maxFileBytes: 20 * 1024 * 1024, maxZoom: 4 } as const;
export const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
const DATA_URL = /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/;
/** A photo the pad may draw: only an image data URL (never a link that would fetch from elsewhere). */
export const isPhotoUrl = (v: unknown): v is string => typeof v === 'string' && v.length < 64_000 && DATA_URL.test(v);
export const isPhotoType = (t: string) => (PHOTO_TYPES as readonly string[]).includes(t);

/** Where the picture sits in the frame: `z` 1 = the smallest zoom that still covers the frame; x/y = the offset of its center from the frame's, in frame px. */
export interface Crop { z: number; x: number; y: number }

/** The drawn size of an image at zoom `z` in a frame (cover at z = 1). */
export function coverSize(imgW: number, imgH: number, frameW: number, frameH: number, z: number) {
  const s = Math.max(frameW / imgW, frameH / imgH) * Math.max(1, z);
  return { w: imgW * s, h: imgH * s, s };
}

/** Keep the picture covering the frame: zoom within 1..maxZoom, offsets within what the drawn size allows. */
export function clampCrop(c: Crop, imgW: number, imgH: number, frameW: number = PHOTO.frameW, frameH: number = PHOTO.frameH): Crop {
  const z = Math.min(PHOTO.maxZoom, Math.max(1, Number.isFinite(c.z) ? c.z : 1));
  const { w, h } = coverSize(imgW, imgH, frameW, frameH, z);
  const mx = Math.max(0, (w - frameW) / 2), my = Math.max(0, (h - frameH) / 2);
  const cl = (v: number, m: number) => Math.min(m, Math.max(-m, Number.isFinite(v) ? v : 0));
  return { z, x: cl(c.x, mx), y: cl(c.y, my) };
}

/** The part of the source image the frame shows: {sx, sy, sw, sh} in image px. */
export function cropRect(c: Crop, imgW: number, imgH: number, frameW: number = PHOTO.frameW, frameH: number = PHOTO.frameH) {
  const k = clampCrop(c, imgW, imgH, frameW, frameH);
  const { w, h, s } = coverSize(imgW, imgH, frameW, frameH, k.z);
  // The image's top-left corner in frame px, then the frame's in image px.
  const left = (frameW - w) / 2 + k.x, top = (frameH - h) / 2 + k.y;
  return { sx: -left / s, sy: -top / s, sw: frameW / s, sh: frameH / s };
}

/** Zoom about a point of the frame (px from its center), so what is under the finger stays there. */
export function zoomAt(c: Crop, z: number, px: number, py: number, imgW: number, imgH: number): Crop {
  const from = coverSize(imgW, imgH, PHOTO.frameW, PHOTO.frameH, c.z).s;
  const nz = Math.min(PHOTO.maxZoom, Math.max(1, z));
  const to = coverSize(imgW, imgH, PHOTO.frameW, PHOTO.frameH, nz).s;
  const r = to / from;
  return clampCrop({ z: nz, x: px - (px - c.x) * r, y: py - (py - c.y) * r }, imgW, imgH);
}

/** Read a picked file into an image the browser can draw. Null when it is not a picture it can decode. */
export async function loadImage(file: Blob): Promise<HTMLImageElement | null> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = 'async';
    const ok = await new Promise<boolean>((res) => { img.onload = () => res(true); img.onerror = () => res(false); img.src = url; });
    if (!ok || !img.naturalWidth || !img.naturalHeight) return null;
    if (typeof img.decode === 'function') await img.decode().catch(() => undefined);
    return img;
  } catch { return null; } finally { setTimeout(() => URL.revokeObjectURL(url), 0); }
}

/** The framed part as a JPEG data URL of PHOTO.outW×outH, stepping the quality down until it is under PHOTO.maxChars. '' when it cannot be made small enough. */
export function renderCrop(img: CanvasImageSource & { naturalWidth: number; naturalHeight: number }, c: Crop, doc: Document = document): string {
  const r = cropRect(c, img.naturalWidth, img.naturalHeight);
  const cv = doc.createElement('canvas');
  cv.width = PHOTO.outW; cv.height = PHOTO.outH;
  const g = cv.getContext('2d');
  if (!g) return '';
  g.fillStyle = '#000'; g.fillRect(0, 0, cv.width, cv.height);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.drawImage(img, r.sx, r.sy, r.sw, r.sh, 0, 0, cv.width, cv.height);
  for (const q of [0.85, 0.75, 0.65, 0.55, 0.45, 0.35]) {
    const u = cv.toDataURL('image/jpeg', q);
    if (u.length <= PHOTO.maxChars && isPhotoUrl(u)) return u;
  }
  return '';
}

/**
 * The photos this client has fetched, by token (a token is a hash of the picture, so it never goes stale), and the
 * asking: one `Wristpad.PhotoGet` per token, paced under the game's limit (20 a minute) with the rest queued.
 */
export class PhotoCache {
  private byToken = new Map<string, string>();
  private asked = new Set<string>();
  private queue: Array<{ sid: string; key: string; token: string }> = [];
  private sent: number[] = [];
  private timer: ReturnType<typeof setTimeout> | null = null;
  constructor(private send: (sid: string, key: string) => void, private perMinute = 15, private max = 200) {}
  /** The picture for `token`, or null (and ask for it once, as `key` — '' for yourself). */
  get(sid: string | null, key: string, token: string): string | null {
    if (!token) return null;
    const have = this.byToken.get(token);
    if (have) return have;
    if (sid && !this.asked.has(token)) { this.asked.add(token); this.queue.push({ sid, key, token }); this.drain(); }
    return null;
  }
  /** A `Wristpad.Photo` arrived: keep it. True when it was new. */
  put(token: string, data: string): boolean {
    // '' or a bad answer: not shown, and not asked again (asked stays set) so a redraw cannot loop.
    if (!token || !isPhotoUrl(data)) return false;
    if (this.byToken.get(token) === data) return false;
    this.byToken.set(token, data);
    while (this.byToken.size > this.max) { const k = this.byToken.keys().next().value; if (k === undefined) break; this.byToken.delete(k); this.asked.delete(k); }
    return true;
  }
  has(token: string) { return this.byToken.has(token); }
  private drain() {
    if (this.timer) return;
    const now = Date.now();
    this.sent = this.sent.filter((t) => now - t < 60_000);
    while (this.queue.length && this.sent.length < this.perMinute) {
      const q = this.queue.shift()!;
      this.sent.push(now);
      this.send(q.sid, q.key);
    }
    if (this.queue.length) {
      const wait = Math.max(250, 60_000 - (now - (this.sent[0] ?? now)));
      this.timer = setTimeout(() => { this.timer = null; this.drain(); }, wait);
      (this.timer as unknown as { unref?: () => void }).unref?.();
    }
  }
  stop() { if (this.timer) clearTimeout(this.timer); this.timer = null; this.queue = []; }
}
