/* All pictures are drawn here with code. No image files needed. */
const Art = (() => {
  const INK = "#2b2442";
  const C = window.CONTENT;

  function shade(hex, amount) {            // amount -1..1, darker or lighter
    const n = parseInt(hex.slice(1), 16), to = amount < 0 ? 0 : 255, a = Math.abs(amount);
    const f = s => Math.round(((n >> s) & 255) * (1 - a) + to * a);
    return "#" + ((1 << 24) + (f(16) << 16) + (f(8) << 8) + f(0)).toString(16).slice(1);
  }
  function pen(g) {
    const p = {
      r(c, x, y, w = 1, h = 1) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); return p; },
      disc(c, cx, cy, rx, ry = rx) {
        g.fillStyle = c;
        for (let y = Math.ceil(-ry); y <= ry; y++) {
          const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry))));
          if (w) g.fillRect(Math.round(cx) - w, Math.round(cy) + y, w * 2, 1);
        }
        return p;
      },
      tri(c, ax, ay, bx, by, cx, cy) {     // pixel triangle, no smoothing
        g.fillStyle = c;
        const x0 = Math.floor(Math.min(ax, bx, cx)), x1 = Math.ceil(Math.max(ax, bx, cx));
        const y0 = Math.floor(Math.min(ay, by, cy)), y1 = Math.ceil(Math.max(ay, by, cy));
        const e = (px, py, qx, qy, x, y) => (qx - px) * (y - py) - (qy - py) * (x - px);
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
          const a = e(ax, ay, bx, by, x + .5, y + .5), b = e(bx, by, cx, cy, x + .5, y + .5), d = e(cx, cy, ax, ay, x + .5, y + .5);
          if ((a >= 0 && b >= 0 && d >= 0) || (a <= 0 && b <= 0 && d <= 0)) g.fillRect(x, y, 1, 1);
        }
        return p;
      }
    };
    return p;
  }
  function canvas(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
  function make(w, h, draw, line = INK) {
    const a = canvas(w, h), g = a.getContext("2d");
    draw(pen(g), g);
    return line ? outlined(a, line) : a;
  }
  function outlined(src, color, out = canvas(src.width, src.height)) {   // dark edge round every shape
    const g = out.getContext("2d");
    g.globalCompositeOperation = "source-over";
    g.clearRect(0, 0, out.width, out.height);
    for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) g.drawImage(src, x, y);
    g.globalCompositeOperation = "source-in"; g.fillStyle = color; g.fillRect(0, 0, out.width, out.height);
    g.globalCompositeOperation = "source-over"; g.drawImage(src, 0, 0);
    return out;
  }

  // ----- Lau, walking around. dir: down, up, left, right. frame: 0..3 -----
  function beanie(p, x, y, w) {               // knitted hat with a pompom
    const c = C.beanieColor;
    p.r("#fff6dc", x + (w >> 1) - 2, y - 3, 4, 3).r(c, x + 2, y, w - 4, 1).r(c, x + 1, y + 1, w - 2, 3).r(shade(c, .3), x + 3, y + 1, 2, 2).r(shade(c, -.25), x, y + 4, w, 2);
    for (let i = 1; i < w; i += 2) p.r("#fff6dc", x + i, y + 4, 1, 1);
  }
  function sister(dir, frame, hat) {
    const L = C.sisterLook, hairD = shade(L.hair, -.25), hairL = shade(L.hair, .25), jd = shade(L.jacket, -.2);
    const step = [0, 1, 0, -1][frame], bob = step ? 1 : 0;
    const img = make(20, 30, p => {
      const y = 6 + bob;
      if (dir === "left" || dir === "right") {
        // legs
        p.r(L.trousers, 8 + step * 2, 24, 3, 4).r(shade(L.trousers, -.2), 9 - step * 2, 24, 3, 4 - (step ? 1 : 0));
        p.r("#f4f1ea", 8 + step * 2, 27, 4, 1);
        if (L.longHair) p.r(hairD, 4, y + 6, 4, 9);
        p.r(L.jacket, 6, y + 11, 8, 8).r(jd, 6, y + 17, 8, 2).r(jd, 9 + step, y + 13, 3, 4).r(L.skin, 9 + step, y + 16, 3, 2);
        p.r(L.scarf, 6, y + 10, 8, 2).r(L.scarf, 4, y + 11 - bob, 3, 2);
        p.r(L.hair, 5, y, 9, 10).r(L.skin, 9, y + 4, 6, 6).r(L.hair, 5, y + 1, 11, 3).r(hairL, 7, y + 1, 5, 1).r(L.hair, 9, y + 4, 2, 2);
        p.r(INK, 13, y + 6, 1, 2).r("#f09a86", 11, y + 8, 2, 1);
        if (L.glasses) p.r("#5c4048", 11, y + 5, 4, 4).r("#f4fbff", 11, y + 6, 4, 2).r(INK, 13, y + 6, 1, 2).r(INK, 9, y + 6, 2, 1);
      } else {
        p.r(L.trousers, 6, 24, 3, step > 0 ? 3 : 4).r(L.trousers, 11, 24, 3, step < 0 ? 3 : 4);
        p.r("#f4f1ea", 6, step > 0 ? 26 : 27, 3, 1).r("#f4f1ea", 11, step < 0 ? 26 : 27, 3, 1);
        if (L.longHair && dir === "down") p.r(hairD, 3, y + 6, 14, 8);
        p.r(L.jacket, 5, y + 11, 10, 8).r(jd, 5, y + 17, 10, 2);
        p.r(jd, 3, y + 11 + Math.max(0, step), 2, 5).r(jd, 15, y + 11 + Math.max(0, -step), 2, 5);
        p.r(L.skin, 3, y + 16 + Math.max(0, step), 2, 2).r(L.skin, 15, y + 16 + Math.max(0, -step), 2, 2);
        p.r(L.scarf, 5, y + 10, 10, 2);
        if (dir === "down") {
          p.r(L.scarf, 11, y + 12, 3, 3).r("#fff6dc", 9, y + 13, 1, 1).r("#fff6dc", 9, y + 15, 1, 1);
          p.r(L.hair, 4, y, 12, 9).r(L.skin, 5, y + 4, 10, 6).r(L.hair, 4, y + 1, 12, 3).r(L.hair, 5, y + 4, 2, 1).r(hairL, 6, y + 1, 5, 1);
          p.r(INK, 7, y + 6, 1, 2).r(INK, 12, y + 6, 1, 2).r("#f09a86", 5, y + 8, 2, 1).r("#f09a86", 13, y + 8, 2, 1);
          if (L.glasses) for (const x of [5, 11]) p.r("#5c4048", x, y + 5, 4, 4).r("#f4fbff", x, y + 6, 4, 2).r(INK, x + (x < 9 ? 2 : 1), y + 6, 1, 2).r(INK, 9, y + 6, 2, 1);
        } else {
          p.r(L.hair, 4, y, 12, 10).r(hairL, 6, y + 1, 6, 1);
          if (L.longHair) p.r(L.hair, 4, y + 9, 12, 6).r(hairD, 7, y + 8, 1, 7).r(hairD, 12, y + 9, 1, 6);
        }
      }
      if (hat) beanie(p, dir === "down" || dir === "up" ? 3 : 4, y - 2, dir === "down" || dir === "up" ? 14 : 12);
    });
    if (dir !== "left") return img;
    const f = canvas(20, 30), g = f.getContext("2d");
    g.scale(-1, 1); g.drawImage(img, -20, 0);
    return f;
  }

  // ----- Trees and houses -----
  function pine(seed, tall) {
    const h = tall ? 40 : 32, w = tall ? 28 : 24, m = w / 2;
    const [d, mid, li] = [["#1f4a4c", "#2c6660", "#3f8273"], ["#234f45", "#32705a", "#4a8d6c"], ["#1d4257", "#2a5d6e", "#3c7a86"]][seed % 3];
    return make(w, h, p => {
      p.r("#5a3a2e", m - 2, h - 6, 4, 5).r("#7b5140", m - 2, h - 6, 1, 5);
      const tiers = tall ? 4 : 3;
      for (let i = tiers - 1; i >= 0; i--) {
        const top = 1 + i * (h - 12) / (tiers + .6), half = 5 + (i + 1) * (m - 6) / tiers, bot = top + 11 + i;
        p.tri(d, m, top, m - half, bot, m + half, bot);
        p.tri(mid, m - 1, top, m - half + 1, bot - 1, m + half * .35, bot - 1);
        p.tri("#eef3ff", m, top, m - half * .62, top + (bot - top) * .62, m + half * .42, top + (bot - top) * .45);
        p.tri(mid, m, top + 5, m - half * .7, bot - 1, m + half * .3, bot - 1);
        p.r(li, m - half * .5, bot - 3, 2, 1).r(li, m - 1, bot - 4, 2, 1).r("#eef3ff", m - half + 1, bot - 1, 3, 1).r("#c3d0ef", m + half - 4, bot - 1, 3, 1);
      }
    });
  }
  function bigTree(frame) {
    return make(64, 92, p => {
      p.r("#5a3a2e", 28, 80, 8, 10).r("#7b5140", 28, 80, 2, 10);
      for (let i = 4; i >= 0; i--) {
        const top = 8 + i * 13, half = 12 + i * 4.4, bot = top + 22;
        p.tri("#1f4a4c", 32, top, 32 - half, bot, 32 + half, bot).tri("#2c6660", 30, top, 34 - half, bot - 1, 32 + half * .4, bot - 1);
        p.tri("#3f8273", 28, top + 8, 36 - half, bot - 2, 30, bot - 2);
        p.r("#eef3ff", 32 - half + 1, bot - 1, 7, 1).r("#c3d0ef", 32 + half - 8, bot - 1, 6, 1);
      }
      const cols = ["#ffd166", "#ff6b5e", "#7fd8ff", "#ffffff"];
      for (let i = 0; i < 26; i++) {
        const y = 22 + i * 2.2, half = (y - 14) * .36, x = 32 + Math.sin(i * 1.9) * half;
        p.r(cols[(i + frame) % 4], x - 1, y, 2, 2);
      }
      p.tri("#ffd166", 32, 0, 28, 9, 36, 9).tri("#ffd166", 25, 4, 39, 4, 32, 9).tri("#ffd166", 28, 7, 33, 8, 27, 13).tri("#ffd166", 36, 7, 31, 8, 37, 13).r("#fff6dc", 31, 4, 2, 4);
    });
  }
  function house(roof, wall) {
    const rd = shade(roof, -.25), wd = shade(wall, -.18);
    return make(72, 70, p => {
      p.r("#8a5a4a", 50, 6, 9, 16).r("#eef3ff", 49, 4, 11, 4);
      p.r(wall, 8, 34, 56, 34).r(wd, 8, 34, 56, 5).r(wd, 8, 64, 56, 4);
      for (let y = 44; y < 64; y += 6) p.r(wd, 8, y, 56, 1);
      p.tri(roof, 36, 4, 2, 38, 70, 38).tri(rd, 36, 4, 50, 38, 70, 38);
      for (let i = 0; i < 4; i++) p.r(rd, 28 - i * 6, 18 + i * 6, 16 + i * 10, 1);
      p.tri("#eef3ff", 36, 3, 14, 26, 32, 17).tri("#dbe5fa", 36, 3, 54, 24, 38, 16).r("#eef3ff", 2, 36, 68, 3).r("#c3d0ef", 2, 38, 68, 1);
      for (const x of [6, 17, 30, 47, 60]) p.r("#eef3ff", x, 39, 3, 2);
      p.r("#5a3a2e", 29, 46, 14, 22).r("#8a5a3c", 31, 48, 10, 20).r("#ffd166", 38, 58, 2, 2).disc("#3d7a5c", 36, 53, 3).r("#ff6b5e", 35, 55, 2, 1);
      for (const x of [13, 48]) p.r("#fff6dc", x, 45, 12, 13).r("#ffcf5c", x + 1, 46, 10, 11).r("#fff0b0", x + 1, 46, 5, 5).r("#8a5a3c", x + 5, 46, 1, 11).r("#8a5a3c", x + 1, 51, 10, 1).r("#eef3ff", x - 1, 57, 14, 2);
    });
  }

  // ----- Small things -----
  const sign = () => make(20, 22, p => p.r("#6d4632", 9, 12, 3, 9).r("#b57f4d", 2, 3, 16, 10).r("#d39b62", 2, 3, 16, 2).r("#6d4632", 5, 7, 9, 1).r("#6d4632", 5, 9, 7, 1).r("#eef3ff", 2, 2, 16, 2));
  const lantern = () => make(12, 30, p => p.r("#3d3558", 5, 12, 2, 16).r("#3d3558", 3, 27, 6, 2).r("#3d3558", 2, 3, 8, 11).r("#ffcf5c", 3, 5, 6, 7).r("#fff6dc", 4, 6, 3, 4).r("#eef3ff", 2, 2, 8, 2));
  const rock = () => make(20, 16, p => p.disc("#8792b8", 10, 9, 8, 5).disc("#a7b2d4", 8, 8, 5, 3).r("#eef3ff", 4, 3, 11, 3).r("#eef3ff", 6, 2, 7, 1));
  const fence = () => make(18, 16, p => p.r("#8a5a3c", 1, 7, 16, 2).r("#8a5a3c", 1, 11, 16, 2).r("#a8734c", 3, 4, 3, 11).r("#a8734c", 12, 4, 3, 11).r("#eef3ff", 3, 3, 3, 2).r("#eef3ff", 12, 3, 3, 2));
  function chest(open, gold) {
    const a = gold ? "#d9484a" : "#a8693d", b = gold ? "#a92f45" : "#7f4a2f", t = gold ? "#ffd166" : "#c7cfe8";
    return make(26, 26, p => {
      if (open) p.r(b, 3, 2, 20, 9).r("#3a2130", 5, 4, 16, 7).r(t, 3, 2, 2, 9).r(t, 21, 2, 2, 9);
      else p.r(a, 3, 7, 20, 7).r(shade(a, .2), 4, 6, 18, 2).r(t, 5, 6, 2, 8).r(t, 19, 6, 2, 8);
      p.r(a, 3, 13, 20, 11).r(b, 3, 21, 20, 3).r(b, 3, 13, 20, 1).r(t, 5, 13, 2, 11).r(t, 19, 13, 2, 11);
      if (!open) p.r(t, 11, 12, 4, 5).r(INK, 12, 14, 2, 2);
    });
  }
  // ----- Characters -----
  const cat = f => make(24, 20, p => {
    const o = "#f0a24e", d = "#c9772f";
    p.r(o, 3, 6 - f, 2, 9).r(d, 3, 5 - f, 2, 3).r(o, 4, 10, 12, 7).r(d, 7, 10, 2, 4).r(d, 11, 10, 2, 4).r(o, 5, 16, 2, 3).r(o, 13, 16, 2, 3);
    p.r(o, 12, 5, 10, 8).r(o, 12, 2, 3, 4).r(o, 19, 2, 3, 4).r("#ff9d9d", 13, 4, 1, 1).r("#ff9d9d", 20, 4, 1, 1).r(INK, 14, 8, 1, 2).r(INK, 19, 8, 1, 2).r("#fff6dc", 15, 10, 4, 3).r("#ff7a7a", 16, 10, 2, 1);
  });
  const turtle = f => make(30, 22, p => {
    const o = "#8cc56b", d = "#5f9a4c";
    p.r(d, 2, 16, 4, 2).r(o, 6, 17, 4, 4).r(o, 16, 17, 4, 4).r(d, 6, 20, 4, 1).r(d, 16, 20, 4, 1);
    p.disc("#7a5236", 12, 12, 9, 7).r("#5d3c28", 3, 16, 18, 2).disc("#a3744a", 11, 10, 6, 4).r("#5d3c28", 8, 7, 1, 8).r("#5d3c28", 14, 7, 1, 8).r("#5d3c28", 5, 11, 14, 1).r("#eef3ff", 7, 5, 9, 1);
    p.r(o, 20, 12 - f, 4, 5).r(o, 21, 7 - f, 7, 7).r(INK, 25, 9 - f, 1, 2).r("#f09a86", 23, 11 - f, 2, 1).r(d, 25, 12 - f, 3, 1).r(C.beanieColor, 20, 14 - f, 4, 2);
  });
  const dog = (f, hat) => make(46, 40, (p, g) => { g.save(); g.translate(0, 6);        // sitting, fishing rod in the mouth
    const o = "#d9a05b", d = "#a86f3a", w = "#fff3dc";
    p.r(o, 3, 21 - f * 3, 3, 5).r(o, 4, 24, 5, 3).r(w, 3, 20 - f * 3, 3, 2);
    p.disc(o, 13, 25, 7, 6).disc(o, 16, 20, 6, 9).disc(d, 12, 26, 4, 3).r(w, 19, 17, 3, 9);
    p.r(o, 18, 21, 5, 10).r(w, 18, 30, 6, 2).r(w, 10, 30, 7, 2);
    p.disc(o, 18, 10, 8, 7).r(w, 21, 9, 8, 5).r(o, 21, 8, 6, 2).r(INK, 28, 8, 2, 3).r(d, 10, 6, 4, 9).r(d, 11, 14, 3, 2);
    p.r("#fff", 20, 6, 3, 3).r(INK, 21, 6, 2, 3).r("#f09a86", 18, 11, 2, 1).r("#ff6b5e", 12, 16, 11, 2).r("#ffd166", 19, 18, 2, 2);
    p.r(INK, 23, 13, 6, 1);
    for (let i = 0; i < 18; i++) p.r(i < 5 ? "#6d4632" : "#b57f4d", 22 + i, 14 + f - i * .75, 2, i < 5 ? 2 : 1);
    p.r("#dfe8ff", 40, 2 + f, 1, 26 - f).r("#ff6b5e", 39, 25 + f, 3, 2);
    if (hat) beanie(p, 10, 0, 15);
    g.restore();
  });
  const snowman = f => make(30, 38, p => {
    p.disc("#eef3ff", 15, 28, 11, 8).disc("#c3d0ef", 18, 31, 7, 4).disc("#eef3ff", 14, 28, 9, 6).disc("#eef3ff", 15, 15, 8, 7).disc("#c3d0ef", 19, 18, 3, 3).disc("#eef3ff", 14, 14, 7, 6);
    p.r("#6d4632", 1, 20 - f, 6, 1).r("#6d4632", 24, 20 + f, 5, 1).r("#6d4632", 1, 18 - f, 1, 2).r("#6d4632", 28, 18 + f, 1, 2);
    p.r("#39406b", 9, 2, 12, 7).r("#ff6b5e", 9, 7, 12, 2).r("#39406b", 6, 9, 18, 2).r(INK, 11, 13, 2, 2).r(INK, 17, 13, 2, 2).r("#ff9d3b", 14, 15, 6, 2).r(INK, 14, 19, 3, 1).r("#5fae7a", 9, 20, 12, 3).r("#5fae7a", 18, 22, 3, 6).r(INK, 14, 26, 2, 2).r(INK, 14, 30, 2, 2);
  });
  const hole = () => make(22, 12, p => p.disc("#eef6ff", 11, 6, 10, 5).disc("#2f5f94", 11, 6, 8, 3).r("#6fa8d8", 6, 5, 4, 1), null);

  // ----- Bag pictures and the sound button -----
  const sock = () => make(16, 16, p => p.r("#7fbf6a", 5, 2, 5, 9).r("#7fbf6a", 5, 8, 9, 5).r("#e8f5d8", 5, 2, 5, 2).r("#4f8a45", 5, 6, 5, 1).r("#4f8a45", 11, 9, 3, 4).r("#d97b6c", 7, 10, 2, 2));
  const key = () => make(16, 16, p => p.disc("#ffd166", 5, 8, 4, 4).disc(INK, 5, 8, 1.4, 1.4).r("#ffd166", 8, 7, 7, 2).r("#ffd166", 11, 9, 2, 3).r("#ffd166", 14, 9, 1, 2).r("#fff6dc", 3, 5, 2, 1));
  const speaker = on => make(16, 16, p => {
    p.r("#fff6dc", 2, 6, 3, 4).tri("#fff6dc", 9, 2, 9, 14, 3, 8);
    if (on) p.r("#ffd166", 11, 6, 1, 4).r("#ffd166", 13, 4, 1, 8); else for (let i = 0; i < 5; i++) p.r("#ff6b5e", 11 + i * .9, 5 + i, 1, 1).r("#ff6b5e", 14.6 - i * .9, 5 + i, 1, 1);
  }, null);

  // ----- Aaron, close up, in the chest -----
  const raw = canvas(96, 100), cut = canvas(96, 100);
  const locks = Array.from({ length: 19 }, (_, i) => {
    const r = n => { const v = Math.sin(i * 91.7 + n * 47.3) * 9999; return v - Math.floor(v); };
    return { a: Math.PI * (1.07 - i / 18 * 1.14) + (r(1) - .5) * .3, len: 27 + r(2) * 12, w: .2 + r(3) * .08, bend: (r(4) - .5) * .9, i };
  });
  function brother(out, t, talking, rise = 1) {
    const L = C.brotherLook, g = raw.getContext("2d"), p = pen(g);
    g.clearRect(0, 0, 96, 100);
    const dy = Math.round((1 - rise) * 82 + (rise < 1 ? 0 : Math.round(Math.sin(t * 2.2) * .6))), cx = 48, cy = 40 + dy;
    const hD = shade(L.hair, -.28), hL = shade(L.hair, .24), sD = shade(L.skin, -.14), hoD = shade(L.shirt, -.22);
    const at = (a, r) => [cx + Math.cos(a) * r, cy - 4 - Math.sin(a) * r];
    const spike = (c, a, len, w, bend) => { const [x1, y1] = at(a - w, 13), [x2, y2] = at(a + w, 13), [x3, y3] = at(a + bend * .5, len); p.tri(c, x1, y1, x2, y2, x3, y3); };
    // back hair
    for (const l of locks) spike(l.i % 3 ? L.hair : hD, l.a, l.len * L.mess, l.w, l.bend);
    p.disc(L.hair, cx, cy - 6, 17, 15);
    for (const l of locks) if (l.i % 3 === 1) spike(hL, l.a, l.len * L.mess * .78, l.w * .32, l.bend);
    // long hair falling down the back
    if (L.longHair) for (const [x, w, len, k] of [[-22, 9, 36, 1], [-17, 9, 41, 2], [9, 9, 40, 3], [15, 9, 34, 4]]) {
            p.r(k % 2 ? L.hair : hD, cx + x, cy - 6, w, len - 8).tri(k % 2 ? L.hair : hD, cx + x, cy + len - 14, cx + x + w, cy + len - 14, cx + x + (k < 3 ? -3 : w + 3), cy + len);
      p.r(hL, cx + x + 3, cy + 6 + k * 2, 1, 12);
    }
    // body: T-shirt with a swirl
    p.r(sD, cx - 5, cy + 12, 10, 9).disc(L.shirt, cx, cy + 32, 25, 14).r(L.shirt, cx - 17, cy + 32, 34, 30).r(hoD, cx - 18, cy + 34, 1, 26).r(hoD, cx + 17, cy + 34, 1, 26);
    p.r(L.skin, cx - 25, cy + 38, 7, 24).r("#26233a", cx - 25, cy + 37, 7, 2);
    p.disc("#26233a", cx, cy + 19, 9, 4).disc(L.skin, cx, cy + 17, 7, 4);
    if (L.shirtSwirl) {
      p.disc("#fff6dc", cx, cy + 36, 10, 10);
      for (let q = 0; q < 15.5; q += .08) p.r("#d92f2f", cx + Math.cos(q) * q * .55 - 1, cy + 36 + Math.sin(q) * q * .55 - 1, 2, 2);
    }
    // long locks in front of the shoulders
    if (L.longHair) p.tri(L.hair, cx - 19, cy + 4, cx - 12, cy + 4, cx - 16, cy + 33).tri(L.hair, cx + 12, cy + 4, cx + 19, cy + 4, cx + 18, cy + 30).tri(L.hair, cx + 13, cy + 8, cx + 18, cy + 8, cx + 12, cy + 25);
    // one arm up, gently rubbing the back of his head
    const rub = rise < 1 ? 0 : Math.sin(t * 5) * 2, limb = (c, x1, y1, x2, y2, w) => { for (let q = 0; q <= 1; q += .04) p.disc(c, x1 + (x2 - x1) * q, y1 + (y2 - y1) * q, w); };
    const ex = cx + 36, ey = cy + 13 + rub * .4, hx = cx + 20, hy = cy - 10 + rub;
    limb(INK, cx + 20, cy + 32, ex, ey, 5); limb(INK, ex, ey, hx, hy, 5);
    limb(L.skin, cx + 20, cy + 32, ex, ey, 4); limb(sD, ex + 1, ey + 1, hx + 2, hy + 1, 4); limb(L.skin, ex, ey, hx, hy, 3.4);
    limb(L.shirt, cx + 17, cy + 32, cx + 26, cy + 25, 6); limb("#26233a", cx + 25, cy + 20, cx + 31, cy + 26, 1);
    p.disc(INK, hx - 1, hy - 1, 7, 6).disc(L.skin, hx - 1, hy - 1, 6, 5).r(sD, hx - 6, hy - 3, 5, 1).r(sD, hx - 7, hy, 5, 1).r(sD, hx - 6, hy + 2, 4, 1);
    // face
    p.r(L.skin, cx - 13, cy - 8, 26, 17).disc(L.skin, cx, cy + 7, 12, 8).r(L.skin, cx - 16, cy - 1, 4, 7).r(sD, cx - 15, cy + 1, 2, 3).r(L.skin, cx + 12, cy - 1, 4, 7).r(sD, cx + 13, cy + 1, 2, 3);
    if (L.beard === "full") p.r(hD, cx - 13, cy + 5, 3, 5).r(hD, cx + 10, cy + 5, 3, 5).disc(hD, cx, cy + 12, 10, 5).r(L.skin, cx - 5, cy + 7, 10, 4);
    if (L.beard === "light") {           // young beard: a thin moustache and a few hairs on the chin
      const fuzz = "#a27a68", soft = "#c99a7e";
      p.r(fuzz, cx - 5, cy + 6, 4, 1).r(fuzz, cx + 2, cy + 6, 4, 1).r(soft, cx - 6, cy + 7, 1, 1).r(soft, cx + 6, cy + 7, 1, 1);
      p.r(fuzz, cx - 2, cy + 14, 5, 1).r(soft, cx - 4, cy + 13, 2, 1).r(soft, cx + 3, cy + 13, 2, 1).r(soft, cx - 11, cy + 8, 1, 3).r(soft, cx + 11, cy + 8, 1, 3).r(soft, cx - 9, cy + 11, 1, 1).r(soft, cx + 9, cy + 11, 1, 1);
    }
    p.r("#f09a86", cx - 11, cy + 5, 4, 2).r("#f09a86", cx + 7, cy + 5, 4, 2).r(sD, cx - 1, cy + 3, 3, 2);
    const blink = t % 3.4 < .13;
    for (const x of [cx - 8, cx + 4]) {
      if (blink) p.r(L.eyes, x, cy + 2, 4, 1); else p.r("#fff", x - 1, cy - 2, 6, 6).r(L.eyes, x, cy - 2, 4, 6).r("#fff", x + 1, cy - 1, 1, 2);
    }
    p.r(hD, cx - 10, cy - 6, 7, 2).r(hD, cx + 4, cy - 7, 7, 2);
    if (L.glasses) for (const x of [cx - 11, cx + 2]) p.r(INK, x, cy - 4, 10, 1).r(INK, x, cy + 5, 10, 1).r(INK, x, cy - 4, 1, 10).r(INK, x + 9, cy - 4, 1, 10);
    if (L.glasses) p.r(INK, cx - 2, cy, 4, 1);
    const m = talking ? Math.floor(t * 11) % 3 : 0;
    if (m) p.r("#7c2439", cx - 3, cy + 8, 7, m * 2).r("#ff8b7d", cx - 1, cy + 7 + m * 2, 3, 1);
    else p.r("#7c2439", cx - 6, cy + 8, 13, 1).r("#fff", cx - 5, cy + 9, 11, 1).r("#7c2439", cx - 5, cy + 10, 11, 1).r("#7c2439", cx - 3, cy + 11, 7, 1).r("#7c2439", cx - 7, cy + 7, 1, 1).r("#7c2439", cx + 7, cy + 7, 1, 1);     // a proper smile
    // fringe, in several wrong directions
    p.tri(L.hair, cx - 16, cy - 15, cx - 3, cy - 13, cx - 14, cy + 1).tri(L.hair, cx - 9, cy - 16, cx + 5, cy - 14, cx - 4, cy - 3);
    p.tri(L.hair, cx, cy - 16, cx + 13, cy - 14, cx + 6, cy - 5).tri(L.hair, cx + 6, cy - 16, cx + 17, cy - 10, cx + 15, cy + 1).tri(hL, cx - 8, cy - 15, cx - 3, cy - 14, cx - 4, cy - 6);
    // a leaf that got stuck
    p.disc("#7fbf6a", cx + 15, cy - 20, 4, 2).r("#4f8a45", cx + 12, cy - 20, 7, 1);
    // chest rim and hands, always in front
    g.clearRect(0, 86, 96, 14);
    p.r("#d9484a", 8, 86, 80, 14).r("#ef6a5e", 8, 86, 80, 3).r("#a92f45", 8, 95, 80, 1).r("#ffd166", 14, 86, 6, 14).r("#ffd166", 76, 86, 6, 14).r("#ffd166", 42, 89, 12, 11).r(INK, 46, 93, 4, 5);
    if (rise > .8) for (const x of [22]) p.r(L.skin, x, 82, 10, 7).r(sD, x + 3, 85, 1, 4).r(sD, x + 6, 85, 1, 4);
    outlined(raw, INK, cut);
    const o = out.getContext("2d"); o.clearRect(0, 0, 96, 100); o.drawImage(cut, 0, 0);
  }

  return { INK, shade, pen, canvas, make, sister, pine, bigTree, house, sign, lantern, rock, fence, chest, cat, turtle, dog, snowman, hole, sock, key, speaker, brother };
})();
