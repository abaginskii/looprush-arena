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
  choice = Number(localStorage.loopColor) || 0,
  timed = false,
  muted = false,
  audio,
  best = +localStorage.loopBest || 0;
const view = init3D();
function init3D() {
  try {
    return createIsland(world);
  } catch (e) {
    console.error(e);
    return null;
  }
}
let wide = false,
  wear = Number(localStorage.loopWear) || 0,
  shopPreview = 0;
let gems = [],
  chests = [],
  pads = [],
  hunt = false,
  matchEnd = 90;
let skyCtx = sky.getContext("2d");
function resize() {
  W = innerWidth;
  H = innerHeight;
  D = Math.min(2, devicePixelRatio);
  for (let el of [sky, field]) {
    el.width = W * D;
    el.height = H * D;
    el.style.width = W + "px";
    el.style.height = H + "px";
  }
  c.setTransform(D, 0, 0, D, 0, 0);
  skyCtx.setTransform(D, 0, 0, D, 0, 0);
  if (view) view.resize(W, H, D);
  splash();
  if (me && inArena()) draw();
}
function inArena() {
  return (
    state === "run" || state === "end" || (state === "pause" && !home.hidden)
  );
}
function symbol(id) {
  return '<svg aria-hidden="true"><use href="#' + id + '"/></svg>';
}
function splash() {
  const g = skyCtx,
    horizon = H * 0.423;
  let bg = g.createLinearGradient(0, 0, 0, H);
  [
    [0, "#1079fa"],
    [0.224, "#20c7ff"],
    [0.416, "#a8faff"],
    [0.425, "#42d9ff"],
    [0.54, "#18e7ec"],
    [0.76, "#00aaff"],
    [1, "#0a5fe9"],
  ].forEach(([p, col]) => bg.addColorStop(p, col));
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);
  let rad = g.createRadialGradient(
    W / 2,
    H * 0.51,
    0,
    W / 2,
    H * 0.51,
    Math.min(W, H) * 0.65,
  );
  rad.addColorStop(0, "#efffff9c");
  rad.addColorStop(1, "#ffffff00");
  g.fillStyle = rad;
  g.fillRect(0, 0, W, H);
  function oval(x, y, w, h, col) {
    g.beginPath();
    g.ellipse(x, y, w, h, 0, 0, T);
    g.fillStyle = col;
    g.fill();
  }
  for (let side of [0, 1]) {
    g.save();
    g.translate(side ? W : 0, horizon);
    g.scale(side ? -1 : 1, 1);
    for (let i = 0; i < 3; i++) {
      let k = Math.min(W * 0.25, H * 0.33) * (1 - i * 0.24),
        x = i === 1 ? W * 0.237 : 0,
        y = i === 2 ? -H * 0.246 : -i * H * 0.038;
      let gr = g.createLinearGradient(0, y - k * 0.38, 0, y);
      gr.addColorStop(0, "#fff");
      gr.addColorStop(1, "#b3f4ff");
      for (let [a, b, r] of [
        [-0.28, 0.1, 0.39],
        [0.1, 0.1, 0.31],
        [0.4, 0.085, 0.18],
        [0.59, 0.05, 0.115],
        [0.69, 0.02, 0.055],
      ])
        oval(x + k * a, y - k * b, k * r, k * r, gr);
      oval(x, y, k * 0.86, k * 0.062, gr);
    }
    g.restore();
  }
  g.fillStyle = bg;
  g.fillRect(0, horizon, W, H - horizon);
  oval(W * 0.5, horizon, W * 0.55, 1.3, "#ffffffaa");
  for (let j = 1; j < 200; j++) {
    let t = ((j * 311) % 997) / 997,
      x = (W * ((j * 173) % 541)) / 541,
      y = horizon + (H - horizon) * t * t;
    oval(
      x,
      y,
      (5 + (j % 21)) * (0.36 + t),
      0.6 + 1.25 * t,
      j % 4 === 0 ? "#0069dd20" : "#efffff55",
    );
  }
  for (let j = 0; j < 26; j++) {
    let x = (W * ((j * 147 + 19) % 293)) / 293,
      y = (H * ((j * 71 + 29) % 113)) / 113;
    g.save();
    g.translate(x, y);
    let r = 0.32 + (j % 4) * 0.21;
    g.scale(r, r);
    g.fillStyle = "#ffffffcf";
    g.fill(new Path2D("M0 -12Q1 -1 9 0Q1 1 0 12Q-1 1 -9 0Q-1 -1 0 -12"));
    g.restore();
  }
}
function preview(now) {
  if (view) {
    view.lobby(now, colors[choice], state === "fitting" ? shopPreview : wear);
    return;
  }
  c.clearRect(0, 0, W, H);
  let s = Math.min(W * 0.4, H * 0.27);
  disk(W / 2, H * 0.57, s * 0.53, "#ff553d");
  pet(c, W / 2, H * 0.48, s, colors[choice], 0.055 * sin(now * 2));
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
  options.replaceChildren();
  styleBtn.hidden = state !== "career";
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
let profile = JSON.parse(
  localStorage.loopCareer ||
    '{"xp":0,"wins":0,"rounds":0,"cuts":0,"loops":0,"badges":[]}',
);
let difficulty = +(localStorage.loopLevel || 1),
  loops,
  fx,
  feed,
  alertUntil,
  magnet,
  maxScore,
  combo,
  lastKill,
  peak;
const levels = ["Легко", "Норма", "Эксперт"];
function daily() {
  let date = new Date().toDateString();
  if (profile.date !== date) {
    profile.date = date;
    profile.daily = 0;
  }
  return profile.daily >= 8
    ? "✓ Задание дня выполнено"
    : "Захваты за день · " + profile.daily + "/8 · +50 опыта";
}
const styles = ["Классика", "Жемчуг", "Спектр", "Комета"];
function styleLabel() {
  let unlocked = Math.min(4, 1 + Math.floor(profile.xp / 150));
  styleBtn.textContent =
    "След · " +
    styles[profile.style || 0] +
    (unlocked > 1 ? " ›" : " · с ур. 2");
  styleBtn.disabled = unlocked === 1;
}
styleBtn.onclick = () => {
  profile.style =
    ((profile.style || 0) + 1) % Math.min(4, 1 + Math.floor(profile.xp / 150));
  localStorage.loopCareer = JSON.stringify(profile);
  styleLabel();
};
function progress() {
  cash.textContent = profile.wallet || 0;
  levelBtn.innerHTML = symbol("botIcon") + levels[difficulty];
  careerBtn.innerHTML =
    symbol("star") +
    "<span>Ур. " +
    (1 + Math.floor(profile.xp / 150)) +
    "<i></i></span>";
  careerBtn.style.setProperty("--xp", (profile.xp % 150) / 1.5 + "%");
}
const medals = [
  "Пять петель",
  "Двойной удар",
  "Десятая часть",
  "Чемпион",
  "Ветеран",
];
const goals = [
  "5 захватов за матч",
  "2 соперника за 8 секунд",
  "10% арены",
  "Победа",
  "10 матчей",
];
careerBtn.onclick = () => {
  if (state !== "menu") return;
  state = "career";
  menu.hidden = true;
  home.hidden = true;
  styleLabel();
  dialog(
    "Моя карьера",
    "Рекорд · " +
      best.toFixed(1) +
      "%  ·  " +
      profile.xp +
      " опыта\n" +
      daily() +
      "\n\nМатчи " +
      profile.rounds +
      "  ·  Победы " +
      profile.wins +
      "\nЗахваты " +
      profile.loops +
      "  ·  Выбито " +
      profile.cuts +
      "\n\n" +
      medals
        .map(
          (v, i) =>
            (profile.badges.includes(i) ? "★ " : "○ ") + v + " — " + goals[i],
        )
        .join("\n"),
    "Назад",
    reset,
  );
};
function burst(p, col, n = 14) {
  for (let i = 0; i < n; i++) {
    let a = Math.random() * T,
      r = 12 + Math.random() * 29;
    fx.push({
      x: p.x,
      y: p.y,
      vx: cos(a) * r,
      vy: sin(a) * r,
      col,
      start: time,
    });
  }
}
function flash(msg) {
  feed = msg;
  alertUntil = time + 1.6;
}
function summary(title) {
  let win = title === "Победа!",
    xp = Math.round(
      loops * 6 + kills * 15 + (win ? 60 : 0) + Math.min(20, time / 4),
    );
  daily();
  let reward = profile.daily < 8 && profile.daily + loops >= 8;
  profile.daily += loops;
  if (reward) xp += 50;
  let old = Math.floor(profile.xp / 150);
  profile.xp += xp;
  profile.rounds++;
  profile.wins += +win;
  profile.loops += loops;
  profile.cuts += kills;
  let earned = [];
  [loops >= 5, peak >= 2, maxScore >= 10, win, profile.rounds >= 10].forEach(
    (met, i) => {
      if (met && !profile.badges.includes(i)) {
        profile.badges.push(i);
        earned.push(medals[i]);
      }
    },
  );
  localStorage.loopCareer = JSON.stringify(profile);
  progress();
  tone(win ? 880 : 180);
  return (
    titles[modeIndex] +
    "  ·  " +
    levels[difficulty] +
    "  ·  " +
    Math.floor(time) +
    " с  ·  +" +
    me.coins +
    " ◆\nМесто #" +
    me.rank +
    "  ·  Площадь " +
    me.t.score.toFixed(1) +
    "%\nЗахваты " +
    loops +
    "  ·  Выбито " +
    kills +
    "\n\n+" +
    xp +
    " опыта  ·  " +
    (old < Math.floor(profile.xp / 150)
      ? "Новый уровень!"
      : "Ур. " + (old + 1)) +
    (reward ? "\nЗадание дня · +50 включено" : "") +
    (old < 3 && old < Math.floor(profile.xp / 150)
      ? "\nНовый след в карьере!"
      : "") +
    (earned.length ? "\n★ " + earned.join(" · ") : "")
  );
}

let modeIndex = 0,
  team = false;
const titles = ["Классика", "Гонка", "3 на 3", "Кристаллы"];
const brief = [
  "Останься последним на арене",
  "Захвати больше всех за 90 секунд",
  "Общая база · Возрождения · 90 секунд",
  "Собери больше всех кристаллов за 60 секунд",
];
const modeIcons = ["cup", "bolt", "botIcon", "gem"];
const costumes = ["Корона", "Кепка", "Пират", "Чародей"],
  prices = [0, 5, 12, 22];
const colorNames = [
  "Лазурь",
  "Клубника",
  "Лаванда",
  "Манго",
  "Мята",
  "Лимон",
  "Коралл",
];
profile.wallet ??= 0;
profile.unlocked ??= [0];
if (!profile.unlocked.includes(wear)) wear = 0;
function showOptions(title, subtitle, entries) {
  state = "select";
  menu.hidden = true;
  home.hidden = true;
  dialog(title, subtitle, "Назад", reset);
  for (let [icon, name, hint, active, action] of entries) {
    let b = document.createElement("button");
    b.innerHTML =
      symbol(icon) + "<span>" + name + "<small>" + hint + "</small></span>";
    b.className = active ? "active" : "";
    b.onclick = () => {
      tone(540);
      action();
    };
    options.append(b);
  }
}
modes.onclick = () =>
  showOptions(
    "Режим игры",
    "",
    titles.map((t, i) => [
      modeIcons[i],
      t,
      brief[i],
      i === modeIndex,
      () => {
        modeIndex = i;
        reset();
      },
    ]),
  );
levelBtn.onclick = () =>
  showOptions(
    "Сложность ботов",
    "",
    levels.map((n, i) => [
      "botIcon",
      n,
      [
        "Больше времени, чтобы вернуться на базу",
        "Боты охотятся и защищают свою базу",
        "Быстрые перехваты и дальняя разведка",
      ][i],
      difficulty === i,
      () => {
        difficulty = i;
        localStorage.loopLevel = i;
        reset();
      },
    ]),
  );
function wardrobe() {
  if (state !== "menu") return;
  shopPreview = wear;
  state = "fitting";
  menu.classList.add("fitting");
  closet.hidden = false;
  help.hidden = true;
  repaintShop();
}
function repaintShop() {
  prev.setAttribute("aria-label", "Предыдущий аксессуар");
  next.setAttribute("aria-label", "Следующий аксессуар");
  let i = shopPreview,
    have = profile.unlocked.includes(i);
  outfit.textContent = costumes[i];
  purchase.disabled = wear === i || (!have && profile.wallet < prices[i]);
  purchase.textContent =
    wear === i
      ? "Надето"
      : have
        ? "Надеть"
        : profile.wallet < prices[i]
          ? "Нужно " + prices[i] + " ◆"
          : "Открыть за " + prices[i] + " ◆";
  tip.textContent = "Собирай кристаллы в матчах";
}
function exitShop() {
  prev.setAttribute("aria-label", "Предыдущий цвет");
  next.setAttribute("aria-label", "Следующий цвет");
  menu.classList.remove("fitting");
  closet.hidden = true;
  help.hidden = false;
  reset();
}
purchase.onclick = () => {
  let i = shopPreview;
  if (state !== "fitting") return;
  if (!profile.unlocked.includes(i)) {
    if (profile.wallet < prices[i]) return;
    profile.wallet -= prices[i];
    profile.unlocked.push(i);
    localStorage.loopCareer = JSON.stringify(profile);
  }
  wear = i;
  localStorage.loopWear = i;
  exitShop();
  tone(860);
  view?.bounce();
};
backMenu.onclick = exitShop;
shop.onclick = () => (state === "fitting" ? exitShop() : wardrobe());
function cycle(n) {
  if (state === "fitting") {
    shopPreview = (shopPreview + n + 4) % 4;
    repaintShop();
  } else select(n);
  tone(n === 1 ? 560 : 460);
}
function select(n = 0) {
  choice = (choice + n + 7) % 7;
  localStorage.loopColor = choice;
  progress();
  modes.innerHTML = symbol(modeIcons[modeIndex]) + titles[modeIndex];
  tip.textContent = brief[modeIndex];
  palette.replaceChildren(
    ...colors.map((col, i) => {
      let b = document.createElement("button");
      b.setAttribute("aria-label", colorNames[i]);
      b.setAttribute("aria-pressed", String(i === choice));
      b.style.setProperty("--col", col);
      b.className = i === choice ? "active" : "";
      b.onclick = () => {
        choice = i;
        tone(380 + i * 60);
        select();
      };
      return b;
    }),
  );
}
prev.onclick = () => cycle(-1);
next.onclick = () => cycle(1);
let grab;
skin.onpointerdown = (e) => {
  skin.setPointerCapture(e.pointerId);
  grab = { x: e.clientX, travel: 0 };
  view?.rotate(0);
};
skin.onpointermove = (e) => {
  if (!grab) return;
  let diff = e.clientX - grab.x;
  grab.travel += Math.abs(diff);
  grab.x = e.clientX;
  view?.rotate(diff * 0.017);
};
skin.onpointerup = skin.onpointercancel = () => {
  if (grab?.travel < 6) {
    view?.bounce();
    tone(720);
  }
  grab = null;
  view?.rotate(0, true);
};
skin.onkeydown = (e) => {
  if (e.code === "Space" || e.code === "Enter") {
    view?.bounce();
    tone(720);
  }
};
zoom.onclick = () => {
  wide = !wide;
  zoom.setAttribute("aria-pressed", String(wide));
  if (!running) draw();
};
function layoutGame(active) {
  stats.hidden = zoom.hidden = !active;
  shop.hidden = careerBtn.hidden = active;
  rank.hidden = !active;
}
function place(radius, a) {
  return { x: O + radius * cos(a), y: O + radius * sin(a), back: 0 };
}
function scatter() {
  chests = Array.from({ length: 4 }, (_, i) =>
    place(i % 2 ? 108 : 54, (i * T) / 4 + 0.83),
  );
  pads = Array.from({ length: 6 }, (_, i) => {
    let a = (i * T) / 6 + 0.42;
    return { ...place(i % 2 ? 47 : 96, a), dir: a + PI / 2 };
  });
  gems = [];
  for (let i = 0; i < (hunt ? 42 : 21); i++) gems.push(freeSpot());
}
function freeSpot() {
  let candidate;
  for (let attempt = 0; attempt < 80; attempt++) {
    candidate = place(30 + Math.random() * 144, Math.random() * T);
    const far = (p, r) => hypot(candidate.x - p.x, candidate.y - p.y) > r;
    if (
      pads.every((p) => far(p, 16)) &&
      chests.every((p) => far(p, 15)) &&
      players.every((p) => far(p, 14)) &&
      items.every(([x, y]) => far({ x, y }, 13)) &&
      gems.every((p) => far(p, attempt < 45 ? 20 : 12))
    )
      break;
  }
  return candidate;
}
function collect(p, n) {
  p.coins += n;
  if (p === me) {
    profile.wallet += n;
    localStorage.loopCareer = JSON.stringify(profile);
  }
}
function interact(p) {
  if (p.pad <= time) {
    for (let pad of pads)
      if (hypot(pad.x - p.x, pad.y - p.y) < 6) {
        p.pad = time + 2;
        p.sprint = time + 0.78;
        if (p === me) {
          tone(490);
          flash("Турбо!");
          burst(p, "#ff2773");
        }
        break;
      }
  }
  if (p === me || hunt) {
    for (let jewel of gems) {
      if (time < jewel.back || hypot(jewel.x - p.x, jewel.y - p.y) > 4.95)
        continue;
      collect(p, 1);
      Object.assign(jewel, freeSpot());
      jewel.back = time + (hunt ? 2 : 6);
      if (hunt) updateRanking();
      if (p === me) {
        burst(p, "#b648ff");
        tone(1020);
        flash("+1 ◆");
      }
    }
  }
  if (p !== me) return;
  for (let chest of chests) {
    if (chest.back > time || hypot(chest.x - p.x, chest.y - p.y) > 6.7)
      continue;
    chest.back = time + 24;
    p.shield = true;
    if (!hunt) collect(p, 2);
    tone(1240);
    burst(me, "#ffeb40", 24);
    flash(hunt ? "Щит получен" : "Щит и +2 ◆");
  }
}
function updateRanking() {
  let sorted = hunt
    ? [...players].sort((a, b) => b.coins - a.coins || b.t.score - a.t.score)
    : [...teams].sort((a, b) => b.score - a.score);
  me.rank = sorted.indexOf(hunt ? me : me.t) + 1;
  rank.replaceChildren(
    ...sorted
      .filter((t) => hunt || t.score)
      .slice(0, 3)
      .map((t) => {
        let el = document.createElement("div");
        el.style.background = hunt ? t.t.col : t.col;
        el.textContent = hunt
          ? t.tag + "  " + t.coins + " ◆"
          : t.name + "  " + t.score.toFixed(1) + "%";
        return el;
      }),
  );
}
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
  layoutGame(true);
  hunt = modeIndex === 3;
  matchEnd = hunt ? 60 : 90;
  wide = false;
  zoom.setAttribute("aria-pressed", "false");
  menu.hidden = panel.hidden = true;
  help.textContent = "Ⅱ";
  dash.hidden = false;
  timed = modeIndex !== 0;
  team = modeIndex === 2;
  time = cool = freeze = kills = area = notice = 0;
  drag = null;
  running = false;
  loops = alertUntil = magnet = maxScore = combo = peak = 0;
  lastKill = -10;
  fx = [];
  dirty = false;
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
      coins: 0,
      pad: 0,
      sprint: 0,
      shield: false,
      role: i % 3,
      think: 0,
      tag: team ? ["Ты", "Рэй", "Бим", "Мио", "Фокс", "Пикс"][i] : t.name,
    };
  });
  me = players[0];
  items = Array.from({ length: 6 }, (_, i) => [
    O + 65 * cos((i * T) / 6),
    O + 65 * sin((i * T) / 6),
    i % 2,
  ]);
  scatter();
  refresh();
  tone(520);
  hud();
  draw();
}
function refresh() {
  dirty = false;
  for (let t of teams) {
    if (t.shape && !t.changed) continue;
    t.changed = false;
    let count = 0;
    for (let i = 0; i < L; i++) {
      mask[i] = +(land[i] === t.id);
      count += mask[i];
    }
    t.score = (count * 100) / area;
    let path = (t.shape = new Path2D());
    t.rings = [];
    if (!count) continue;
    for (let polygon of outline.contour(mask, 0.5).coordinates) {
      let rings = [];
      t.rings.push(rings);
      for (let ring of polygon) {
        let pts = ring.filter((_, i) => i % 4 === 0);
        if (pts.length < 3) pts = ring;
        rings.push(pts);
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
  }
  updateRanking();
  maxScore = Math.max(maxScore, me.t.score);

  if (me.t.score > best) {
    best = me.t.score;
    localStorage.loopBest = best;
  }
}
function claim(p) {
  let id = p.t.id,
    end = 0;
  for (let i = 0; i < L; i++) mask[i] = +(land[i] === id);
  for (let v of p.path) stamp(mask, v.x, v.y, v.w || 2.4, 1);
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
    if (mask[i] !== 2 && land[i] !== 255 && land[i] !== id) {
      if (land[i]) teams[land[i] - 1].changed = true;
      land[i] = id;
      p.t.changed = true;
    }
  p.path = [];
  dirty = true;
  if (p === me) {
    loops++;
    burst(p, "#fff");
    tone(610 + (loops % 5) * 60);
    notice = time + 0.6;
  }
}
function down(p, by) {
  if (p.shield && by && p.t.score > 0) {
    p.shield = false;
    p.path = [];
    revive(p);
    tone(300);
    burst(p, "#ffdf17");
    flash("Щит вернул на базу");
    return;
  }
  burst(p, p.t.col, 26);
  p.dead = true;
  p.path = [];
  p.back = time + 3;
  if (by === me && p !== me) {
    kills++;
    combo = time - lastKill < 8 ? combo + 1 : 1;
    peak = Math.max(combo, peak);
    lastKill = time;
    flash(combo > 1 ? "Серия ×" + combo : "Выбит " + p.tag);
    tone(840);
  }
  if (p === me && (team || hunt)) {
    p.sprint = 0;
    tone(170);
    cool = 0;
  }
  if (team || hunt) return;
  p.t.changed = true;
  if (p === me) {
    finish(by === p ? "Ты пересёк свой след" : "Ты выбыл");
    return;
  }
  for (let i = 0; i < L; i++) if (land[i] === p.t.id) land[i] = 0;
  dirty = true;
}
function revive(p) {
  let k = land.indexOf(p.t.id);
  if (k < 0) {
    if (!hunt) return;
    let spot = place(140, Math.random() * T);
    for (let i = 0; i < 32; i++) {
      let b = place(45 + Math.random() * 123, Math.random() * T);
      if (land[at(b.x, b.y)] === 0) {
        spot = b;
        break;
      }
    }
    p.t.x = spot.x;
    p.t.y = spot.y;
    stamp(land, spot.x, spot.y, 12, p.t.id);
    for (let t of teams) t.changed = true;
    dirty = true;
    k = at(spot.x, spot.y);
  }
  let pick = at(p.t.x, p.t.y);
  if (land[pick] !== p.t.id) pick = k;
  p.x = (pick % N) + 0.5;
  p.y = Math.floor(pick / N) + 0.5;
  p.dead = false;
  p.route = null;
  p.think = 0;
  p.hunt = false;
  p.a = p.goal = atan2(O - p.y, O - p.x);
}
// Pick a route through unclaimed land or across a rival's border.
// Rescore at reaction intervals, not on every rendered frame.
function bot(p, dt, speed) {
  if (time < p.think) return;
  let skill = difficulty;
  p.think = time + [0.23, 0.14, 0.085][skill] + Math.random() * 0.04;
  let id = p.t.id,
    home = !p.path.length;
  let dist = (b) => hypot(b.x - p.x, b.y - p.y);
  let aim = (b) => atan2(b.y - p.y, b.x - p.x);
  let target = null,
    range = [33, 54, 75][skill] * (p.role === 1 ? 1.26 : 1),
    danger = Infinity;
  for (let b of players) {
    if (b.dead || b.t === p.t) continue;
    if (b !== me || time > [12, 6, 3][skill]) {
      for (let j = 0; j < b.path.length; j += 3) {
        let v = b.path[j],
          d = dist(v);
        if (d < range) {
          range = d;
          target = v;
        }
      }
    }
    for (let j = 0; j < p.path.length; j += 5) {
      let v = p.path[j];
      danger = Math.min(
        danger,
        hypot(v.x - b.x - 4 * cos(b.a), v.y - b.y - 4 * sin(b.a)),
      );
    }
  }
  if (home) {
    p.returning = false;
    if (!p.route || time > p.until || dist(p.route) < 6) {
      let high = -Infinity;
      for (let i = 0; i < 24; i++) {
        let a = (i * T) / 24,
          r = 42 + Math.random() * 32,
          x = p.x + r * cos(a),
          y = p.y + r * sin(a);
        if (hypot(x - O, y - O) > R - 12) continue;
        let value = Math.random() * 25 + cos(a - p.a) * 7;
        for (let k = 10; k <= r; k += 10) {
          let owner = land[at(p.x + k * cos(a), p.y + k * sin(a))];
          value += owner === id ? -6 : owner ? 10 : 4;
        }
        for (let b of players)
          if (b !== p && !b.dead) {
            let d = hypot(x - b.x, y - b.y);
            if (b.t === p.t) value -= Math.max(0, 58 - d);
            else if (p.role === 1) value += Math.max(0, 90 - d) * 0.37;
            else value -= Math.max(0, 48 - d);
          }
        if (value > high) {
          high = value;
          p.route = { x, y };
        }
      }
      p.until = time + 2.6;
    }
    p.out = p.a;
    p.side = Math.random() < 0.5 ? 1 : -1;
  }
  let len = p.path.length,
    limit = [46, 32, 28][p.role];
  if (
    !home &&
    (len > limit + 24 || danger < 23 || hypot(p.x - O, p.y - O) > R - 10)
  )
    p.returning = true;
  let goal = aim(p.route || p.t);
  p.hunt = false;
  if (
    target &&
    (!p.returning || range < Math.min(14, danger)) &&
    (danger > 17 || range < danger)
  ) {
    goal = aim(target);
    p.hunt = true;
    p.route = null;
  } else if (p.returning) {
    let cost = Infinity;
    for (let i = 0; i < 32; i++) {
      let a = (i * T) / 32;
      for (let r = 2; r < 180; r += 3) {
        let x = p.x + r * cos(a),
          y = p.y + r * sin(a);
        if (hypot(x - O, y - O) > R) break;
        if (land[at(x, y)] === id) {
          let score = r - 9 * cos(a - p.a);
          if (score < cost) {
            cost = score;
            goal = a;
          }
          break;
        }
      }
    }
    if (cost === Infinity) goal = aim(p.path[0]);
  } else if (!home)
    goal = p.out + p.side * (0.35 + Math.min(2, (len / limit) * 1.6));
  if (hunt && !p.returning && !p.hunt) {
    let best = home ? 135 : 31;
    for (let jewel of gems) {
      if (jewel.back > time) continue;
      let d = dist(jewel) + 4 * (1 - cos(aim(jewel) - p.a));
      if (d < best) {
        best = d;
        goal = aim(jewel);
      }
    }
  }
  // Simulate candidate headings with the same turning radius used in play.
  let high = -Infinity;
  for (let offset of [
    0,
    0.45,
    -0.45,
    0.95,
    -0.95,
    1.55,
    -1.55,
    2.1,
    -2.1,
    PI,
  ]) {
    let a = goal + offset,
      x = p.x,
      y = p.y,
      dir = p.a,
      score = 12 * cos(offset) + 2 * cos(a - p.a);
    for (let k = 1; k <= 8; k++) {
      let diff = a - dir;
      dir += Math.max(-0.4, Math.min(0.4, atan2(sin(diff), cos(diff))));
      x += speed * 0.05 * cos(dir);
      y += speed * 0.05 * sin(dir);
      if (hypot(x - O, y - O) > R - 1) {
        score -= 140 / k;
        break;
      }
      if (land[at(x, y)] === id) {
        if (!home) score += p.hunt ? 1 : 15;
        break;
      }
      let risk = false;
      for (let i = 0; i < len - 7; i += 2) {
        let v = p.path[i];
        if ((v.x - x) ** 2 + (v.y - y) ** 2 < 25) {
          risk = true;
          break;
        }
      }
      if (risk) {
        score -= 200 / k;
        break;
      }
    }
    if (score > high) {
      high = score;
      p.goal = a;
    }
  }
}
function move(p, dt) {
  if (p.dead) {
    if ((team || hunt) && time >= p.back) revive(p);
    return;
  }
  let speed =
    p === me
      ? cool - time > 5.2
        ? 64
        : 34
      : freeze > time && p.t !== me.t
        ? 11
        : [23, 28, 33][difficulty];
  if (p.sprint > time) speed *= 1.44;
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
    if (last) {
      claim(p);
      p.route = null;
      p.think = 0;
    }
  } else {
    if (!last) p.path.push(old);
    if (!last || hypot(last.x - p.x, last.y - p.y) >= 0.9)
      p.path.push({ x: p.x, y: p.y, w: p === me && magnet > time ? 6 : 2.4 });
  }
  interact(p);
  if (p === me)
    for (let item of items)
      if (hypot(item[0] - p.x, item[1] - p.y) < 6) {
        if (item[2]) {
          magnet = time + 8;
          flash("Широкий след · 8 с");
        } else {
          freeze = time + 5;
          flash("Заморозка · 5 с");
        }
        burst(me, "#ffdf40");
        let nextSpot = freeSpot();
        item[0] = nextSpot.x;
        item[1] = nextSpot.y;
        tone(950);
      }
}
function steer(x, y) {
  if (state !== "run" || me.dead || hypot(x, y) < 0.1) return;
  me.goal = atan2(y / (view?.tilt || 1), x);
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
    if (state === "fitting") exitShop();
    else if (state === "career" || state === "select") reset();
    else if (state === "pause") {
      if (home.hidden) reset();
      else resume();
    } else if (state === "run") pause();
    return;
  }
  if (state !== "run") return;
  if (dirs[e.code]) {
    keys.add(e.code);
    keyboard();
  }
  if (!e.repeat && e.code === "KeyV") zoom.click();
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
    (hunt ? me.coins + " ◆" : me.t.score.toFixed(1) + "%") +
    "  ·  #" +
    me.rank +
    "  ·  ✖ " +
    kills +
    (!hunt ? "  ·  " + me.coins + " ◆" : "") +
    (me.shield ? "  🛡" : "") +
    (timed ? "\n⏱ " + Math.ceil(Math.max(0, matchEnd - time)) + " с" : "") +
    (freeze > time ? "  ❄ " + Math.ceil(freeze - time) + " с" : "");
  if (stats.textContent !== txt) stats.textContent = txt;
  let label = cool > time ? String(Math.ceil(cool - time)) : symbol("bolt");
  if (dash.dataset.label !== label) {
    dash.dataset.label = label;
    dash.innerHTML = label;
  }
}
function draw(dt = 0.016) {
  c.clearRect(0, 0, W, H);
  let s = Math.max(1.7, Math.min(5, Math.min(W, H) / (wide ? 220 : 145)));
  fx = fx.filter((v) => time - v.start < 0.55);
  if (view) {
    view.game(performance.now() / 1000, dt);
    s = view.scale;
    c.font = "13px r";
    c.textAlign = "center";
    c.lineWidth = 3.5;
    c.strokeStyle = "#ffffffee";
    c.lineJoin = "round";
    for (let p of players)
      if (p !== me && !p.dead) {
        let x = W / 2 + (p.x - me.x) * s,
          y = H / 2 + (p.y - me.y) * s * view.tilt - 10 * s;
        c.fillStyle = p.hunt ? "#bc1247" : ink;
        let text = (p.hunt ? "! " : "") + p.tag;
        c.strokeText(text, x, y);
        c.fillText(text, x, y);
      }
  } else {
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
    for (let i = 0; i < me.path.length; i++) {
      let v = me.path[i];
      if (v.w === 6) disk(v.x, v.y, 6, "#ffcd32");
      if (profile.style === 1 && i % 6 === 0) disk(v.x, v.y, 1.45, "white");
      if (profile.style === 2)
        disk(v.x, v.y, 1.6, "hsl(" + i * 5 + " 94% 65%)");
      if (profile.style === 3 && (i + Math.floor(time * 15)) % 12 < 4)
        disk(v.x, v.y, 1.8, "#ffeb51");
    }
    for (let obj of [...gems, ...chests, ...pads]) {
      if (obj.back > time) continue;
      c.fillStyle = pads.includes(obj) ? "#ff2789" : "#7a22ea";
      c.fillText(
        pads.includes(obj) ? "»" : gems.includes(obj) ? "◆" : "🎁",
        obj.x,
        obj.y + 2,
      );
    }
    for (let [x, y, gold] of items) {
      disk(x, y, 5, "#fff");
      c.fillStyle = gold ? "#ff9900" : "#3472f8";
      c.fillText(gold ? "★" : "❄", x, y + 2.7);
    }
    fx = fx.filter((v) => time - v.start < 0.55);
    for (let v of fx) {
      let age = time - v.start;
      disk(v.x + age * v.vx, v.y + age * v.vy, 1.45 * (1 - age / 0.55), v.col);
    }
    c.font = Math.max(3, 12 / s) + "px r";
    for (let p of [...players].reverse())
      if (!p.dead) {
        if (p !== me) {
          c.fillStyle = p.hunt ? "#b31a49" : ink;
          c.fillText((p.hunt ? "! " : "") + p.tag, p.x, p.y - 7);
        } else if (cool - time > 5.2) disk(p.x, p.y, 8, "#fff673bb");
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
  }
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
      disk(a, b, p === me ? 4 : 3, p === me ? ink : p.t.col);
    }
  for (let v of chests)
    if (v.back <= time)
      disk(x + ((v.x - O) * r) / O, y + ((v.y - O) * r) / O, 2.4, "#ff9b0a");
  let threat =
    me.path.length &&
    players.some(
      (b) =>
        !b.dead &&
        b.t !== me.t &&
        me.path.some(
          (v, i) => i % 4 === 0 && (v.x - b.x) ** 2 + (v.y - b.y) ** 2 < 490,
        ),
    );
  function hint(text, y, warning = false) {
    c.save();
    c.font = "15px r";
    c.textAlign = "center";
    c.textBaseline = "middle";
    let w = c.measureText(text).width + 26;
    c.fillStyle = warning ? "#af1946ee" : "#152b72e5";
    c.beginPath();
    c.roundRect(W / 2 - w / 2, y - 17, w, 34, 17);
    c.fill();
    c.fillStyle = "#fff";
    c.fillText(text, W / 2, y + 1);
    c.restore();
  }
  if (threat || alertUntil > time || magnet > time)
    hint(
      threat
        ? "След в опасности!"
        : alertUntil > time
          ? feed
          : "★ " + Math.ceil(magnet - time) + " с",
      H * 0.33,
      !!threat,
    );
  if (!running || me.dead || notice > time)
    hint(
      me.dead
        ? "Возрождение через " + Math.ceil(me.back - time)
        : !running
          ? "Веди пальцем или кликни"
          : "Захвачено!",
      H / 2 + Math.min(H * 0.25, 26 * s + 20),
    );
  if (drag && drag.dx !== undefined) {
    disk(drag.x, drag.y, 43, "#17244730");
    disk(drag.x + drag.dx, drag.y + drag.dy, 17, "#ffffffcc");
  }
}
function finish(title) {
  state = "end";
  hud();
  zoom.hidden = true;
  dialog(title, summary(title), "Ещё раз", start);
}
function pause() {
  let run = state === "run";
  state = "pause";
  menu.hidden = true;
  home.hidden = !run;
  dialog(
    run ? "Пауза" : "Как играть",
    "Веди пальцем, мышью или клавишами WASD. Замкни петлю на своей земле. Перережь след соперника и береги свой. В 3 на 3 союзники делят землю.\n\n⚡ Рывок — пробел или кнопка. Розовые дорожки ускоряют всех. ❄ Заморозка на 5 с. ★ Широкий след на 8 с.\n\nСундук спасает от одного обрыва следа и возвращает домой. Кристаллы открывают головные уборы. В режиме «Кристаллы» можно возрождаться. При равном счёте решает площадь.\n\nКнопка с рамкой или V меняет ракурс.",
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
  grab = null;
  state = "menu";
  layoutGame(false);
  c.clearRect(0, 0, W, H);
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
    if (team && teams.some((t) => !t.score)) {
      finish(me.t.score ? "Победа!" : "База потеряна");
      return;
    }
    for (let p of players)
      if (!p.dead && !p.t.score) {
        down(p, null);
        if (state !== "run") return;
      }
  }
  if (players.slice(1).every((p) => p.dead) && !team && !hunt)
    finish("Победа!");
  else if (timed && time >= matchEnd)
    finish(me.rank === 1 ? "Победа!" : "Время вышло");
}
let last = 0,
  lastIntro = 0;
function frame(now) {
  let dt = Math.min(0.07, (now - last) / 1000);
  last = now;
  if (!inArena()) {
    if (now - lastIntro > 1000 / 45) {
      preview(now / 1000);
      lastIntro = now;
    }
  } else if (state === "run" && !running) draw(dt);
  else if (state === "run" && running) {
    let elapsed = dt;
    while (dt > 0 && state === "run") {
      let d = Math.min(dt, 0.015);
      tick(d);
      dt -= d;
    }
    if (state === "run") hud();
    draw(elapsed);
  }
  requestAnimationFrame(frame);
}
onresize = resize;
resize();
select();
icon();
requestAnimationFrame(frame);
