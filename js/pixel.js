// Mały silnik pixel-artu: rysujemy w niskiej rozdzielczości, CSS skaluje bez wygładzania.
const cache = new Map();

export function parse(c) {
  let v = cache.get(c);
  if (v) return v;
  let h = c.replace('#', '');
  if (h.length === 3) h = h.split('').map(x => x + x).join('');
  v = [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), h.length === 8 ? parseInt(h.slice(6, 8), 16) : 255];
  cache.set(c, v);
  return v;
}
const hex = n => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');

/** amt < 0 przyciemnia, amt > 0 rozjaśnia (zakres -1..1) */
export function shade(c, amt) {
  const [r, g, b] = parse(c);
  const f = amt < 0 ? x => x * (1 + amt) : x => x + (255 - x) * amt;
  return '#' + hex(f(r)) + hex(f(g)) + hex(f(b));
}
export function mix(a, b, t) {
  const A = parse(a), B = parse(b);
  return '#' + hex(A[0] + (B[0] - A[0]) * t) + hex(A[1] + (B[1] - A[1]) * t) + hex(A[2] + (B[2] - A[2]) * t);
}

export class Pix {
  constructor(w, h) {
    this.w = w; this.h = h;
    this.d = new Array(w * h).fill(null);
    this.clip = null; this.ox = 0; this.oy = 0;
  }
  px(x, y, c) {
    x = Math.floor(x + this.ox); y = Math.floor(y + this.oy);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return this;
    if (this.clip && !this.clip(x - this.ox, y - this.oy)) return this;
    this.d[y * this.w + x] = c;
    return this;
  }
  get(x, y) {
    x = Math.floor(x + this.ox); y = Math.floor(y + this.oy);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return null;
    return this.d[y * this.w + x];
  }
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, c); return this; }
  hl(x, y, w, c) { return this.rect(x, y, w, 1, c); }
  vl(x, y, h, c) { return this.rect(x, y, 1, h, c); }
  dots(list, c) { for (let i = 0; i < list.length; i += 2) this.px(list[i], list[i + 1], c); return this; }
  ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx); x++) {
        const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
        if (dx * dx + dy * dy <= 1) this.px(x, y, c);
      }
    return this;
  }
  ring(cx, cy, rx, ry, c, inner = 0.6) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx); x++) {
        const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, d = dx * dx + dy * dy;
        if (d <= 1 && d >= inner) this.px(x, y, c);
      }
    return this;
  }
  poly(pts, c) {
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (let i = 0; i < pts.length; i += 2) {
      x0 = Math.min(x0, pts[i]); x1 = Math.max(x1, pts[i]);
      y0 = Math.min(y0, pts[i + 1]); y1 = Math.max(y1, pts[i + 1]);
    }
    const n = pts.length / 2;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const px = x + 0.5, py = y + 0.5;
        let inside = false;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const xi = pts[i * 2], yi = pts[i * 2 + 1], xj = pts[j * 2], yj = pts[j * 2 + 1];
          if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) this.px(x, y, c);
      }
    return this;
  }
  /** gruba linia przez punkty [[x,y],...], promień r0 -> r1, kolor lub funkcja(t) */
  tube(pts, r0, r1, c) {
    const segs = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); segs.push(l); total += l; }
    let acc = 0;
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i], l = segs[i - 1];
      for (let d = 0; d <= l; d += 0.5) {
        const t = (acc + d) / total, k = l ? d / l : 0;
        const r = r0 + (r1 - r0) * t;
        this.ell(ax + (bx - ax) * k, ay + (by - ay) * k, r, r, typeof c === 'function' ? c(t) : c);
      }
      acc += l;
    }
    return this;
  }
  tri(ax, ay, bx, by, cx, cy, c) { return this.poly([ax, ay, bx, by, cx, cy], c); }
  line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      this.px(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
    return this;
  }
  /** rows: tablica stringów, map: znak -> kolor; '.' i ' ' = przezroczyste */
  sprite(rows, x, y, map) {
    rows.forEach((row, j) => [...row].forEach((ch, i) => { if (map[ch]) this.px(x + i, y + j, map[ch]); }));
    return this;
  }
  blit(o, x, y) {
    for (let j = 0; j < o.h; j++) for (let i = 0; i < o.w; i++) {
      const c = o.d[j * o.w + i];
      if (c) this.px(x + i, y + j, c);
    }
    return this;
  }
  clipTo(fn, draw) { const p = this.clip; this.clip = fn; draw(); this.clip = p; return this; }
  /** rysuj tylko tam, gdzie już coś jest */
  onTop(draw) { const d = this.d, w = this.w, ox = this.ox, oy = this.oy; return this.clipTo((x, y) => d[(y + oy) * w + x + ox] != null, draw); }
  outline(c, keep = null) {
    const n = this.d.slice(), w = this.w, h = this.h;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (this.d[y * w + x]) continue;
      const nb = (xx, yy) => xx >= 0 && yy >= 0 && xx < w && yy < h && this.d[yy * w + xx] && this.d[yy * w + xx] !== c && this.d[yy * w + xx] !== keep;
      if (nb(x - 1, y) || nb(x + 1, y) || nb(x, y - 1) || nb(x, y + 1)) n[y * w + x] = c;
    }
    this.d = n;
    return this;
  }
  render(canvas) {
    canvas.width = this.w; canvas.height = this.h;
    const ctx = canvas.getContext('2d');
    const img = ctx.createImageData(this.w, this.h);
    for (let i = 0; i < this.d.length; i++) {
      const c = this.d[i];
      if (!c) continue;
      const v = parse(c);
      img.data[i * 4] = v[0]; img.data[i * 4 + 1] = v[1]; img.data[i * 4 + 2] = v[2]; img.data[i * 4 + 3] = v[3];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  canvas(cls = '') { const c = document.createElement('canvas'); if (cls) c.className = cls; return this.render(c); }
  url() { return this.canvas().toDataURL(); }
}
