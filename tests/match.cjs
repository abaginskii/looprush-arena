const fs = require("fs"),
  assert = require("node:assert/strict");
Object.assign(global, {
  window: global,
  innerWidth: 390,
  innerHeight: 844,
  devicePixelRatio: 3,
  document: {},
  localStorage: {
    loopCareer: JSON.stringify({
      xp: 164,
      rounds: 3,
      wins: 1,
      cuts: 9,
      loops: 11,
      badges: [0],
      style: 1,
    }),
  },
  requestAnimationFrame: () => {},
  Path2D: class {
    roundRect() {}
    moveTo() {}
    quadraticCurveTo() {}
    closePath() {}
  },
});
let elem = () => ({
  dataset: {},
  style: { setProperty() {} },
  append() {},
  classList: { add() {}, remove() {} },
  setAttribute() {},
  getContext: () =>
    new Proxy(
      {
        createLinearGradient: () => ({ addColorStop() {} }),
        createRadialGradient: () => ({ addColorStop() {} }),
        measureText: () => ({ width: 140 }),
      },
      { get: (t, k) => t[k] || (() => {}) },
    ),
  replaceChildren() {},
});
document.createElement = elem;
for (let id of fs.readFileSync("index.html", "utf8").matchAll(/id="(\w+)"/g))
  global[id[1]] = elem();
global.createIsland = () => null;
let seed = 1234;
Math.random = () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
require(process.cwd() + "/contour.js");
eval(
  fs.readFileSync("tide.js", "utf8") +
    ";" +
    fs.readFileSync("game.js", "utf8") +
    `
assert.equal(profile.xp,164)
assert.equal(profile.style,1)
start(); let before=me.t.score;steer(1,1)
for(let i=0;i<430;i++){me.goal=i*.01*34/23+PI/4;tick(.01)}
assert(me.t.score>before)
function reach(obj){me.x=obj.x;me.y=obj.y;interact(me)}
reach(gems[0]);assert.equal(JSON.parse(localStorage.loopCareer).wallet,me.coins)
reach(pads[0]);assert(me.sprint>time)
reach(chests[0]);assert(me.shield)
down(me,players[1]);assert(!me.shield&&!me.dead&&land[at(me.x,me.y)]===me.t.id)
let count=profile.wallet;finish('Победа!');assert.equal(profile.wallet,count)
reset();wardrobe();cycle(1);purchase.onclick();assert.equal(wear,0);exitShop()
collect(me,5);wardrobe();cycle(1);purchase.onclick();assert.equal(wear,1);assert.equal(profile.wallet,count)
console.log("career, controls, pickups, shield and wardrobe OK")
assert.equal(improvements.length,20)
assert.equal(additions.length,15)
settings();reset();release();release(1);reset();careerBtn.onclick();showHistory();reset()
modeIndex=4;start();steer(0,1)
me.x=zone.x;me.y=zone.y
playTide(.1);assert.equal(me.hold,.1)
players[1].x=zone.x;players[1].y=zone.y
playTide(.1);assert.equal(me.hold,.1)
reach(portals[0]);teleport();assert.equal(me.x,portals[1].x);teleport();assert.equal(me.x,portals[1].x)
me.path.push({x:me.x,y:me.y});skillUse();assert(!me.path.length);assert.equal(land[at(me.x,me.y)],me.t.id)
pref.power=1;abilityAt=0;players[1].x=me.x+7;players[1].y=me.y
skillUse();assert(players[1].slow>time);assert.equal(abilityAt,time+12)
reach(magnets[0]);assert(pull>time)
gems[0].x=me.x+17;gems[0].y=me.y;let old=me.coins;interact(me);assert(me.coins>old)
time=25;playTide(.01);assert.equal(shower.length,12);reach(shower[0]);assert.equal(shower[0].back,Infinity)
time=36;playTide(.01);assert(!shower.length)
let bal=profile.wallet;down(marked,me);assert.equal(profile.wallet,bal+3)
react();assert(me.emojiUntil>time)
draw();assert(mapTouch(mapSize.x,mapSize.y));assert(largeMap)
reset()
console.log('35 changes, beacon scoring, contested zone, portal, abilities, magnet, shower, bounty, reactions & map OK')
for(let i of [3,0,1,2,4,5]){
 modeIndex=i;start();assert.equal(gems.length,i===3?42:21)
 pause();resume()
 if(team){down(me,players[3]);for(let j=0;j<210;j++)tick(.015);assert(!me.dead)}
 for(let j=0;j<6250&&state==='run';j++){
 if(!me.dead)bot(me,.015,34)
 tick(.015)
 if(j%180===0)draw()
 }
 console.log(titles[i],state,time.toFixed(2),heading.textContent,me.t.score.toFixed(2),me.coins)
 assert(Number.isFinite(me.t.score))
 if(i===2||i===3||i===4)assert.equal(state,'end')
 if(i===4){assert.equal(Math.floor(time),75);assert(me.hold>0);assert.equal(zoneStep,4)}
 if(i===5){assert.equal(state,'run');assert.equal(players.length,1);down(me,me);assert(!me.dead);finish('Сессия завершена')}
 if(i===3){assert.equal(Math.floor(time),60);assert(me.coins>0)}
 reset()
}
assert.equal(Object.keys(profile.records).length,6);assert(profile.matches.length<=10)
`,
);
