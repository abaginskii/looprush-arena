const c = field.getContext("2d"),
  ink = "#172447",
  colors = [
    "#40caff",
    "#ff648d",
    "#a888ff",
    "#ffac38",
    "#59e79e",
    "#f4e74b",
    "#ff8360",
  ];
let W,
  H,
  D,
  state = "menu",
  choice = 0,
  timed = false,
  muted = false,
  audio,
  best = +localStorage.loopBest || 0;
function resize() {
  W = innerWidth;
  H = innerHeight;
  D = Math.min(2, devicePixelRatio);
  field.width = W * D;
  field.height = H * D;
  field.style.width = W + "px";
  field.style.height = H + "px";
  c.setTransform(D, 0, 0, D, 0, 0);
  if (menu.hidden && me) draw();
  else splash();
}
function pet(g, x, y, s, col, a = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.scale(s / 100, s / 100);
  g.lineJoin = "round";
  g.lineCap = "round";
  function shape(path, color, width = 5) {
    g.fillStyle = color;
    g.strokeStyle = ink;
    g.lineWidth = width;
    g.fill(path);
    if (width) g.stroke(path);
  }
  function rect(x, y, w, h, r, color, l = 0) {
    let p = new Path2D();
    p.roundRect(x, y, w, h, r);
    shape(p, color, l);
  }
  rect(-45, -31, 90, 81, 22, ink);
  shape(
    new Path2D(
      "M-44 -9 L-43 -45 Q-42 -54 -34 -49 L-14 -36 Q0 -39 14 -36 L34 -49 Q42 -54 43 -45 L44 -9 V21 Q44 43 21 43 H-21 Q-44 43 -44 21Z",
    ),
    col,
  );
  rect(-32, -26, 45, 6, 3, "#ffffff80");
  for (let i of [-1, 1]) {
    rect(i * 19 - 5, -9, 10, 19, 5, ink);
    rect(i * 19 - 3, -7, 4, 5, 2, "white");
    rect(i * 29 - 7, 12, 14, 7, 4, "#ff89a1");
  }
  g.lineWidth = 4;
  g.stroke(new Path2D("M-9 13Q-5 21 0 14Q5 21 9 13"));
  g.restore();
}
function tone(f) {
  if (muted || !window.AudioContext) return;
  audio ??= new AudioContext();
  let o = audio.createOscillator(),
    g = audio.createGain();
  o.connect(g);
  g.connect(audio.destination);
  o.frequency.value = f;
  g.gain.value = 0.07;
  g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.18);
  o.start();
  o.stop(audio.currentTime + 0.2);
}
function icon() {
  sound.innerHTML =
    '<svg viewBox="0 0 24 24"><path d="M2 9H6L12 4V20L6 15H2Z"/><path stroke="currentColor" fill="none" stroke-width="2" d="' +
    (muted ? "M15 9L22 16M22 9L15 16" : "M15 8Q19 12 15 16M18 5Q25 12 18 19") +
    '"/></svg>';
}
sound.onclick = () => {
  muted = !muted;
  icon();
  tone(600);
};
function dialog(title, txt, label, fn) {
  panel.hidden = false;
  dash.hidden = true;
  heading.textContent = title;
  desc.textContent = txt;
  ok.textContent = label;
  ok.onclick = fn;
}
const { cos, sin, atan2, hypot, PI } = Math,
  T = 2 * PI;
