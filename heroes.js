// Hero progress lives separately from the original wardrobe and career saves.
const crew = [
  {
    name: "Мур",
    face: "🐱",
    color: "#41cfff",
    rarity: "Стартовый",
    icon: "✦",
    power: "Девять жизней",
    seconds: 3,
    about:
      "Твой след нельзя перерезать. Можно пересекать даже собственную линию.",
  },
  {
    name: "Лисса",
    face: "🦊",
    color: "#ff954d",
    rarity: "Редкий",
    icon: "➤",
    power: "Комета",
    seconds: 4,
    about: "Двигайся на 45% быстрее и входи в более крутые повороты.",
  },
  {
    name: "Нори",
    face: "🐼",
    color: "#83edce",
    rarity: "Редкий",
    icon: "❄",
    power: "Полярная волна",
    seconds: 3,
    about: "Замедли всех соперников в радиусе 68 метров на 68%.",
  },
  {
    name: "Акси",
    face: "🦎",
    color: "#ff81c0",
    rarity: "Эпический",
    icon: "✿",
    power: "Вал краски",
    seconds: 6,
    about:
      "Рисуй тройным следом. Замкни петлю, чтобы захватить всю широкую полосу.",
  },
  {
    name: "Байт",
    face: "🤖",
    color: "#9796ff",
    rarity: "Эпический",
    icon: "◎",
    power: "Супермагнит",
    seconds: 5,
    about: "Собирай кристаллы и капли дождя в радиусе 35 метров.",
  },
  {
    name: "Нокс",
    face: "🦇",
    color: "#c17bff",
    rarity: "Легендарный",
    icon: "☾",
    power: "Затмение",
    seconds: 4,
    about:
      "Прерви суперсилы соперников в радиусе 72 метров и заблокируй их заряд.",
  },
];
function readCrew() {
  try {
    const save = JSON.parse(localStorage.loopHeroes);
    if (save?.levels?.[0] && save.levels[save.active]) return save;
  } catch {}
  return {
    levels: crew.map((_, i) => +(i === 0)),
    cups: crew.map(() => 0),
    active: 0,
    coins: 0,
    points: 0,
    keys: 6,
    opened: 0,
    misses: 0,
  };
}
let fleet = readCrew();
function saveCrew() {
  localStorage.loopHeroes = JSON.stringify(fleet);
  crewBadge();
}
function crewBadge() {
  const n = Math.floor(fleet.keys / 3);
  lootCount.textContent = n || fleet.keys + "/3";
  lootCount.dataset.empty = String(!n);
  crewName.textContent =
    crew[fleet.active].name + " · " + fleet.levels[fleet.active];
}
function cost(l) {
  return { points: l * 10, coins: l * 30 };
}
function canUpgrade(id) {
  const level = fleet.levels[id],
    price = cost(level);
  return (
    level > 0 &&
    level < 5 &&
    fleet.coins >= price.coins &&
    fleet.points >= price.points
  );
}
function upgrade(id) {
  fleet = readCrew();
  if (!canUpgrade(id)) return false;
  const price = cost(fleet.levels[id]);
  fleet.coins -= price.coins;
  fleet.points -= price.points;
  fleet.levels[id]++;
  saveCrew();
  return true;
}
function awardKeys(n) {
  fleet = readCrew();
  fleet.keys += n;
  saveCrew();
}
function crackChest() {
  fleet = readCrew();
  if (fleet.keys < 3) return null;
  const pool = crew.map((_, i) => i).filter((i) => !fleet.levels[i]);
  const unlock =
    pool.length && (!fleet.opened || fleet.misses >= 2 || Math.random() < 0.3);
  // Each missing rare, epic or legendary contributes 4, 2 or 1 tickets.
  const tickets = pool.flatMap((i) => Array([0, 4, 4, 2, 2, 1][i]).fill(i));
  const id = unlock ? tickets[Math.floor(Math.random() * tickets.length)] : -1;
  const prize = {
    id,
    coins: 35 + 5 * Math.floor(6 * Math.random()),
    points: 10 + Math.floor(9 * Math.random()),
  };
  if (id >= 0) fleet.levels[id] = 1;
  if (!pool.length) {
    prize.coins += 25;
    prize.points += 8;
  }
  fleet.keys -= 3;
  fleet.opened++;
  fleet.misses = id >= 0 ? 0 : fleet.misses + 1;
  fleet.coins += prize.coins;
  fleet.points += prize.points;
  saveCrew();
  return prize;
}
function settleCrew(win) {
  if (zen) return "";
  const count = win ? 2 : time >= 12 ? 1 : 0;
  const earned = (win ? 8 : time >= 12 ? 2 : 0) + Math.min(4, kills);
  fleet = readCrew();
  fleet.keys += count;
  fleet.cups[me.hero] += earned;
  saveCrew();
  return (
    "\n" + crew[me.hero].name + " · Кубки +" + earned + " · Ключи +" + count
  );
}
function duration(i, l) {
  return crew[i].seconds + (l - 1) * 0.5;
}
function initCrew() {
  players.forEach((p, i) => {
    p.hero = i ? i % crew.length : (trialMode?.id ?? fleet.active);
    p.level = i || trialMode ? 1 : fleet.levels[p.hero];
    p.charge = i ? 0 : zen || trialMode ? 100 : 40;
    p.superEnd = p.blocked = 0;
  });
}
function activeSuper(p, id) {
  return p.hero === id && p.superEnd > time;
}
function pickupRadius(p) {
  if (activeSuper(p, 4)) return 35;
  return p === me && pull > time ? 22 : 5;
}
function charge(p, n) {
  if (p.blocked <= time && p.superEnd <= time)
    p.charge = Math.min(100, p.charge + n);
}
function rivals(p, r) {
  return players.filter(
    (b) => !b.dead && b.t !== p.t && hypot(p.x - b.x, p.y - b.y) <= r,
  );
}
function unleash(p) {
  if (
    state !== "run" ||
    !running ||
    p.dead ||
    p.charge < 100 ||
    p.blocked > time
  )
    return;
  p.charge = 0;
  p.superEnd = time + duration(p.hero, p.level);
  if (p.hero === 2) for (const b of rivals(p, 68)) b.frost = p;
  if (p.hero === 5)
    for (const b of rivals(p, 72)) {
      b.superEnd = time;
      b.blocked = p.superEnd;
    }
  burst(p, crew[p.hero].color, 22);
  if (p === me) {
    tone(880);
    flash(crew[p.hero].power);
  } else if (hypot(p.x - me.x, p.y - me.y) < 75)
    eventLog(p.tag + " · " + crew[p.hero].power);
}
function heroStep(p, dt) {
  charge(p, dt * (zen ? 18 : p === me ? 4 : 2 + difficulty * 0.6));
  if (p === me || p.charge < 100 || p.blocked > time || p.nextSuperCheck > time)
    return;
  p.nextSuperCheck = time + 0.16;
  // Hold defensive powers until a rival threatens the open trail.
  if (
    (p.hero === 0 && p.path.length > 12 && rivals(p, 48).length) ||
    (p.hero === 1 && p.path.length > 25) ||
    (p.hero === 2 && rivals(p, 60).some((b) => b.path.length > 10)) ||
    (p.hero === 3 && p.path.length > 4) ||
    (p.hero === 4 &&
      hunt &&
      gems.some((v) => v.back <= time && hypot(v.x - p.x, v.y - p.y) < 35)) ||
    (p.hero === 5 &&
      rivals(p, 68).some((b) => b.superEnd > time || b.charge > 80))
  )
    unleash(p);
}
function superHUD() {
  const h = crew[me.hero],
    locked = me.blocked > time,
    active = me.superEnd > time;
  const amount = locked
    ? 0
    : active
      ? (100 * (me.superEnd - time)) / duration(me.hero, me.level)
      : me.charge;
  const label = locked
    ? "×"
    : active
      ? Math.ceil(me.superEnd - time) + "с"
      : amount >= 100
        ? "R"
        : Math.floor(amount) + "%";
  superUI.style.setProperty("--charge", amount * 3.6 + "deg");
  if (superUI.dataset.label !== h.name + label) {
    superUI.dataset.label = h.name + label;
    superUI.dataset.ready = String(!locked && me.charge >= 100);
    superUI.innerHTML =
      "<span>" + h.icon + "</span><small>" + label + "</small>";
    superUI.setAttribute("aria-label", h.power + " · " + label);
    superUI.title = h.power + " (R) — " + h.about;
  }
}

