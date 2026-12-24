/* The world: 60 x 54 tiles of 16 pixels. */
const World = (() => {
  const T = 16, W = 60, H = 54;
  const SNOW = 0, PATH = 1, ICE = 2, MOSS = 3, COBBLE = 4, CLIFF = 5, STAIRS = 6;
  const ground = new Uint8Array(W * H), solid = new Uint8Array(W * H).fill(1);
  const trees = new Uint8Array(W * H).fill(1);
  const things = [], lights = [];
  const i = (x, y) => y * W + x;
  let s = 20261224;
  const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  const hash = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

  const each = (x0, y0, x1, y1, f) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) f(x, y); };
  const clear = (x, y) => { trees[i(x, y)] = 0; solid[i(x, y)] = 0; };
  const block = (x, y, w = 1, h = 1) => each(x, y, x + w - 1, y + h - 1, (a, b) => solid[i(a, b)] = 1);
  const oval = (cx, cy, rx, ry, f) => each(Math.floor(cx - rx), Math.floor(cy - ry), Math.ceil(cx + rx), Math.ceil(cy + ry), (x, y) => {
    if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && x > 0 && y > 0 && x < W - 1 && y < H - 1) f(x, y);
  });
  // x, y is the tile; the picture stands on the bottom of that tile
  const add = (kind, x, y, more = {}) => { const o = { kind, x: x * T + 8, y: y * T + 14, ...more }; things.push(o); if (o.solid !== false) block(x, y); return o; };
  const lamp = (x, y) => { add("lantern", x, y); lights.push({ x: x * T + 8, y: y * T - 6, r: 46 }); };

  // ---- clearings ----
  oval(30, 38, 11, 9, clear);                                   // village
  each(19, 37, 22, 40, clear);                                  // way to the forest
  each(39, 36, 44, 40, clear);                                  // way to the lake
  oval(50, 38, 8.6, 8.6, clear);                                // lake shore
  each(27, 22, 33, 31, clear);                                  // way to the hill
  oval(30, 17, 11, 5, clear);                                   // lower hill
  oval(30, 7, 8, 5, clear);                                     // hilltop
  each(27, 10, 33, 13, clear);

  // ---- forest maze: 6 x 7 rooms, paths are two tiles wide ----
  const mx = 0, my = 25, mw = 6, mh = 7, seen = new Set();
  each(mx, my, mx + mw * 3, my + mh * 3, (x, y) => { trees[i(x, y)] = 1; solid[i(x, y)] = 1; ground[i(x, y)] = MOSS; });
  const room = (cx, cy) => each(mx + cx * 3 + 1, my + cy * 3 + 1, mx + cx * 3 + 2, my + cy * 3 + 2, clear);
  const depth = {}, exits = {};
  (function dig(cx, cy, d) {
    const k = cx + "," + cy; seen.add(k); depth[k] = d; exits[k] = exits[k] || 0; room(cx, cy);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]].map(v => [rnd(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1])) {
      const nx = cx + dx, ny = cy + dy;
      if (nx < 0 || ny < 0 || nx >= mw || ny >= mh || seen.has(nx + "," + ny)) continue;
      exits[k]++;
      const ax = mx + cx * 3 + 1 + (dx > 0 ? 2 : dx < 0 ? -1 : 0), ay = my + cy * 3 + 1 + (dy > 0 ? 2 : dy < 0 ? -1 : 0);
      each(ax, ay, ax + (dx ? 0 : 1), ay + (dy ? 0 : 1), clear);
      dig(nx, ny, d + 1);
    }
  })(5, 4, 0);
  each(18, 38, 19, 39, clear);
  const ends = Object.keys(exits).filter(k => exits[k] === 0).sort((a, b) => depth[b] - depth[a]).map(k => k.split(",").map(Number));
  const spot = n => [mx + ends[n][0] * 3 + 1, my + ends[n][1] * 3 + 1];

  // ---- ground ----
  each(20, 38, 45, 39, (x, y) => ground[i(x, y)] = PATH);
  each(29, 13, 31, 37, (x, y) => ground[i(x, y)] = PATH);
  each(30, 8, 30, 12, (x, y) => ground[i(x, y)] = PATH);
  oval(30, 38, 5, 4, (x, y) => ground[i(x, y)] = COBBLE);
  oval(50.5, 38, 6.8, 6.6, (x, y) => ground[i(x, y)] = ICE);
  oval(50, 37, 1.6, 1.6, (x, y) => ground[i(x, y)] = SNOW);     // small island
  for (const [x0, x1, y] of [[18, 42, 21], [21, 39, 11]]) each(x0, y, x1, y + 1, (x, b) => {
    const st = x >= 29 && x <= 31;
    trees[i(x, b)] = 0; ground[i(x, b)] = st ? STAIRS : CLIFF; solid[i(x, b)] = st ? 0 : 1;
  });

  // ---- village ----
  const home = (x, y, roof, wall, who) => { things.push({ kind: "house", x: x * T, y: y * T + 14, roof, wall, act: "house", who, reach: 20 }); block(x - 2, y - 1, 4, 2); lights.push({ x: x * T - 17, y: y * T, r: 34 }, { x: x * T + 18, y: y * T, r: 34 }); };
  home(25, 34, "#d9574a", "#f1dcb8", "sister");
  home(36, 34, "#4c7fb8", "#e8d3c0", "brother");
  home(24, 43, "#7a5aa6", "#f1dcb8", "other");
  home(37, 43, "#3f8a78", "#e8d3c0", "other");
  things.push({ kind: "bigTree", x: 30 * T + 8, y: 38 * T + 8, act: "tree", reach: 22 }); block(30, 37); block(30, 38);
  lights.push({ x: 30 * T + 8, y: 35 * T, r: 70 });
  add("sign", 32, 41, { act: "sign", text: "welcome" });
  add("sign", 21, 37, { act: "sign", text: "forest" });
  add("sign", 41, 37, { act: "sign", text: "lake" });
  add("sign", 32, 24, { act: "sign", text: "hill" });
  add("cat", 27, 41, { act: "cat" });
  for (const [x, y] of [[26, 37], [34, 37], [28, 44], [33, 44], [28, 30], [32, 28], [28, 24]]) lamp(x, y);
  for (const x of [21, 22]) add("fence", x, 41);
  for (const x of [39, 40]) add("fence", x, 41);

  // ---- forest ----
  { const [x, y] = spot(0); add("chest", x, y, { act: "forestChest" }); lights.push({ x: x * T + 8, y: y * T + 4, r: 40 }); }
  { const [x, y] = spot(1); add("turtle", x, y, { act: "turtle" }); block(x, y + 1); lights.push({ x: x * T + 8, y: y * T, r: 34 }); }
  if (ends[2]) { const [x, y] = spot(2); add("sign", x, y, { act: "sign", text: "deadEnd" }); }
  lights.push({ x: 18 * T, y: 39 * T, r: 40 });

  // ---- lake ----
  add("chest", 50, 37, { act: "lakeChest" }); lights.push({ x: 50 * T + 8, y: 37 * T + 4, r: 36 });
  add("dog", 53, 42, { act: "dog", reach: 12 }); block(52, 42); add("hole", 54, 42, { flat: true });
  lamp(44, 35); lamp(46, 44); lamp(55, 32); add("rock", 57, 39); add("rock", 48, 31);

  // ---- hill ----
  add("snowman", 26, 17, { act: "snowman" }); add("rock", 36, 16); add("rock", 22, 17);
  for (const [x, y] of [[27, 23], [33, 23], [27, 14], [33, 14], [27, 6], [33, 6]]) if (!solid[i(x, y)]) lamp(x, y);
  add("chest", 30, 5, { act: "lastChest", gold: true }); lights.push({ x: 30 * T + 8, y: 5 * T + 4, r: 60 });
  add("sign", 32, 8, { act: "sign", text: "lastChest" });

  each(0, 0, W - 1, H - 1, (x, y) => {
    if (trees[i(x, y)]) things.push({ kind: "pine", v: Math.floor(hash(x, y) * 3), tall: ground[i(x, y)] !== MOSS && hash(y, x) > .5, x: x * T + 8 + (ground[i(x, y)] === MOSS ? 0 : Math.round(hash(x + 7, y) * 4 - 2)), y: y * T + 14 });
  });

  // ---- paint the ground once, pixel by pixel, with wobbly edges ----
  function paint() {
    const c = Art.canvas(W * T, H * T), g = c.getContext("2d"), img = g.createImageData(c.width, c.height), d = new Uint32Array(img.data.buffer);
    const rgb = h => { const n = parseInt(h.slice(1), 16); return (255 << 24 | (n & 255) << 16 | (n >> 8 & 255) << 8 | n >> 16) >>> 0; };
    const P = {}; const col = h => P[h] ?? (P[h] = rgb(h));
    const smooth = (x, y, o) => { const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, f = t => t * t * (3 - 2 * t), h = (q, w) => hash(q + o, w - o);
      return (h(a, b) * (1 - f(u)) + h(a + 1, b) * f(u)) * (1 - f(v)) + (h(a, b + 1) * (1 - f(u)) + h(a + 1, b + 1) * f(u)) * f(v); };
    const cw = W * T, ch = H * T, kind = new Uint8Array(cw * ch);
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
      let k = ground[i(x >> 4, y >> 4)];
      if (k !== CLIFF && k !== STAIRS) {
        const a = x + (smooth(x / 9, y / 9, 3) - .5) * 14, b = y + (smooth(x / 9, y / 9, 71) - .5) * 14;
        const n = ground[i(Math.max(0, Math.min(W - 1, Math.floor(a / 16))), Math.max(0, Math.min(H - 1, Math.floor(b / 16))))];
        if (n < CLIFF) k = n;
      }
      kind[y * cw + x] = k;
    }
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
      const k = kind[y * cw + x], h = hash(x, y), up = y > 1 ? kind[(y - 2) * cw + x] : k, dn = y < ch - 2 ? kind[(y + 2) * cw + x] : k, big = smooth(x / 22, y / 16, 9);
      let c1;
      if (k === SNOW) c1 = h > .994 ? "#ffffff" : h < .006 ? "#c3d0ef" : big > .66 ? "#f3f7ff" : big < .3 ? "#d8e3f8" : "#e6eefc";
      else if (k === PATH) c1 = up !== k ? "#a99a9c" : h > .97 ? "#e2d3c0" : h < .05 ? "#b7a596" : big > .6 ? "#d3c2ae" : "#c9b7a5";
      else if (k === MOSS) c1 = h > .985 ? "#eef3ff" : h < .06 ? "#8ea9b5" : big > .55 ? "#c4d3e6" : "#aabfce";
      else if (k === ICE) {
        const streak = ((x + y * 2 + Math.floor(big * 30)) % 71) < 2 && smooth(x / 14, y / 14, 5) > .5;
        c1 = up !== k ? "#6f9fd0" : dn !== k ? "#dff4ff" : streak ? "#e9f9ff" : big > .62 ? "#a9dcf5" : big < .32 ? "#86c2e8" : "#97cfee";
      } else if (k === COBBLE) {
        const ry = y >> 3, ox = (x + (ry & 1) * 5) % 10, e = ox === 0 || (y & 7) === 0, t = hash((x + (ry & 1) * 5) / 10 | 0, ry);
        c1 = e ? "#8f8aa8" : (y & 7) === 1 ? "#cfcbe0" : t > .7 ? "#b9b4cf" : t > .35 ? "#adA8c4".toLowerCase() : "#a19cba";
      } else if (k === CLIFF) {
        const yy = (y >> 4) > 0 && ground[i(x >> 4, (y >> 4) - 1)] === CLIFF ? (y & 15) + 16 : y & 15, edge = 5 + smooth(x / 5, 1, 2) * 5;
        const bx = (x + ((yy >> 3) & 1) * 9) % 18;
        c1 = yy < edge ? "#f3f7ff" : yy < edge + 2 ? "#c3d0ef" : yy > 29 ? "#4d5078" : bx === 0 || (yy & 7) === 0 ? "#565a86" : (yy & 7) === 1 ? "#8b90ba" : hash(((x + ((yy >> 3) & 1) * 9) / 18) | 0, yy >> 3) > .5 ? "#737aa6" : "#696f9b";
      } else c1 = (y & 7) < 2 ? "#f3f7ff" : (y & 7) > 5 ? "#6d6a92" : (x + (y >> 3) * 7) % 23 === 0 ? "#8f8aa8" : "#b9b4cf";
      d[y * cw + x] = col(c1);
    }
    g.putImageData(img, 0, 0);
    const p = Art.pen(g);                     // little tufts and footprints-in-snow details
    each(1, 1, W - 2, H - 2, (x, y) => {
      if (trees[i(x, y)] || solid[i(x, y)] || ground[i(x, y)] !== SNOW) return;
      const h = hash(x * 3, y * 5), px = x * T + 4 + h * 6, py = y * T + 6;
      if (h > .8) p.r("#6f9a8c", px, py, 1, 3).r("#6f9a8c", px + 2, py - 1, 1, 4).r("#6f9a8c", px + 4, py, 1, 3);
      else if (h < .1) p.r("#c3d0ef", px, py, 6, 1).r("#fff", px, py - 1, 6, 1);
    });
    return c;
  }
  return { T, W, H, ground, solid, things, lights, paint, SNOW, PATH, ICE, MOSS, start: { x: 30 * T + 8, y: 42 * T + 8 },
    isSolid: (x, y) => { const a = Math.floor(x / T), b = Math.floor(y / T); return a < 0 || b < 0 || a >= W || b >= H || solid[i(a, b)] === 1; },
    at: (x, y) => ground[i(Math.floor(x / T), Math.floor(y / T))] };
})();
