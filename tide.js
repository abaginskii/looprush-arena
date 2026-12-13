// Persistent options are independent of match and career data.
const pref = {
  night: true,
  music: false,
  mute: false,
  quality: 0,
  sensitivity: 1,
  nick: "Ты",
  power: 0,
  guide: true,
  mode: 0,
  wide: false,
  ...JSON.parse(localStorage.tideOptions || "{}"),
};
function savePref() {
  localStorage.tideOptions = JSON.stringify(pref);
}
const improvements = [
  "Чувствительность свайпа можно настроить под длину движения пальца.",
  "Пунктир показывает траекторию поворота с учётом скорости.",
  "Экономный режим снижает нагрузку на графику, сохраняя чёткость текста.",
  "Игра запоминает отключение звука.",
  "После перезагрузки возвращаются выбранные режим и ракурс.",
  "При возрождении игра ищет безопасную часть базы подальше от соперников.",
  "Союзник в 3 на 3 помогает перехватывать угрозы твоему следу.",
  "Боты на «Норме» и «Эксперте» ускоряются при погоне и спасении.",
  "Боты на «Эксперте» отдают приоритет незащищённым следам.",
  "На мини-карте видны открытые следы и активные предметы.",
  "Нажатие на карту увеличивает её. Клавиша M делает то же самое.",
  "Последние пять секунд отмечены звуком и обратным отсчётом.",
  "Твоя строка не пропадает из рейтинга за пределами тройки лидеров.",
  "После замыкания петли видно, сколько процентов она принесла.",
  "Лента событий показывает, кто перерезал чей след.",
  "Круговая шкала показывает, когда снова доступен рывок.",
  "В карьере виден прогресс по каждому достижению.",
  "Рекорды сохраняются отдельно для шести режимов.",
  "В итогах матча видны лучшая петля и самая длинная серия.",
  "Из паузы можно сразу перезапустить матч.",
];
const additions = [
  "Маяк. Золотой круг перемещается каждые 15 секунд. Будь в нём один или закрась центр, пока круг пуст. Побеждает лидер по времени контроля.",
  "Дзен. Рисуй без ботов. При ошибке вернёшься на базу. Заверши сессию из паузы, чтобы сохранить рисунок в PNG.",
  "Возврат. Кнопка ↶ или Q переносит на базу, стирая незавершённую петлю.",
  "Импульс. Вместо возврата можно выбрать в настройках волну, отталкивающую и замедляющую соперников.",
  "Магнит. Красная подкова притягивает кристаллы на 9 секунд.",
  "Кристальный дождь. Каждые 25 секунд появляются 12 временных кристаллов.",
  "Парные порталы. Внутри фиолетового кольца нажми кнопку портала или E. Петля сбросится.",
  "Лунная бухта. Меняй ночное освещение на дневное в настройках.",
  "Неоновые наушники в гардеробе. Нажми на баланс кристаллов для примерки.",
  "Музыка. Включи мелодию в настройках. В последние секунды матча она ускорится.",
  "История десяти последних матчей в карьере.",
  "Собственный ник в настройках и таблице лидеров.",
  "Звания за уровни. В карьере видно, сколько осталось до повышения.",
  "Эмоции. Нажимай ☺ или F во время игры. Соседи ответят.",
  "Заказ. Перережь след соперника с меткой 🎯 и получи 3 кристалла в гардероб.",
];
const titleList = [
  "Юнга",
  "Штурман",
  "Капитан",
  "Коммодор",
  "Адмирал",
  "Легенда бухты",
];
function titleName() {
  return titleList[Math.min(5, Math.floor(profile.xp / 450))];
}
function addAction(label, action) {
  const el = document.createElement("button");
  el.textContent = label;
  el.onclick = action;
  options.append(el);
  return el;
}
function info(label, copy, back = reset) {
  state = "select";
  menu.hidden = home.hidden = true;
  dialog(label, copy, "Назад", back);
}
function release(page = 0, back = reset) {
  info("Лунная бухта", page ? "20 улучшений" : "15 новинок", back);
  addAction("Герои и сундуки", () =>
    info(
      "Герои и сундуки",
      "Открой два бесплатных сундука в меню. В первом точно есть новый герой. Дальше шанс 30%. После двух сундуков без героя следующий гарантирует нового, пока не соберёшь всех.\n\nУ каждого закрытого редкого героя 4 билета в розыгрыше, у эпического 2, у легендарного 1. Дубликатов нет.\n\nВыбери героя или испытай его в пробном матче без наград. В бою замыкай петли и нажимай R или кнопку рядом с рывком. Каждые 20 кубков повышают ранг героя.",
      () => release(page, back),
    ),
  );
  addAction(page ? "Показать 15 новинок" : "Показать 20 улучшений", () =>
    release(1 - page, back),
  );
  const list = document.createElement("ol");
  for (const text of page ? improvements : additions) {
    let row = document.createElement("li");
    row.textContent = text;
    list.append(row);
  }
  options.append(list);
}
function settings() {
  info("Настройки", "");
  const input = document.createElement("input");
  input.maxLength = 10;
  input.setAttribute("aria-label", "Имя игрока");
  input.placeholder = "Имя игрока";
  input.value = pref.nick;
  input.onfocus = () => input.select();
  input.oninput = () => {
    pref.nick = input.value.trim().slice(0, 10) || "Ты";
    savePref();
  };
  const caption = document.createElement("label");
  caption.textContent = "Имя в игре";
  caption.append(input);
  options.append(caption);
  const cycleSetting = (name, key, labels, update) => {
    const label = () => name + "  ·  " + labels[+pref[key]] + "  ›";
    let btn = addAction(label(), () => {
      pref[key] =
        typeof pref[key] === "boolean"
          ? !pref[key]
          : (pref[key] + 1) % labels.length;
      savePref();
      btn.textContent = label();
      update?.();
      tone(490);
    });
  };
  cycleSetting("Арена", "night", ["Солнечный пляж", "Лунная бухта"], splash);
  cycleSetting("Способность Q", "power", ["↶ Возврат", "◎ Импульс"]);
  cycleSetting("Музыка", "music", ["Выкл", "Вкл"], () => {
    if (pref.music) {
      muted = pref.mute = false;
      savePref();
      icon();
      tone(520);
    }
  });
  cycleSetting("Свайп", "sensitivity", ["Плавный", "Обычный", "Быстрый"]);
  cycleSetting("Подсказка поворота", "guide", ["Выкл", "Вкл"]);
  cycleSetting("Графика", "quality", ["Высокая", "Экономная"], resize);
  addAction("Что нового · 15 + 20", () => release(0, settings)).className =
    "active";
}
function careerDetails() {
  let tier = Math.floor(profile.xp / 450);
  let list = document.createElement("div");
  list.className = "scores";
  const bars = [
    profile.maxLoops || 0,
    profile.maxChain || 0,
    Math.floor(best),
    profile.wins,
    profile.rounds,
  ];
  medals.forEach((v, i) => {
    let completed = profile.badges.includes(i),
      n = [5, 2, 10, 1, 10][i];
    let val = completed ? n : Math.min(bars[i], n);
    let entry = document.createElement("div");
    entry.innerHTML =
      "<b>" +
      (completed ? "★ " : "") +
      v +
      "</b> · " +
      goals[i] +
      '<progress max="' +
      n +
      '" value="' +
      val +
      '"></progress>';
    list.append(entry);
  });
  desc.textContent =
    pref.nick +
    " · " +
    titleName() +
    (tier < 5
      ? " · " + (450 - (profile.xp % 450)) + " опыта до повышения"
      : "") +
    "\n" +
    desc.textContent;
  addAction("История и рекорды", showHistory);
  options.append(list);
}
function showHistory() {
  info(
    "Журнал игры",
    titles
      .map((v, i) => v + "  ·  " + (profile.records?.[i] || "—"))
      .join("\n") +
      "\n\nПоследние матчи\n" +
      (profile.matches?.join("\n") || "Заверши первый матч"),
    () => {
      reset();
      careerBtn.onclick();
    },
  );
}
function results(title) {
  profile.records ??= {};
  profile.matches ??= [];
  const unit = hunt ? " ◆" : beacon ? " с" : "%",
    score = hunt ? me.coins : beacon ? me.hold : maxScore;
  let record = score > parseFloat(profile.records[modeIndex] || 0);
  if (record) profile.records[modeIndex] = score.toFixed(hunt ? 0 : 1) + unit;
  profile.maxLoops = Math.max(profile.maxLoops || 0, loops);
  profile.maxChain = Math.max(profile.maxChain || 0, peak);
  profile.matches.unshift(
    titles[modeIndex] +
      " · " +
      (zen ? "Дзен" : "#" + me.rank) +
      " · " +
      score.toFixed(hunt ? 0 : 1) +
      unit +
      " · " +
      Math.floor(time) +
      " с",
  );
  profile.matches.length = Math.min(10, profile.matches.length);
  return (
    (record ? "★ Новый рекорд · " + profile.records[modeIndex] + "\n" : "") +
    "Лучшая петля " +
    largest.toFixed(2) +
    "% · Серия ×" +
    peak +
    "\n" +
    (beacon ? "Контроль " + me.hold.toFixed(1) + " с\n" : "")
  );
}
let beat = 0,
  nextBeat = 0;