let focusHero = 0,
  prize = null,
  openingAt = 0,
  revealed = false;
function mountCrew() {
  lootBtn.onclick = openLoot;
  crewBtn.onclick = () => openCrew();
  clubClose.onclick = closeCrew;
  superUI.onclick = () => unleash(me);
  touchVault.onclick = openPrize;
  window.addEventListener?.("storage", (e) => {
    if (e.key === "loopHeroes") {
      fleet = readCrew();
      crewBadge();
      if (state === "roster") openCrew(focusHero);
      if (state === "loot" && !prize) openLoot();
    }
  });
}
function displayClub(screen) {
  state = screen;
  club.hidden = false;
  vaultSky.hidden = screen !== "loot";
  club.scrollTop = 0;
  treasure.hidden = screen !== "loot";
  roster.hidden = screen !== "roster";
  menu.hidden = true;
  c.clearRect(0, 0, W, H);
  fleet = readCrew();
}
function closeCrew() {
  club.hidden = vaultSky.hidden = true;
  reset();
}
function crewAction(parent, txt, fn, primary = false) {
  const btn = document.createElement("button");
  btn.textContent = txt;
  if (primary) btn.className = "big";
  btn.onclick = fn;
  parent.append(btn);
  return btn;
}
function currency(coins, points, prefix = "") {
  return (
    '<span class="currency"><i class="coin">★</i>' +
    prefix +
    coins +
    (coins % 10 === 1 && coins % 100 !== 11
      ? " монета"
      : coins % 10 >= 2 &&
          coins % 10 <= 4 &&
          (coins % 100 < 12 || coins % 100 > 14)
        ? " монеты"
        : " монет") +
    '</span><span class="currency"><i class="point">⚡</i>' +
    prefix +
    points +
    " силы</span>"
  );
}
function chooseHero(id) {
  fleet = readCrew();
  if (!fleet.levels[id]) return;
  if (fleet.active !== id) choice = [0, 3, 4, 1, 2, 2][id];
  fleet.active = id;
  saveCrew();
  tone(720);
  closeCrew();
}
function openCrew(id = fleet.active) {
  displayClub("roster");
  focusHero = id;
  const h = crew[id],
    level = fleet.levels[id],
    price = cost(level);
  ownedCount.textContent =
    fleet.levels.filter(Boolean).length + " / " + crew.length;
  funds.innerHTML = currency(fleet.coins, fleet.points);
  cards.replaceChildren();
  crew.forEach((hero, i) => {
    const card = crewAction(cards, "", () => {
      tone(350 + i * 55);
      openCrew(i);
    });
    card.style.setProperty("--tint", hero.color);
    card.setAttribute("aria-pressed", String(i === id));
    const portrait = view
      ? '<img alt="" draggable="false" src="' + view.portrait(i) + '">'
      : '<span class="face">' + hero.face + "</span>";
    card.innerHTML =
      portrait +
      "<strong>" +
      hero.name +
      "</strong><small>" +
      (fleet.levels[i] ? "Ур. " + fleet.levels[i] : "Закрыт") +
      "</small>" +
      (i === fleet.active ? "<i>✓</i>" : canUpgrade(i) ? "<i>↑</i>" : "");
  });
  const sec = duration(id, level || 1);
  bio.style.setProperty("--tint", h.color);
  bio.innerHTML =
    '<div class="identity"><h2>' +
    h.name +
    "</h2><span>" +
    h.rarity +
    "</span></div>" +
    (level
      ? '<div class="honors">' +
        symbol("cup") +
        fleet.cups[id] +
        " · Ранг " +
        (1 + Math.floor(fleet.cups[id] / 20)) +
        " · Сила " +
        level +
        "/5</div>"
      : "") +
    '<div class="powerName">' +
    h.icon +
    " " +
    h.power +
    " · " +
    String(sec).replace(".", ",") +
    " с</div><p>" +
    h.about +
    "</p>";
  const buttons = document.createElement("div");
  buttons.className = "clubActions";
  bio.append(buttons);
  if (level) {
    crewAction(
      buttons,
      id === fleet.active ? "В меню" : "Выбрать",
      () => chooseHero(id),
      true,
    );
    if (level < 5) {
      const btn = crewAction(buttons, "", () => {
        if (upgrade(id)) {
          tone(990);
          openCrew(id);
        }
      });
      btn.innerHTML =
        "Улучшить · +0,5 с<div>" +
        currency(price.coins, price.points) +
        "</div>";
      btn.disabled = !canUpgrade(id);
    }
    crewAction(bio, "К сундукам →", openLoot).className = "clubLink";
  } else {
    crewAction(buttons, "Найти в сундуке", openLoot, true);
    crewAction(buttons, "Испытать", () => trial(id));
  }
}
function trial(id) {
  closeCrew();
  trialMode = { prev: modeIndex, id };
  modeIndex = 2;
  start();
}
let trialMode = null;
function openLoot() {
  displayClub("loot");
  prize = null;
  revealed = false;
  tone(520);
  treasure.className = "";
  const boxes = Math.floor(fleet.keys / 3),
    all = fleet.levels.every(Boolean);
  vaultTop.innerHTML =
    '<h2>Сундук бухты</h2><div class="lootInfo">В запасе · ' +
    boxes +
    " &nbsp; / &nbsp; Ключи · " +
    (fleet.keys % 3) +
    "/3</div>";
  touchVault.hidden = false;
  touchVault.disabled = !boxes;
  touchVault.innerHTML = view ? "" : symbol("vaultIcon");
  vaultBottom.innerHTML =
    '<p class="guarantee">' +
    (all
      ? "Вся команда в сборе! Больше монет и силы"
      : !fleet.opened || fleet.misses >= 2
        ? "Внутри точно новый герой!"
        : "Шанс героя 30% · Гарантия за " + (3 - fleet.misses) + " сундука") +
    "</p>";
  crewAction(
    vaultBottom,
    boxes ? "Открыть" : "К героям",
    boxes ? openPrize : () => openCrew(),
    true,
  );
  const info = document.createElement("p");
  info.textContent =
    "3 ключа открывают сундук. Бери их на поле. За победу дают 2 ключа, за другой результат после 12 секунд — 1.";
  vaultBottom.append(info);
}
function openPrize() {
  if (state !== "loot" || prize) return;
  prize = crackChest();
  if (!prize) {
    openLoot();
    return;
  }
  openingAt = performance.now() / 1000;
  touchVault.disabled = true;
  vaultBottom.replaceChildren();
  treasure.className = "opening";
  tone(280);
}
function showTreasure(now) {
  const elapsed = prize ? now - openingAt : -1;
  if (view) view.vault(now, elapsed, prize?.id ?? -1);
  if (prize && !revealed && elapsed >= 0.58) {
    revealed = true;
    const h = crew[prize.id];
    tone(h ? 1050 : 760);
    treasure.className = "revealed";
    vaultTop.innerHTML =
      "<h2>" +
      (h ? "Новый герой!" : "Твоя награда") +
      '</h2><div class="lootInfo">' +
      (h ? h.rarity + " · " + h.name : "Монеты и очки силы") +
      "</div>";
    if (!view) touchVault.innerHTML = h ? h.face : symbol("star");
    vaultBottom.innerHTML =
      (h ? "<h3>" + h.icon + " " + h.power + "</h3>" : "") +
      '<div class="winnings">' +
      currency(prize.coins, prize.points, "+") +
      "</div>";
    const actions = document.createElement("div");
    actions.className = "clubActions";
    vaultBottom.append(actions);
    if (h) crewAction(actions, "Выбрать", () => chooseHero(prize.id), true);
    crewAction(
      actions,
      h ? "К герою" : "К героям",
      () => openCrew(h ? prize.id : fleet.active),
      !h,
    );
    if (fleet.keys >= 3)
      crewAction(
        vaultBottom,
        "Ещё сундук · " + Math.floor(fleet.keys / 3),
        openLoot,
      ).className = "clubLink";
  }
}