function disk(x, y, r, col) {
  c.beginPath();
  c.arc(x, y, r, 0, T);
  c.fillStyle = col;
  c.fill();
}
function splash() {
  let bg = c.createLinearGradient(0, 0, 0, H);
  ["#4633c9", "#387aff", "#65edff", "#2076ee", "#3121ae"].forEach((col, i) =>
    bg.addColorStop(i / 4, col),
  );
  c.fillStyle = bg;
  c.fillRect(0, 0, W, H);
  for (let i = 1; i < 72; i++) {
    let x = (W * ((i * 137) % 101)) / 101,
      y = (H * ((i * 67) % 97)) / 97;
    disk(x, y, (i % 3) + 1, "#ffffff70");
    if (i % 6 === 0) {
      c.save();
      c.translate(x, y);
      c.fillStyle = "white";
      c.fill(new Path2D("M0 -12Q1 -1 9 0Q1 1 0 12Q-1 1 -9 0Q-1 -1 0 -12"));
      c.restore();
    }
  }
  let u = Math.min(W / 1000, H / 720);
  for (let i = 0; i < 2; i++) {
    c.save();
    c.translate(i ? W : 0, i ? H : 0);
    c.scale(i ? -u : u, i ? -u : u);
    let col = colors[i ? 2 : 1];
    let curve = new Path2D("M-100 100C340 60 40 310 196 250S225 105 165 176");
    c.lineCap = "round";
    for (let [w, v] of [
      [45, "#32239266"],
      [38, "white"],
      [32, col],
      [6, "#ffffff60"],
    ]) {
      c.lineWidth = w;
      c.strokeStyle = v;
      c.stroke(curve);
    }
    pet(c, 165, 176, 83, col, -0.2);
    c.restore();
  }
  for (let side of [0, 1]) {
    c.save();
    c.translate(side ? W : 0, H);
    c.scale(side ? -u : u, u);
    for (let j = 0; j < 3; j++) {
      c.translate(-25, 38);
      for (let [x, y, r] of [
        [0, -210, 135],
        [120, -112, 103],
        [230, -37, 80],
        [320, 22, 82],
      ])
        disk(x, y, r, ["#ccfbff", "#89caff", "#688bff"][j]);
    }
    c.restore();
  }
}
let modeIndex = 0,
  team = false;
const titles = ["Классика", "Гонка", "3 на 3"];
function select(n = 0) {
  choice = (choice + n + 7) % 7;
  let g = skin.getContext("2d");
  g.clearRect(0, 0, 240, 240);
  pet(g, 120, 128, 172, colors[choice], 0.08);
  g.save();
  g.translate(93, 39);
  g.rotate(-0.16);
  g.lineWidth = 6;
  g.strokeStyle = ink;
  g.fillStyle = "#ffdc30";
  let crown = new Path2D("M-32 -19L-14 -7L0 -29L14 -7L32 -19L25 11H-25Z");
  g.fill(crown);
  g.stroke(crown);
  g.restore();
  modes.replaceChildren(
    ...titles.map((t, i) => {
      let b = document.createElement("button");
      b.textContent = t;
      b.className = i === modeIndex ? "active" : "";
      b.onclick = () => {
        modeIndex = i;
        select();
      };
      return b;
    }),
  );
  tip.textContent = [
    "Останься последним на арене",
    "Захвати больше всех за 90 секунд",
    "Общая база · Возрождения · 90 секунд",
  ][modeIndex];
  stats.textContent = "🏆 Рекорд " + best.toFixed(1) + "%";
}
prev.onclick = () => select(-1);
next.onclick = () => select(1);
const N = 400,
  L = N * N,
  O = N / 2,
  R = 195,
  at = (x, y) => Math.floor(y) * N + Math.floor(x);
const land = new Uint8Array(L),
  mask = new Uint8Array(L),
  queue = new Int32Array(L);
const outline = contours().size([N, N]).smooth(false);
let players,
  teams,
  me,
  time,
  cool,
  freeze,
  kills,
  items,
  drag,
  running,
  area = 0,
  dirty,
  notice,
  keys = new Set();