function scoreMusic() {
  if (!pref.music || muted || !audio || state === "pause" || document.hidden)
    return;
  let now = audio.currentTime;
  if (nextBeat > now) return;
  let step = state === "run" && timed && matchEnd - time < 12 ? 0.152 : 0.202;
  nextBeat = now + step;
  const riff = [
    0,
    7,
    12,
    16,
    14,
    null,
    12,
    7,
    9,
    12,
    null,
    16,
    19,
    16,
    14,
    null,
    5,
    9,
    12,
    17,
    16,
    12,
    null,
    9,
    7,
    11,
    14,
    19,
    null,
    14,
    11,
    7,
  ];
  let i = beat++ % 32;
  function pluck(n, gain, duration, wave) {
    const o = audio.createOscillator(),
      v = audio.createGain();
    o.type = wave;
    o.frequency.value = 261.63 * 2 ** (n / 12);
    v.gain.setValueAtTime(0.0001, now);
    v.gain.exponentialRampToValueAtTime(gain, now + 0.015);
    v.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    o.connect(v);
    v.connect(audio.destination);
    o.start(now);
    o.stop(now + duration);
  }
  if (riff[i] !== null) pluck(riff[i], 0.023, step * 2.7, "sine");
  if (i % 4 === 0)
    pluck([-12, -15, -19, -17][i >> 3], 0.038, step * 3.5, "triangle");
}
let beacon = false,
  zen = false,
  zone,
  zoneStep,
  owner,
  portals = [],
  magnets = [],
  pull = 0,
  abilityAt = 0,
  pulse,
  marked,
  rewarded,
  showerAt,
  shower = [],
  logData = [],
  faceIndex = 0,
  largeMap = false,
  mapSize,
  largest,
  added,
  clockMark,
  checkpoint = 0;
