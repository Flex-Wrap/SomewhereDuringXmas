(() => {
  const C = window.CONTENT, $ = id => document.getElementById(id);
  const fill = s => s.replace(/\{sister\}/g, C.sister).replace(/\{brother\}/g, C.brother);
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const { T, things, lights } = World;

  // ---------- saved progress (only in this browser) ----------
  const KEY = "pixel-world-v2";
  let save = { sock: false, key: false, forest: false, lake: false, met: false, sneezing: false, cat: 0,
    dog: false, joke: false, dogAfterJoke: false, beanie: false, asked: false };
  try { save = { ...save, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch {}
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch {} };

  // ---------- pictures ----------
  const dirs = ["down", "up", "left", "right"], walk = {}, walkHat = {};
  for (const d of dirs) { walk[d] = [0, 1, 2, 3].map(f => Art.sister(d, f, false)); walkHat[d] = [0, 1, 2, 3].map(f => Art.sister(d, f, true)); }
  const pines = [0, 1, 2].map(v => [Art.pine(v, false), Art.pine(v, true)]);
  const two = f => [f(0), f(1)];
  const pics = { sign: Art.sign(), lantern: Art.lantern(), rock: Art.rock(), fence: Art.fence(), hole: Art.hole(),
    cat: two(Art.cat), turtle: two(Art.turtle), snowman: two(Art.snowman), dog: two(f => Art.dog(f, false)), dogHat: two(f => Art.dog(f, true)),
    bigTree: [0, 1, 2, 3].map(Art.bigTree), chest: [Art.chest(false, false), Art.chest(true, false)], gold: [Art.chest(false, true), Art.chest(true, true)] };
  for (const o of things) if (o.kind === "house") o.img = Art.house(o.roof, o.wall);
  const lastChest = things.find(o => o.act === "lastChest");
  const floor = World.paint();
  const isOpen = o => o.act === "forestChest" ? save.forest : o.act === "lakeChest" ? save.lake : !!o.open || save.met;
  let dogHat = false;
  function picture(o, t) {
    switch (o.kind) {
      case "pine": return pines[o.v][o.tall ? 1 : 0];
      case "house": return o.img;
      case "bigTree": return pics.bigTree[Math.floor(t * 1.6) % 4];
      case "chest": return (o.gold ? pics.gold : pics.chest)[isOpen(o) ? 1 : 0];
      case "dog": return (save.key || dogHat ? pics.dogHat : pics.dog)[Math.floor(t * 2.4) % 2];
      case "cat": case "turtle": case "snowman": return pics[o.kind][Math.floor(t * 1.7 + o.x) % 2];
      default: return pics[o.kind];
    }
  }

  // ---------- sound: made in the browser, no files ----------
  let audio, master, soundOn = true, beat = 0, nextBeat = 0;
  function tone(freq, when, len, type, vol) {
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, when); g.gain.exponentialRampToValueAtTime(.0001, when + len);
    o.connect(g).connect(master); o.start(when); o.stop(when + len);
  }
  const midi = n => 440 * 2 ** ((n - 69) / 12);
  const chords = [[48, 64, 67, 71], [45, 60, 64, 67], [41, 60, 65, 69], [43, 59, 62, 67]];
  const tune = [76, 0, 79, 0, 83, 0, 79, 76, 72, 0, 76, 0, 79, 0, 0, 0, 77, 0, 76, 0, 72, 0, 69, 0, 74, 0, 71, 0, 67, 0, 0, 0,
                76, 0, 79, 0, 84, 0, 83, 79, 76, 0, 72, 0, 76, 0, 0, 0, 77, 0, 81, 0, 79, 0, 77, 76, 74, 0, 0, 79, 0, 0, 0, 0];
  function wakeSound() {
    if (!audio) {
      const A = window.AudioContext || window.webkitAudioContext;
      if (!A) return;
      audio = new A(); master = audio.createGain(); master.gain.value = soundOn ? .5 : 0; master.connect(audio.destination);
      nextBeat = audio.currentTime + .1;
      setInterval(() => {
        if (audio.state !== "running" || document.hidden) return;
        if (nextBeat < audio.currentTime) nextBeat = audio.currentTime + .05;
        while (nextBeat < audio.currentTime + .3) {
          const c = chords[Math.floor(beat / 8) % 4], n = tune[beat % 64];
          if (beat % 8 === 0) tone(midi(c[0]), nextBeat, 1.6, "triangle", .13);
          if (beat % 2 === 0) tone(midi(c[1 + (beat / 2) % 3]), nextBeat, .5, "sine", .06);
          if (n) tone(midi(n), nextBeat, .6, "triangle", .06);
          beat++; nextBeat += .23;
        }
      }, 100);
    }
    if (audio.state !== "running") audio.resume().catch(() => {});
  }
  const sfx = (notes, gap = .08, type = "square", vol = .06) => { if (audio) notes.forEach((n, i) => tone(midi(n), audio.currentTime + i * gap, .16, type, vol)); };
  function drawSound() { $("sound").replaceChildren(Art.speaker(soundOn)); $("sound").setAttribute("aria-label", soundOn ? "Turn sound off" : "Turn sound on"); }
  $("sound").onclick = e => { soundOn = !soundOn; wakeSound(); if (master) master.gain.value = soundOn ? .5 : 0; drawSound(); e.currentTarget.blur(); };
  document.addEventListener("visibilitychange", () => { if (audio) document.hidden ? audio.suspend() : audio.resume().catch(() => {}); });

  // ---------- dialogue: name label, text that types itself, blips ----------
  let typing = null, next = null, talkingNow = false, busy = false;
  const voices = { cat: 79, turtle: 53, dog: 60, snowman: 57, brother: 62, none: 0 };
  function say(who, text, voice = "none") {
    text = fill(text);
    $("talk").hidden = false; $("box").hidden = false; $("who").textContent = who; $("choices").replaceChildren(); $("more").className = "";
    const shown = document.createElement("span"), rest = document.createElement("span");
    rest.className = "rest"; rest.textContent = text; $("line").replaceChildren(shown, rest);
    return new Promise(done => {
      let n = 0;
      const finish = () => { clearTimeout(typing.timer); typing = null; talkingNow = false; shown.textContent = text; rest.textContent = ""; $("more").className = "on"; next = () => { next = null; done(); }; };
      const tick = () => {
        n++; shown.textContent = text.slice(0, n); rest.textContent = text.slice(n);
        const ch = text[n - 1]; talkingNow = /[\p{L}\p{N}]/u.test(ch) || (talkingNow && ch === " ");
        if (audio && voices[voice] && n % 2 && /\p{L}/u.test(ch)) tone(midi(voices[voice] + ch.toLowerCase().charCodeAt(0) % 7), audio.currentTime, .07, "square", .045);
        if (n >= text.length) return finish();
        typing.timer = setTimeout(tick, /[.!?]/.test(ch) ? 260 : ch === "," ? 140 : 32);
      };
      typing = { finish, timer: setTimeout(tick, 60) };
    });
  }
  async function sayAll(who, lines, voice) { for (const l of lines) await say(who, l, voice); }
  async function ask(who, text, options, voice) {
    const said = say(who, text, voice);
    while (!next) await wait(30);            // the answers appear when the question has been typed
    next = null; $("more").className = "off";
    return new Promise(done => {
      $("choices").replaceChildren(...options.map((o, i) => {
        const b = document.createElement("button"); b.type = "button"; b.textContent = fill(o);
        b.onclick = () => { sfx([76, 81]); $("choices").replaceChildren(); done(i); };
        return b;
      }));
      $("choices").firstChild.focus({ preventScroll: true });
    });
  }
  function advance() { if (typing) typing.finish(); else if (next) { sfx([72], .05, "square", .03); next(); } }
  $("more").textContent = C.next;
  $("more").onpointerdown = e => e.preventDefault();      // keeps the keyboard focus where it was
  $("more").onclick = () => { wakeSound(); advance(); };
  function closeTalk() { $("talk").hidden = true; $("talk").className = ""; $("bust").hidden = true; $("card").hidden = true; }

  let toastTimer;
  function toast(text) { $("toast").textContent = fill(text); $("toast").className = "on"; clearTimeout(toastTimer); toastTimer = setTimeout(() => $("toast").className = "", 2800); }
  function drawBag() { $("bag").replaceChildren(...[save.sock && Art.sock(), save.key && !save.met && Art.key()].filter(Boolean)); }

  // ---------- what happens when she looks, talks or opens ----------
  const label = { sign: C.look, house: C.look, tree: C.look, forestChest: C.open, lakeChest: C.open, lastChest: C.open };
  const chat = (id, lines) => sayAll(C[id].name, lines, id);
  const doing = {
    sign: o => sayAll("", C.signs[o.text]),
    house: o => sayAll("", C.houses[o.who]),
    tree: () => sayAll("", C.tree),
    async cat() {                           // one line per visit, the last one repeats
      const lines = C.cat.visits;
      await chat("cat", [lines[Math.min(save.cat, lines.length - 1)]]);
      save.cat++; save.sneezing = C.sneezeTimes; store(); sneezeAt = now + .5;
    },
    async turtle() {
      if (save.beanie) return chat("turtle", C.turtle.wearing);
      if (save.key) return chat("turtle", C.turtle.gaveAway);
      if (!save.joke) await think(C.turtle.thought);
      if (!save.dogAfterJoke) { await chat("turtle", C.turtle.joke); save.joke = true; return store(); }
      await chat("turtle", C.turtle.beanie);
      save.beanie = true; store(); sfx([67, 71, 74, 79]); toast(C.gotBeanie);
    },
    snowman() {
      const S = C.snowman;
      return chat("snowman", save.key ? S.hasKey : save.beanie ? S.hasBeanie : save.dogAfterJoke ? S.turtleReady : save.joke && save.dog ? S.visitDog : save.dog ? S.findTurtle : S.start);
    },
    async dog() {
      save.sneezing = false; sneeze = 0; hideBubble();
      const D = C.dog;
      if (!save.dog) {                      // first meeting
        await think(D.thought); await chat("dog", D.hello);
        save.dog = true; save.dogAfterJoke = save.joke; return store();
      }
      if (save.key) { store(); return chat("dog", D.after); }
      if (!save.beanie) {
        await chat("dog", D.waiting);
        if (save.joke) save.dogAfterJoke = true;
        return store();
      }
      const lines = save.asked ? D.askAgain : D.beanie;
      await chat("dog", lines.slice(0, -1));
      const pick = await ask(D.name, lines[lines.length - 1], [D.give, D.keep], "dog");
      save.asked = true; store();
      if (pick === 1) return chat("dog", D.kept);
      save.beanie = false; dogHat = true; await chat("dog", D.given);
      save.key = true; store(); drawBag(); sfx([72, 76, 79, 84]); toast(C.gotKey);
    },
    async forestChest() {
      if (save.forest) return sayAll("", C.emptyChest);
      await say("", C.forestChest[0]);
      save.forest = save.sock = true; store(); drawBag(); sfx([67, 71, 74, 79]);
      await sayAll("", C.forestChest.slice(1)); toast(C.gotSock);
    },
    async lakeChest() {
      if (save.lake) return sayAll("", C.emptyChest);
      await say("", C.lakeChest[0]); save.lake = true; store(); sfx([67, 71, 74, 66], .12);
      await sayAll("", C.lakeChest.slice(1));
    },
    async lastChest(o) {
      if (!save.key) { shaking = .5; return sayAll("", C.lastChestLocked); }
      if (!save.met) {
        await say("", C.lastChestKey[0]); shaking = 99; rumble = setInterval(() => sfx([36 + Math.random() * 5], 0, "square", .07), 130);
        await sayAll("", C.lastChestKey.slice(1));
        $("talk").hidden = true; await wait(900); clearInterval(rumble); shaking = 0; o.open = true;
        sfx([60, 64, 67, 72, 76, 79, 84], .07); burst(o.x, o.y - 14); flash = 1; await wait(650);
      }
      await finale();
    }
  };
  // ---------- bubbles over Lau's head, and the sneezing ----------
  let sneezeAt = 0, sneeze = 0, bubbleEnd = 0;
  function bubble(text, kind, seconds) { const b = $("bubble"); b.textContent = fill(text); b.className = kind; b.hidden = false; bubbleEnd = now + seconds; }
  function hideBubble() { bubbleEnd = 0; $("bubble").hidden = true; }
  async function think(text) {
    bubble(text, "think", 60); sfx([79, 84, 88], .07, "triangle", .1);
    await Promise.race([wait(2200), new Promise(r => next = r)]);
    next = null; hideBubble();
  }
  function achoo() {
    sneeze = .5; bubble(C.sneeze, "sneeze", 1);
    const side = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[me.dir];
    if (!busy) { me.vx -= side[0] * 70; me.vy -= side[1] * 70; }      // a tiny push backwards, funnier on the ice
    if (!calm) for (let i = 0; i < 12; i++) bits.push({ x: me.x + side[0] * 6, y: me.y - 12, vx: side[0] * 60 + (Math.random() - .5) * 60, vy: side[1] * 40 - Math.random() * 40, c: "#ffffff", life: .5 });
    if (!audio) return;
    const n = audio.createBufferSource(), b = audio.createBuffer(1, audio.sampleRate * .22, audio.sampleRate), d = b.getChannelData(0), v = audio.createGain();
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2;
    v.gain.value = .3; n.buffer = b; n.connect(v).connect(master); n.start(); tone(900, audio.currentTime, .12, "square", .05); tone(420, audio.currentTime + .08, .14, "square", .05);
  }
  function sneezing(dt) {
    if (sneeze > 0) sneeze -= dt;
    if (bubbleEnd && now > bubbleEnd) hideBubble();
    if (!save.sneezing || !$("bust").hidden || shaking > 50 || (bubbleEnd && $("bubble").className === "think")) return;       // every 3 to 5 seconds
    if (now >= sneezeAt) { sneezeAt = now + 3 + Math.random() * 2; save.sneezing--; store(); achoo(); }
  }
  let shaking = 0, rumble, flash = 0, riseStart = 0;
  async function finale() {
    const me = C.brother; let lines = save.met ? C.again : C.hello;
    hideBubble(); $("talk").className = "finale"; $("bust").hidden = false; $("box").hidden = true; $("talk").hidden = false; riseStart = now;
    await wait(calm ? 50 : 650);
    for (const l of lines.slice(0, -1)) await say(me, l, "brother");
    let pick = await ask(me, lines[lines.length - 1], [C.yes, C.no], "brother"), no = 0;
    while (pick === 1) pick = await ask(me, C.afterNo[no++ % C.afterNo.length], [C.yes, C.no], "brother");
    burst(lastChest.x, lastChest.y - 14); sfx([72, 76, 79, 84, 88], .08);
    await sayAll(me, C.afterYes, "brother");
    save.met = true; store(); drawBag();
    $("box").hidden = true; $("card").hidden = false; $("join").focus({ preventScroll: true });
    await new Promise(r => $("back").onclick = r);
  }
  let lastUsed = null, doneAt = 0;
  async function use(o) {
    if (busy || !o || (o === lastUsed && performance.now() - doneAt < 600)) return;   // so fast tapping doesn't restart a chat
    busy = true; stick = null; $("stick").hidden = true; $("act").hidden = true; me.vx = me.vy = 0;
    const dx = o.x - me.x, dy = o.y - me.y; me.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up";
    try { await doing[o.act](o); } finally { clearInterval(rumble); closeTalk(); await wait(120); busy = false; lastUsed = o; doneAt = performance.now(); }
  }

  // ---------- controls ----------
  const keys = new Set(), move = { ArrowUp: "u", KeyW: "u", ArrowDown: "d", KeyS: "d", ArrowLeft: "l", KeyA: "l", ArrowRight: "r", KeyD: "r" };
  let playing = false, stick = null, near = null;
  addEventListener("keydown", e => {
    if (!playing || e.ctrlKey || e.metaKey || e.altKey) return;
    const go = e.code === "Space" || e.code === "Enter" || e.code === "KeyE", m = move[e.code];
    const picks = [...$("choices").children];
    if (picks.length || !$("card").hidden) {
      if (e.repeat && go) return e.preventDefault();
      if (picks.length && m) { e.preventDefault(); const at = picks.indexOf(document.activeElement); picks[(at + (m === "r" || m === "d" ? 1 : picks.length - 1)) % picks.length].focus(); }
      return;                               // Enter and Space press the focused button by themselves
    }
    if (go && document.activeElement !== $("sound")) { e.preventDefault(); if (e.repeat) return; wakeSound(); busy ? advance() : use(near); }
    if (m) { e.preventDefault(); keys.add(m); }
  });
  addEventListener("keyup", e => { if (move[e.code]) keys.delete(move[e.code]); });
  addEventListener("blur", () => { keys.clear(); stick = null; $("stick").hidden = true; });
  addEventListener("contextmenu", e => { if (!e.target.closest("a")) e.preventDefault(); });
  addEventListener("pointerdown", e => {
    if (!playing || e.button || e.target.closest("button,a")) return;
    wakeSound();
    if (busy) { if (!$("choices").children.length) advance(); return; }
    if (!stick) stick = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0, t: performance.now(), moved: false };
  });
  addEventListener("pointermove", e => {
    if (!stick || e.pointerId !== stick.id) return;
    let dx = e.clientX - stick.x, dy = e.clientY - stick.y; const d = Math.hypot(dx, dy);
    if (d > 10 && !stick.moved) { stick.moved = true; $("stick").style.left = stick.x + "px"; $("stick").style.top = stick.y + "px"; $("stick").hidden = false; }
    if (d > 44) { dx *= 44 / d; dy *= 44 / d; }
    stick.dx = dx / 44; stick.dy = dy / 44; $("stick").firstElementChild.style.transform = `translate(${dx}px,${dy}px)`;
  });
  const letGo = e => { if (!stick || e.pointerId !== stick.id) return; const tap = !stick.moved && e.type === "pointerup"; stick = null; $("stick").hidden = true; if (tap) use(near); };
  addEventListener("pointerup", letGo); addEventListener("pointercancel", letGo);
  $("act").onclick = () => use(near);

  // ---------- walking ----------
  const me = { ...World.start, vx: 0, vy: 0, dir: "down", step: 0 };
  const free = (x, y) => !(World.isSolid(x - 5, y - 5) || World.isSolid(x + 4, y - 5) || World.isSolid(x - 5, y + 1) || World.isSolid(x + 4, y + 1));
  function update(dt) {
    let ix = 0, iy = 0;
    if (!busy) {
      ix = (keys.has("r") ? 1 : 0) - (keys.has("l") ? 1 : 0); iy = (keys.has("d") ? 1 : 0) - (keys.has("u") ? 1 : 0);
      if (stick && stick.moved && Math.hypot(stick.dx, stick.dy) > .2) { ix = stick.dx; iy = stick.dy; }
    }
    const len = Math.hypot(ix, iy); if (len > 1) { ix /= len; iy /= len; }
    const ice = World.at(me.x, me.y) === World.ICE, grip = 1 - Math.exp(-dt * (ice ? 2.6 : 18)), speed = ice ? 96 : 82;
    me.vx += (ix * speed - me.vx) * grip; me.vy += (iy * speed - me.vy) * grip;
    const mx = me.vx * dt, my = me.vy * dt;
    if (free(me.x + mx, me.y)) me.x += mx;
    else { me.vx = 0; if (Math.abs(ix) > .5 && Math.abs(iy) < .4) for (const s of [-1, 1]) if (free(me.x + Math.sign(ix) * 2, me.y + s * 8) && free(me.x, me.y + s)) { me.y += s * 50 * dt; break; } }
    if (free(me.x, me.y + my)) me.y += my;
    else { me.vy = 0; if (Math.abs(iy) > .5 && Math.abs(ix) < .4) for (const s of [-1, 1]) if (free(me.x + s * 8, me.y + Math.sign(iy) * 2) && free(me.x + s, me.y)) { me.x += s * 50 * dt; break; } }
    if (len > .2) { me.dir = Math.abs(ix) > Math.abs(iy) * 1.05 ? (ix > 0 ? "right" : "left") : iy > 0 ? "down" : "up"; me.step += dt * 8; } else me.step = 0;
    near = null; let best = 1e9;
    for (const o of things) if (o.act) { const d = Math.hypot(o.x - me.x, (o.y - 4 - me.y) * .9), r = o.reach || 0; if (d < 25 + r && d - r < best && (o.kind !== "house" || me.y > o.y - 4)) { best = d - r; near = o; } }
    const b = $("act"), show = playing && !busy && near;
    if (show) { const t = label[near.act] || C.talk; if (b.textContent !== t) b.textContent = t; }
    if (b.hidden === !!show) b.hidden = !show;
  }

  // ---------- drawing ----------
  const cv = $("world"), g = cv.getContext("2d", { alpha: false }), view = Art.canvas(1, 1), v = view.getContext("2d");
  let S = 3, VW = 300, VH = 200, now = 0;
  const glow = Art.canvas(64, 64);
  { const q = glow.getContext("2d"), r = q.createRadialGradient(32, 32, 2, 32, 32, 32); r.addColorStop(0, "rgba(255,190,90,.75)"); r.addColorStop(.45, "rgba(255,160,80,.26)"); r.addColorStop(1, "rgba(255,150,80,0)"); q.fillStyle = r; q.fillRect(0, 0, 64, 64); }
  function resize() {
    const dpr = window.devicePixelRatio || 1, w = Math.round(innerWidth * dpr), h = Math.round(innerHeight * dpr);
    S = Math.max(1, Math.round(Math.max(Math.min(w, h) / 208, Math.max(w, h) / 440)));
    cv.width = w; cv.height = h; VW = view.width = Math.ceil(w / S); VH = view.height = Math.ceil(h / S); g.imageSmoothingEnabled = false; v.imageSmoothingEnabled = false;
  }
  addEventListener("resize", resize); resize();
  const flakes = Array.from({ length: 90 }, () => ({ x: Math.random() * 1000, y: Math.random() * 1000, s: 12 + Math.random() * 22, w: Math.random() * 6 }));
  let bits = [];
  function burst(x, y) { if (calm) return; const cols = ["#ffd166", "#ff6b5e", "#7fd8ff", "#fff6dc", "#8fe08a"]; for (let i = 0; i < 90; i++) { const a = Math.random() * 6.3, s = 30 + Math.random() * 110; bits.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 70, c: cols[i % 5], life: 1.6 + Math.random() }); } }
  function draw(dt) {
    const t = now;
    let cx = me.x, cy = me.y - 10;
    if (!playing) { cx = 30.5 * T + (calm ? 0 : Math.sin(t * .12) * 40); cy = 38 * T; }
    const lim = (c, size, max) => size >= max ? (max - size) / 2 : Math.max(0, Math.min(max - size, c - size / 2));
    const ox = Math.round(lim(cx, VW, World.W * T)), oy = Math.round(lim(cy, VH, World.H * T));
    v.fillStyle = "#26365c"; v.fillRect(0, 0, VW, VH); v.drawImage(floor, -ox, -oy);
    const seen = things.filter(o => o.x > ox - 40 && o.x < ox + VW + 40 && o.y > oy - 10 && o.y < oy + VH + 90);
    const list = playing ? [...seen, me] : seen; list.sort((a, b) => (a.flat ? -1e4 : 0) + a.y - (b.flat ? -1e4 : 0) - b.y);
    for (const o of list) {
      const img = o === me ? (save.beanie ? walkHat : walk)[me.dir][Math.floor(me.step) % 4] : picture(o, t);
      let x = Math.round(o.x - img.width / 2) - ox, y = Math.round(o.y - img.height + 2) - oy;
      if (o === me && sneeze > 0) y += sneeze > .3 ? 3 : -1;
      if (o === lastChest && !calm) { if (shaking > 0) x += Math.round(Math.sin(t * 60) * 1.6); else if (!isOpen(o) && t % 3 < .35) x += Math.round(Math.sin(t * 50)); }
      if (o !== lastChest && !o.flat && o.kind !== "house") { v.fillStyle = "rgba(60,70,130,.22)"; const w = Math.min(img.width * .7, 40); v.fillRect(Math.round(o.x - w / 2) - ox, Math.round(o.y) - 1 - oy, Math.round(w), 3); }
      v.drawImage(img, x, y);
      if (o.kind === "house" && !calm) for (let i = 0; i < 4; i++) { const a = (t * .35 + i / 4) % 1; v.fillStyle = `rgba(238,243,255,${.6 * (1 - a)})`; const r = 3 + Math.round(a * 4); v.fillRect(x + 52 + Math.round(Math.sin(a * 5 + i) * 3), y + 1 - Math.round(a * 24), r, r); }
    }
    if (!$("bubble").hidden) {
      const b = $("bubble"), k = S / (window.devicePixelRatio || 1), w = b.offsetWidth, h = b.offsetHeight;
      const x = Math.max(8, Math.min(innerWidth - w - 8, (me.x - ox) * k - w / 2)), y = Math.max(8, (me.y - oy - 28) * k - h - (b.className === "think" ? 30 : 6));
      b.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`;
    }
    if (shaking > 0 && shaking < 50) shaking = Math.max(0, shaking - dt);
    // evening light, then warm lamps on top
    v.globalCompositeOperation = "multiply"; v.fillStyle = "#a9a6dc"; v.fillRect(0, 0, VW, VH);
    v.globalCompositeOperation = "lighter";
    for (const l of lights) if (l.x > ox - 80 && l.x < ox + VW + 80 && l.y > oy - 80 && l.y < oy + VH + 80) { const r = l.r * (1 + (calm ? 0 : Math.sin(t * 5 + l.x) * .03)); v.globalAlpha = .62; v.drawImage(glow, l.x - r - ox, l.y - r - oy, r * 2, r * 2); }
    v.globalAlpha = 1; v.globalCompositeOperation = "source-over";
    if (playing && near && !busy) {          // little bubble over what she can use
      const top = Math.round(near.y - picture(near, t).height - 6 + (calm ? 0 : Math.sin(t * 5) * 1.5)) - oy, x = Math.round(near.x) - ox;
      v.fillStyle = Art.INK; v.fillRect(x - 5, top - 6, 11, 11); v.fillStyle = "#fff6dc"; v.fillRect(x - 4, top - 5, 9, 9); v.fillStyle = "#e2503f"; v.fillRect(x - 1, top - 4, 3, 4); v.fillRect(x - 1, top + 1, 3, 2);
    }
    if (!calm) for (const f of flakes) { f.y += f.s * dt; const x = ((f.x + Math.sin(t + f.w) * 8 - ox) % VW + VW) % VW, y = ((f.y - oy) % VH + VH) % VH; v.fillStyle = f.s > 24 ? "#ffffff" : "#d5def8"; v.fillRect(Math.round(x), Math.round(y), f.s > 28 ? 2 : 1, f.s > 28 ? 2 : 1); }
    bits = bits.filter(b => (b.life -= dt) > 0);
    for (const b of bits) { b.vy += 120 * dt; b.vx *= .99; b.x += b.vx * dt; b.y += b.vy * dt; v.fillStyle = b.c; v.fillRect(Math.round(b.x) - ox, Math.round(b.y) - oy, 2, 3); }
    if (flash > 0) { v.fillStyle = `rgba(255,240,190,${flash * (calm ? .3 : .9)})`; v.fillRect(0, 0, VW, VH); flash = Math.max(0, flash - dt * 1.2); }
    g.drawImage(view, 0, 0, VW * S, VH * S);
    if (!$("bust").hidden) { const r = calm ? 1 : Math.min(1, (t - riseStart) / .5); Art.brother($("bust"), calm ? 1 : t, talkingNow, r < 1 ? 1 - (1 - r) ** 3 * 1 + Math.sin(r * Math.PI) * .12 : 1); }
  }
  let last = 0;
  function frame(ms) { const dt = Math.min(.05, (ms - last) / 1000 || 0); last = ms; now = ms / 1000; if (playing) { update(dt); sneezing(dt); } draw(dt); requestAnimationFrame(frame); }

  // ---------- title screen ----------
  document.title = fill(C.title); document.querySelector("h1").textContent = fill(C.title); $("sub").textContent = fill(C.subtitle);
  const begun = Object.values(save).some(Boolean);
  $("start").textContent = begun ? C.resume : C.start; $("restart").hidden = !begun; $("restart").textContent = C.restart;
  $("help").textContent = matchMedia("(pointer: coarse)").matches ? C.helpTouch : C.helpKeys;
  document.querySelector("#card h2").textContent = fill(C.cardTitle); $("join").textContent = fill(C.cardButton); $("join").href = C.spotifyUrl; $("back").textContent = C.cardBack;
  function begin() { wakeSound(); $("title").hidden = true; $("hud").hidden = false; playing = true; drawBag(); document.activeElement?.blur(); }
  $("start").onclick = begin;
  $("restart").onclick = () => { for (const k in save) save[k] = k === "cat" ? 0 : false; store(); begin(); };
  drawSound(); $("start").focus({ preventScroll: true });
  requestAnimationFrame(frame);
  window.__game = { me, things, save, use, state: () => ({ busy, near: near?.act, typing: !!typing }) };   // handy for testing
})();
