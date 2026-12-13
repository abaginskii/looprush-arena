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
    fs.readFileSync("heroes.js", "utf8") +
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
delete localStorage.loopHeroes
fleet=readCrew()
const oldCareer=localStorage.loopCareer
assert.equal(fleet.keys,6)
openLoot();openPrize();openPrize()
assert(prize.id>0)
const first=prize.id
assert.equal(readCrew().keys,3)
showTreasure(openingAt+1)
assert(revealed)
openCrew(first)
assert(upgrade(first))
assert(!upgrade(first))
chooseHero(first)
assert.equal(readCrew().active,first)
assert.equal(localStorage.loopCareer,oldCareer)
const rng=Math.random
Math.random=()=>.99
assert.equal(crackChest().id,-1)
assert.equal(crackChest(),null)
const found=new Set([0,first])
awardKeys(3)
assert.equal(crackChest().id,-1)
for(let i=0;i<4;i++){
 awardKeys(3)
 const {id}=crackChest()
 assert(id>0&&!found.has(id));found.add(id)
 if(i<3){awardKeys(6);assert.equal(crackChest().id,-1);assert.equal(crackChest().id,-1)}
}
assert.equal(found.size,6)
awardKeys(3)
const extra=crackChest()
assert(extra.id===-1&&extra.points>=18&&extra.coins>=60)
while(upgrade(first)){}
assert.equal(readCrew().levels[first],5)
assert.equal(duration(first,5),crew[first].seconds+2)
Math.random=rng
modeIndex=0;start()
assert(me.level===5&&me.hero===first)
reach(chests[0]);const keyBalance=fleet.keys
time+=25;reach(chests[0]);assert.equal(fleet.keys,keyBalance)
finish("Победа!")
assert.equal(fleet.keys,keyBalance+2)
assert.equal(fleet.cups[first],8)
reset()
console.log("starter boxes, guarantees, upgrades, duplicates, keys, trophies and save OK")
delete localStorage.loopHeroes
const trialCareer=localStorage.loopCareer
trial(5);steer(1,0)
assert(team&&me.hero===5&&me.charge===100)
reach(chests[0]);reach(gems[0]);down(marked,me);finish('Победа!')
assert.equal(localStorage.loopHeroes,undefined)
assert.equal(localStorage.loopCareer,trialCareer)
reset()
assert.equal(modeIndex,0)
modeIndex=2;start();steer(1,0)
function fire(id){
 me.hero=id;me.charge=100;me.superEnd=0
 onkeydown({code:"KeyR"})
 assert.equal(me.charge,0)
 assert.equal(me.superEnd,time+crew[id].seconds)
}
fire(0);down(me,me);assert(!me.dead)
fire(1);const pos=me.x;move(me,.01);assert(me.x>pos+.48)
const enemy=players[3]
enemy.x=me.x+4;enemy.y=me.y
fire(2);assert(enemy.frost===me&&!players[1].frost)
fire(3);me.x=O;me.y=O;move(me,.01);assert.equal(me.path.at(-1).w,7.2)
fire(4);assert.equal(pickupRadius(me),35)
enemy.superEnd=time+5;fire(5)
assert.equal(enemy.blocked,0) // beyond 72 m
enemy.x=me.x+4;fire(5)
assert(enemy.superEnd===time&&enemy.blocked>time&&!players[1].blocked)
players[1].charge=100;players[1].path=Array(28).fill({x:1,y:2})
heroStep(players[1],.01);assert(players[1].superEnd>time)
console.log("trial isolation, six hero powers, friendly fire and bot use OK")

`,
);