function startTide() {
  beacon = modeIndex === 4;
  zen = modeIndex === 5;
  timed = !zen && modeIndex !== 0;
  matchEnd = beacon ? 75 : hunt ? 60 : 90;
  zoneStep = -1;
  owner = pulse = zone = null;
  largeMap = false;
  marked = null;
  rewarded = false;
  pull = abilityAt = largest = added = checkpoint = 0;
  clockMark = 99;
  showerAt = 25;
  shower = [];
  logData = [];
  portals = [place(111, 1.66), place(111, 1.66 + PI)];
  magnets = [place(40, -1.13), place(86, 2.77), place(146, 1.05)];
}
function preparePlayers() {
  me.tag = pref.nick;
  if (!team) me.t.name = pref.nick;
  for (let p of players) {
    p.hold = 0;
    p.slow = 0;
    p.nextDash = 0;
    p.emojiUntil = 0;
  }
  marked = players.find((p) => p.t !== me.t);
  if (beacon) moveZone();
}
function moveZone() {
  zoneStep = Math.floor(time / 15);
  zone = place(58, zoneStep * 2.4 + 0.22);
  if (zoneStep > 0) {
    flash("Маяк переместился");
    tone(670);
  }
}
function eventLog(s) {
  logData.unshift({ text: s, end: time + 3.1 });
  logData.length = Math.min(logData.length, 2);
}
function playTide(dt) {
  if (beacon) {
    if (Math.floor(time / 15) !== zoneStep && time < matchEnd) moveZone();
    const crowd = players.filter(
      (p) => !p.dead && hypot(p.x - zone.x, p.y - zone.y) < 18,
    );
    owner =
      crowd.length === 1
        ? crowd[0]
        : crowd.length
          ? null
          : players.find((p) => !p.dead && p.t.id === land[at(zone.x, zone.y)]);
    if (owner) owner.hold += dt;
    if (time > checkpoint) {
      updateRanking();
      checkpoint = time + 0.2;
    }
  }
  if (timed) {
    let mark = Math.ceil(matchEnd - time);
    if (mark !== clockMark && mark <= 5 && mark > 0) {
      tone(420 + (5 - mark) * 100);
      clockMark = mark;
    }
  }
  if (!zen && !rewarded && (!marked || marked.dead))
    marked = players.find((p) => p.t !== me.t && !p.dead);
  if (time >= showerAt) {
    showerAt += 25;
    const origin = place(55, Math.random() * T);
    shower = Array.from({ length: 12 }, (_, i) => ({
      x: origin.x + 32 * cos((i * T) / 12),
      y: origin.y + 32 * sin((i * T) / 12),
      back: 0,
      ends: time + 10,
    }));
    flash("Кристальный дождь · 10 с");
    tone(1150);
  }
  if (shower.length && time >= shower[0].ends) shower = [];
}
function collectExtras(p) {
  if (p === me) {
    for (let m of magnets)
      if (time >= m.back && hypot(m.x - p.x, m.y - p.y) < 6) {
        m.back = time + 24;
        pull = time + 9;
        tone(790);
        flash("Магнит · 9 с");
        burst(me, "#ff3159");
      }
  }
  if (p === me || hunt)
    for (let drop of shower) {
      if (
        drop.back > time ||
        hypot(drop.x - p.x, drop.y - p.y) > pickupRadius(p)
      )
        continue;
      drop.back = Infinity;
      collect(p, 1);
      if (hunt) updateRanking();
      if (p === me) {
        tone(1030);
        burst(me, "#ffe33a", 6);
      }
    }
}
function nearGate() {
  return portals.findIndex((v) => hypot(v.x - me.x, v.y - me.y) < 15);
}
function teleport() {
  if (!running || me.dead || state !== "run" || me.gate > time) return;
  let i = nearGate();
  if (i === -1) return;
  me.gate = time + 4;
  let to = portals[1 - i];
  me.path = [];
  me.x = to.x;
  me.y = to.y;
  me.a = me.goal = atan2(O - me.y, O - me.x);
  burst(me, "#ad64ff", 30);
  flash("Портал · петля сброшена");
  tone(1150);
}
function skillUse() {
  if (!running || me.dead || state !== "run" || abilityAt > time) return;
  if (pref.power === 0 || zen) {
    if (!me.path.length) {
      flash("Ты уже дома");
      return;
    }
    me.path = [];
    revive(me);
    flash("Возврат на базу");
    burst(me, "#a4fcff", 25);
    abilityAt = time + 16;
  } else {
    pulse = { x: me.x, y: me.y, start: time };
    abilityAt = time + 12;
    for (let p of players)
      if (p.t !== me.t && !p.dead && hypot(p.x - me.x, p.y - me.y) < 43) {
        p.goal = p.a = atan2(p.y - me.y, p.x - me.x);
        p.slow = time + 2.6;
        p.think = time + 0.8;
        p.sprint = 0;
      }
    flash("Импульс");
  }
  tone(270);
}
function react() {
  if (state !== "run" || me.dead) return;
  me.emoji = ["❤️", "😼", "👋", "🔥"][faceIndex++ % 4];
  me.emojiUntil = time + 1.6;
  for (let p of players.slice(1))
    if (!p.dead && hypot(me.x - p.x, me.y - p.y) < 74) {
      p.emoji = p.t === me.t ? "❤️" : p.hunt ? "😈" : "👀";
      p.emojiUntil = time + 2.2;
    }
  tone(875);
  if (!running) draw();
}
function saferBase(p, k) {
  let best = -Infinity,
    winner = k;
  function check(i) {
    if (land[i] !== p.t.id) return;
    let x = i % N,
      y = Math.floor(i / N),
      distance = 55;
    for (let b of players)
      if (!b.dead && b.t !== p.t)
        distance = Math.min(distance, hypot(b.x - x, b.y - y));
    let value = distance - 0.2 * hypot(p.t.x - x, p.t.y - y);
    for (let d of [6, -6, 6 * N, -6 * N])
      if (land[i + d] !== p.t.id) value -= 6;
    if (value > best) {
      best = value;
      winner = i;
    }
  }
  check(k);
  check(at(p.t.x, p.t.y));
  for (let i = 0; i < land.length; i += 397) check(i);
  return winner;
}
function tactical(p, dist, aim, goal) {
  if (p.returning || p.hunt) return goal;
  if (beacon) {
    if (dist(zone) < 15) return aim(zone) + 1.2;
    if (dist(zone) < 115 || !p.path.length) return aim(zone);
  }
  if (team && p.role === 1) {
    let ally = players.find(
      (v) => v !== p && v.t === p.t && v.path.length > 9 && !v.dead,
    );
    if (ally)
      for (let foe of players) {
        if (foe.dead || foe.t === p.t || dist(foe) > 62) continue;
        if (
          ally.path.some(
            (v, i) => i % 6 === 0 && hypot(foe.x - v.x, foe.y - v.y) < 28,
          )
        ) {
          let intercept = foe.path.at(-5) || foe;
          return aim(intercept);
        }
      }
  }
  return goal;
}
function postcard() {
  let image = document.createElement("canvas"),
    g = image.getContext("2d");
  image.width = 1080;
  image.height = 1260;
  let grad = g.createLinearGradient(0, 0, 0, 1260);
  grad.addColorStop(0, "#1c176c");
  grad.addColorStop(1, "#3067cd");
  g.fillStyle = grad;
  g.fillRect(0, 0, 1080, 1260);
  g.textAlign = "center";
  g.fillStyle = "white";
  g.font = "86px logo";
  g.fillText("LOOP RUSH", 540, 136);
  g.save();
  g.translate(60, 163);
  g.scale(2.4, 2.4);
  g.fillStyle = pref.night ? "#242253" : "#dff8ef";
  g.beginPath();
  g.arc(O, O, R, 0, T);
  g.fill();
  g.strokeStyle = "white";
  g.lineWidth = 3;
  g.stroke();
  g.fillStyle = me.t.col;
  g.fill(me.t.shape, "evenodd");
  g.restore();
  g.fillStyle = "#ffec84";
  g.font = "39px r";
  g.fillText(
    pref.nick + "  ·  " + loops + "  ·  " + me.t.score.toFixed(1) + "%",
    540,
    1194,
  );
  let link = document.createElement("a");
  link.download = "looprush-zen.png";
  link.href = image.toDataURL();
  link.click();
}
function tideUI() {
  settingsBtn.onclick = settings;
  newBtn.onclick = () => release();
  powerUI.onpointerdown = skillUse;
  gateUI.onpointerdown = teleport;
  faceUI.onpointerdown = react;
}
function tideHUD() {
  let left = Math.ceil(abilityAt - time);
  let label = left > 0 ? String(left) : pref.power && !zen ? "◎" : "↶";
  if (powerUI.textContent !== label) powerUI.textContent = label;
  powerUI.setAttribute(
    "aria-label",
    pref.power && !zen ? "Импульс" : "Возврат",
  );
  gateUI.hidden = me.dead || me.gate > time || nearGate() < 0;
  dash.style.setProperty(
    "--ready",
    Math.min(1, 1 - (cool - time) / 6) * 360 + "deg",
  );
}
function mapTouch(x, y) {
  if (!mapSize) return false;
  if (hypot(x - mapSize.x, y - mapSize.y) < mapSize.r + 4 || largeMap) {
    largeMap = !largeMap;
    return true;
  }
  return false;
}
function drawMap(x, y, r) {
  c.save();
  c.translate(x, y);
  c.scale(r / O, r / O);
  for (let p of players) {
    if (p.dead || !p.path.length) continue;
    c.beginPath();
    for (let point of p.path) c.lineTo(point.x - O, point.y - O);
    c.lineWidth = (2 * O) / r;
    c.strokeStyle = p.t.col;
    c.stroke();
  }
  for (let p of portals) disk(p.x - O, p.y - O, (3 * O) / r, "#9b37ff");
  for (let m of magnets)
    if (time >= m.back) disk(m.x - O, m.y - O, (2 * O) / r, "#e73662");
  for (let v of shower)
    if (time >= v.back) disk(v.x - O, v.y - O, (1.8 * O) / r, "#fff");
  if (largeMap || hunt)
    for (let v of gems)
      if (time >= v.back) disk(v.x - O, v.y - O, (1.3 * O) / r, "#7a32de");
  if (zone) {
    disk(zone.x - O, zone.y - O, 23, "#ffb000");
    disk(zone.x - O, zone.y - O, 14, "#fffbbc");
  }
  if (marked && !rewarded && !marked.dead) {
    disk(marked.x - O, marked.y - O, (5 * O) / r, "#e12253");
    disk(marked.x - O, marked.y - O, (3 * O) / r, "#fff");
  }
  c.restore();
}
function drawExtras(s) {
  let tilt = view?.tilt || 1;
  const px = (v) => W / 2 + (v.x - me.x) * s,
    py = (v) => H / 2 + (v.y - me.y) * s * tilt;
  c.save();
  c.lineWidth = 2;
  c.textAlign = "center";
  c.textBaseline = "middle";
  function ellipse(v, r, stroke, fill) {
    c.beginPath();
    c.ellipse(px(v), py(v), r * s, r * s * tilt, 0, 0, T);
    c.fillStyle = fill;
    c.fill();
    c.strokeStyle = stroke;
    c.stroke();
  }
  if (zone) {
    ellipse(zone, 18, "#ffac17", "#ffda323a");
    let x = Math.max(36, Math.min(W - 36, px(zone))),
      y = Math.max(91, Math.min(H - 108, py(zone)));
    c.font = "15px r";
    c.fillStyle = "#542c00";
    c.strokeStyle = "#ffed72";
    c.lineWidth = 4;
    let msg = (owner ? owner.tag : "⚑") + " " + Math.ceil(15 - (time % 15));
    x = Math.max(66, Math.min(W - 66, x));
    y = Math.max(90, y - Math.min(s * 9, 45));
    c.strokeText(msg, x, y - 5);
    c.fillText(msg, x, y - 5);
  }
  if (pulse && time - pulse.start < 0.55)
    ellipse(pulse, (time - pulse.start) * 80, "#3acfff", "#d9ffff40");
  if (pickupRadius(me) > 5 && !me.dead)
    ellipse(me, pickupRadius(me), "#ff458b", "#ee42751a");
  for (const p of players)
    if (!p.dead && p.superEnd > time) {
      const radius = p.hero === 2 ? 68 : p.hero === 5 ? 72 : 8;
      ellipse(p, radius, crew[p.hero].color, crew[p.hero].color + "21");
    }
  if (!view) {
    for (let v of portals) ellipse(v, 9, "#7520ed", "#a058ff77");
    c.font = "20px sans-serif";
    for (let v of magnets) if (time >= v.back) c.fillText("🧲", px(v), py(v));
    for (let v of shower) if (time >= v.back) disk(px(v), py(v), 6, "#ffe929");
  }
  for (let p of players)
    if (!p.dead) {
      let icon =
        p.emojiUntil > time && p.emojiUntil - time < 1.7
          ? p.emoji
          : marked === p && !rewarded
            ? "🎯"
            : "";
      if (icon) {
        c.font = "19px sans-serif";
        c.fillText(icon, px(p), py(p) - s * 10 - 21);
      }
    }
  if (pref.guide && !me.dead && running) {
    let dir = me.a,
      x = me.x,
      y = me.y;
    const speed = (cool - time > 5.2 ? 64 : 34) * (me.sprint > time ? 1.44 : 1);
    for (let i = 0; i < 30; i++) {
      let d = me.goal - dir;
      dir += Math.min(0.12, Math.max(-0.12, atan2(sin(d), cos(d))));
      x += 0.015 * speed * cos(dir);
      y += 0.015 * speed * sin(dir);
      if (hypot(x - O, y - O) > R) break;
      if (i % 5 === 4 && hypot(x - me.x, y - me.y) > 8) {
        disk(px({ x }), py({ y }), 2.8, "#fff");
        disk(px({ x }), py({ y }), 1.9, ink);
      }
    }
  }
  c.font = "12px r";
  c.lineWidth = 3.5;
  c.strokeStyle = "#fff";
  c.fillStyle = ink;
  function caption(msg, x, y) {
    c.strokeText(msg, x, y);
    c.fillText(msg, x, y);
  }
  if (H > 480) {
    c.textAlign = "left";
    logData.forEach((v, i) => {
      if (v.end > time) caption(v.text, 14, 106 + i * 20);
    });
  }
  if (pull > time) {
    c.textAlign = "center";
    caption("Магнит · " + Math.ceil(pull - time) + " с", W / 2, H * 0.72);
  }
  if (timed && matchEnd - time <= 5 && time < matchEnd) {
    c.textAlign = "center";
    c.font = "32px r";
    c.fillStyle = "#e82564";
    caption(String(Math.ceil(matchEnd - time)), W / 2, H * 0.237);
  }
  c.restore();
}