function stamp(arr, x, y, r, v) {
  for (let j = Math.floor(y - r); j <= y + r; j++)
    for (let i = Math.floor(x - r); i <= x + r; i++)
      if (
        (i + 0.5 - x) ** 2 + (j + 0.5 - y) ** 2 <= r * r &&
        i >= 0 &&
        j >= 0 &&
        i < N &&
        j < N
      )
        arr[j * N + i] = v;
}
function start() {
  state = "run";
  menu.hidden = panel.hidden = true;
  help.textContent = "Ⅱ";
  dash.hidden = false;
  timed = modeIndex !== 0;
  team = modeIndex === 2;
  time = cool = freeze = kills = area = notice = 0;
  drag = null;
  running = false;
  keys.clear();
  for (let i = 0; i < L; i++) {
    land[i] =
      hypot((i % N) + 0.5 - O, Math.floor(i / N) + 0.5 - O) > R ? 255 : 0;
    if (!land[i]) area++;
  }
  teams = Array.from({ length: team ? 2 : 7 }, (_, i) => {
    let a = (i * T) / 6,
      r = i ? 123 : 0,
      x = team ? O + (i ? 83 : -83) : O + r * cos(a),
      y = team ? O : O + r * sin(a);
    stamp(land, x, y, team ? 34 : 20, i + 1);
    return {
      id: i + 1,
      x,
      y,
      col: colors[(choice + i) % 7],
      name: team
        ? ["Мы", "Они"][i]
        : ["Ты", "Мио", "Зефир", "Луна", "Фокс", "Пикс", "Киви"][i],
    };
  });
  players = Array.from({ length: team ? 6 : 7 }, (_, i) => {
    let t = teams[team ? Math.floor(i / 3) : i];
    return {
      t,
      x: t.x,
      y: t.y + (team ? [0, -17, 17][i % 3] : 0),
      a: 0,
      goal: 0,
      path: [],
      dead: false,
      phase: 0,
    };
  });
  me = players[0];
  items = Array.from({ length: 6 }, (_, i) => [
    O + 65 * cos((i * T) / 6),
    O + 65 * sin((i * T) / 6),
  ]);
  refresh();
  tone(520);
  hud();
  draw();
}
function refresh() {
  dirty = false;
  for (let t of teams) {
    let count = 0;
    for (let i = 0; i < L; i++) {
      mask[i] = +(land[i] === t.id);
      count += mask[i];
    }
    t.score = (count * 100) / area;
    let path = (t.shape = new Path2D());
    if (!count) continue;
    for (let polygon of outline.contour(mask, 0.5).coordinates)
      for (let ring of polygon) {
        let pts = ring.filter((_, i) => i % 4 === 0);
        if (pts.length < 3) pts = ring;
        let a = pts.at(-1),
          b = pts[0];
        path.moveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
        pts.forEach(([x, y], i) => {
          let [u, v] = pts[(i + 1) % pts.length];
          path.quadraticCurveTo(x, y, (x + u) / 2, (y + v) / 2);
        });
        path.closePath();
      }
  }
  let sorted = [...teams].sort((a, b) => b.score - a.score);
  me.rank = sorted.indexOf(me.t) + 1;
  if (me.t.score > best) {
    best = me.t.score;
    localStorage.loopBest = best;
  }
  rank.replaceChildren(
    ...sorted
      .filter((t) => t.score)
      .slice(0, 3)
      .map((t) => {
        let el = document.createElement("div");
        el.style.background = t.col;
        el.textContent = t.name + "  " + t.score.toFixed(1) + "%";
        return el;
      }),
  );
}
function claim(p) {
  let id = p.t.id,
    end = 0;
  for (let i = 0; i < L; i++) mask[i] = +(land[i] === id);
  for (let v of p.path) stamp(mask, v.x, v.y, 2.4, 1);
  function add(i) {
    if (!mask[i]) {
      mask[i] = 2;
      queue[end++] = i;
    }
  }
  add(0);
  for (let j = 0; j < end; j++) {
    let i = queue[j];
    if (i % N) add(i - 1);
    if (i % N < N - 1) add(i + 1);
    if (i >= N) add(i - N);
    if (i < L - N) add(i + N);
  }
  for (let i = 0; i < L; i++)
    if (mask[i] !== 2 && land[i] !== 255) land[i] = id;
  p.path = [];
  dirty = true;
  if (p === me) {
    tone(680);
    notice = time + 0.6;
  }
}
function down(p, by) {
  p.dead = true;
  p.path = [];
  p.back = time + 3;
  if (by === me && p !== me) {
    kills++;
    tone(840);
  }
  if (team) return;
  if (p === me) {
    finish(by === p ? "Ты пересёк свой след" : "Ты выбыл");
    return;
  }
  for (let i = 0; i < L; i++) if (land[i] === p.t.id) land[i] = 0;
  dirty = true;
}
function revive(p) {
  let k = land.indexOf(p.t.id);
  if (k < 0) return;
  let pick = at(p.t.x, p.t.y);
  if (land[pick] !== p.t.id) pick = k;
  p.x = (pick % N) + 0.5;
  p.y = Math.floor(pick / N) + 0.5;
  p.dead = false;
  p.phase = 0;
  p.a = p.goal = atan2(O - p.y, O - p.x);
}
function bot(p, dt, speed) {
  if (!p.phase) {
    let a = Math.random() * T,
      r = 17 + Math.random() * 21;
    if (hypot(p.x - O, p.y - O) > 95)
      a = atan2(O - p.y, O - p.x) + (Math.random() - 0.5) * 1.3;
    p.cx = p.x + r * cos(a);
    p.cy = p.y + r * sin(a);
    p.radius = r;
    p.sign = Math.random() < 0.5 ? 1 : -1;
    p.a = a - (p.sign * PI) / 2;
    p.phase = 1;
    p.arc = 0;
  }
  p.arc += (dt * speed) / p.radius;
  p.goal = atan2(p.cy - p.y, p.cx - p.x) - (p.sign * PI) / 2 + p.sign * 0.014;
  if ((p.arc >= T - 0.65 && land[at(p.x, p.y)] === p.t.id) || p.arc >= T + 0.15)
    p.phase = 0;
}
function move(p, dt) {
  if (p.dead) {
    if (team && time >= p.back) revive(p);
    return;
  }
  let speed =
    p === me
      ? cool - time > 5.2
        ? 64
        : 34
      : freeze > time && p.t !== me.t
        ? 11
        : 26;
  if (p !== me) bot(p, dt, speed);
  let diff = p.goal - p.a;
  p.a += Math.max(-8 * dt, Math.min(8 * dt, atan2(sin(diff), cos(diff))));
  let old = { x: p.x, y: p.y };
  p.x += cos(p.a) * speed * dt;
  p.y += sin(p.a) * speed * dt;
  let d = hypot(p.x - O, p.y - O);
  if (d > R - 1) {
    let a = atan2(p.y - O, p.x - O);
    p.x = O + (R - 1) * cos(a);
    p.y = O + (R - 1) * sin(a);
    p.a = p.goal = a + (sin(p.a - a) > 0 ? 1 : -1) * 1.68;
  }
  for (let b of players) {
    if (b.dead || (b !== p && p.t === b.t)) continue;
    for (let i = 0; i < b.path.length - (p === b ? 9 : 0); i++) {
      let v = b.path[i];
      if ((p.x - v.x) ** 2 + (p.y - v.y) ** 2 < 12) {
        down(b, p);
        break;
      }
    }
    if (p.dead || state !== "run") return;
  }
  let last = p.path.at(-1);
  if (land[at(p.x, p.y)] === p.t.id) {
    if (last) claim(p);
  } else {
    if (!last) p.path.push(old);
    if (!last || hypot(last.x - p.x, last.y - p.y) >= 0.9)
      p.path.push({ x: p.x, y: p.y });
  }
  if (p === me)
    for (let item of items)
      if (hypot(item[0] - p.x, item[1] - p.y) < 6) {
        freeze = time + 5;
        let a = Math.random() * T;
        item[0] = O + 130 * cos(a);
        item[1] = O + 130 * sin(a);
        tone(950);
      }
}
function steer(x, y) {
  if (state !== "run" || me.dead || hypot(x, y) < 0.1) return;
  me.goal = atan2(y, x);
  if (!running) me.a = me.goal;
  running = true;
}
const dirs = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
  KeyW: [0, -1],
  KeyA: [-1, 0],
  KeyS: [0, 1],
  KeyD: [1, 0],
};
function keyboard() {
  let x = 0,
    y = 0;
  for (let key of keys) {
    x += dirs[key][0];
    y += dirs[key][1];
  }
  steer(x, y);
}
onkeydown = (e) => {
  if (e.code === "Escape") {
    if (state === "pause") resume();
    else if (state === "run") pause();
    return;
  }
  if (state !== "run") return;
  if (dirs[e.code]) {
    keys.add(e.code);
    keyboard();
  }
  if (e.code === "Space") {
    e.preventDefault();
    boost();
  }
};
onkeyup = (e) => {
  if (keys.delete(e.code)) keyboard();
};
function boost() {
  if (state === "run" && running && !me.dead && cool <= time) {
    cool = time + 6;
    tone(360);
  }
}
dash.onpointerdown = boost;
field.onpointerdown = (e) => {
  if (state !== "run") return;
  field.setPointerCapture(e.pointerId);
  drag = { x: e.clientX, y: e.clientY, id: e.pointerId };
  if (e.pointerType === "mouse") steer(e.clientX - W / 2, e.clientY - H / 2);
};
field.onpointermove = (e) => {
  if (state !== "run") return;
  if (e.pointerType === "mouse" && running) {
    if (hypot(e.clientX - W / 2, e.clientY - H / 2) > 12)
      steer(e.clientX - W / 2, e.clientY - H / 2);
    return;
  }
  if (!drag || drag.id !== e.pointerId) return;
  let x = e.clientX - drag.x,
    y = e.clientY - drag.y,
    d = hypot(x, y);
  if (d > 6) {
    steer(x, y);
    drag.dx = x;
    drag.dy = y;
  }
  if (d > 42) {
    drag.x += x * (1 - 42 / d);
    drag.y += y * (1 - 42 / d);
    drag.dx = (x * 42) / d;
    drag.dy = (y * 42) / d;
  }
};
field.onpointerup = field.onpointercancel = () => (drag = null);
function hud() {
  let txt =
    me.t.score.toFixed(1) +
    "%  ·  #" +
    me.rank +
    "  ·  ✖ " +
    kills +
    (timed ? "\n⏱ " + Math.ceil(Math.max(0, 90 - time)) + " с" : "") +
    (freeze > time ? "  ❄ " + Math.ceil(freeze - time) + " с" : "");
  if (stats.textContent !== txt) stats.textContent = txt;
  let label = cool > time ? String(Math.ceil(cool - time)) : "⚡";
  if (dash.textContent !== label) dash.textContent = label;
}
function draw() {
  let s = Math.max(1.7, Math.min(5, Math.min(W, H) / 145));
  c.fillStyle = "#7798e6";
  c.fillRect(0, 0, W, H);
  c.save();
  c.translate(W / 2 - me.x * s, H / 2 - me.y * s);
  c.scale(s, s);
  disk(O, O, R + 2, "white");
  disk(O, O, R, "#e1faf5");
  c.lineJoin = c.lineCap = "round";
  for (let t of teams) {
    c.save();
    c.translate(0, 1.8);
    c.fillStyle = "#28427e44";
    c.fill(t.shape, "evenodd");
    c.restore();
    c.fillStyle = t.col;
    c.fill(t.shape, "evenodd");
    c.strokeStyle = "#ffffffaa";
    c.lineWidth = 0.85;
    c.stroke(t.shape);
  }
  for (let p of players)
    if (p.path.length) {
      c.beginPath();
      c.moveTo(p.path[0].x, p.path[0].y);
      for (let v of p.path) c.lineTo(v.x, v.y);
      c.lineTo(p.x, p.y);
      for (let [w, v] of [
        [6, "#25307166"],
        [5, "white"],
        [4, p.t.col],
        [1, "#ffffff55"],
      ]) {
        c.lineWidth = w;
        c.strokeStyle = v;
        c.stroke();
      }
    }
  c.textAlign = "center";
  c.font = "bold 8px sans-serif";
  for (let [x, y] of items) {
    disk(x, y, 5, "#fff");
    c.fillStyle = "#3472f8";
    c.fillText("❄", x, y + 2.7);
  }
  for (let p of [...players].reverse())
    if (!p.dead) {
      pet(c, p.x, p.y, p === me ? 13 : 10, p.t.col, cos(p.a) * 0.2);
      if (p === me) {
        c.save();
        c.translate(p.x, p.y);
        c.rotate(p.a);
        c.fillStyle = ink;
        c.fill(new Path2D("M8 -2L12 0L8 2Z"));
        c.restore();
      }
    }
  c.restore();
  let r = Math.min(68, W * 0.12, H * 0.14),
    x = r + 16,
    y = H - r - 22;
  disk(x, y, r + 3, "white");
  disk(x, y, r, "#c7e4f7");
  c.save();
  c.translate(x - r, y - r);
  c.scale(r / O, r / O);
  for (let t of teams) {
    c.fillStyle = t.col;
    c.fill(t.shape, "evenodd");
  }
  c.restore();
  for (let p of players)
    if (!p.dead) {
      let a = x + ((p.x - O) * r) / O,
        b = y + ((p.y - O) * r) / O;
      if (p === me) disk(a, b, 6, "white");
      disk(a, b, p === me ? 4 : 2, ink);
    }
  if (!running || me.dead || notice > time) {
    c.font = "15px r";
    c.textAlign = "center";
    c.fillStyle = ink;
    c.fillText(
      me.dead
        ? "Возрождение через " + Math.ceil(me.back - time)
        : !running
          ? "Веди пальцем или кликни"
          : "Захвачено!",
      W / 2,
      H / 2 + Math.min(H * .32, 38 * s + 22),
    );
  }
  if (drag && drag.dx !== undefined) {
    disk(drag.x, drag.y, 43, "#17244730");
    disk(drag.x + drag.dx, drag.y + drag.dy, 17, "#ffffffcc");
  }
}
function finish(title) {
  state = "end";
  dialog(
    title,
    "Место #" +
      me.rank +
      " · Территория " +
      me.t.score.toFixed(1) +
      "% · Выбито " +
      kills,
    "Ещё раз",
    start,
  );
}
function pause() {
  let run = state === "run";
  state = "pause";
  menu.hidden = true;
  home.hidden = !run;
  dialog(
    run ? "Пауза" : "Как играть",
    "Веди пальцем или мышью, поворачивай стрелками или WASD. Вернись на свой цвет, чтобы закрасить петлю. Перережь чужой след и береги свой. В 3 на 3 у вас общая земля, союзники безопасны. ⚡ или пробел — рывок. ❄ замедляет соперников на 5 секунд.",
    run ? "Продолжить" : "Понятно",
    run ? resume : reset,
  );
}
function resume() {
  state = "run";
  panel.hidden = true;
  dash.hidden = false;
  drag = null;
  keys.clear();
}
function reset() {
  state = "menu";
  menu.hidden = home.hidden = false;
  panel.hidden = dash.hidden = true;
  rank.replaceChildren();
  help.textContent = "?";
  select();
  splash();
}
help.onclick = () => {
  if (state === "menu" || state === "run") pause();
};
home.onclick = reset;
play.onclick = start;
document.onvisibilitychange = () => {
  if (document.hidden && state === "run") pause();
};
function tick(dt) {
  time += dt;
  for (let p of players) {
    move(p, dt);
    if (state !== "run") return;
  }
  if (dirty) {
    refresh();
    for (let p of players)
      if (!p.dead && !p.t.score) {
        if (team) {
          finish(p.t === me.t ? "База потеряна" : "Победа!");
          return;
        }
        down(p, null);
        if (state !== "run") return;
      }
  }
  if (players.slice(1).every((p) => p.dead) && !team) finish("Победа!");
  else if (timed && time >= 90)
    finish(me.rank === 1 ? "Победа!" : "Время вышло");
}
let last = 0;
function frame(now) {
  let dt = Math.min(0.07, (now - last) / 1000);
  last = now;
  if (state === "run" && running) {
    while (dt > 0 && state === "run") {
      let d = Math.min(dt, 0.015);
      tick(d);
      dt -= d;
    }
    if (state === "run") hud();
    draw();
  }
  requestAnimationFrame(frame);
}
onresize = resize;
resize();
select();
icon();
requestAnimationFrame(frame);
