const c=field.getContext('2d'),ink='#172447',colors=['#40caff','#ff648d','#a888ff','#ffac38','#59e79e','#f4e74b','#ff8360']
let W,H,D,state='menu',choice=0,timed=false,muted=false,audio,best=+localStorage.loopBest||0
function resize(){
 W=innerWidth;H=innerHeight;D=Math.min(2,devicePixelRatio)
 field.width=W*D;field.height=H*D;field.style.width=W+'px';field.style.height=H+'px'
 c.setTransform(D,0,0,D,0,0)
 if(state==='menu')splash();else if(me)draw()
}
function pet(g,x,y,s,col,a=0){
 g.save();g.translate(x,y);g.rotate(a);g.scale(s/100,s/100)
 g.lineJoin='round';g.lineCap='round'
 function shape(path,color,width=5){g.fillStyle=color;g.strokeStyle=ink;g.lineWidth=width;g.fill(path);if(width)g.stroke(path)}
 function rect(x,y,w,h,r,color,l=0){let p=new Path2D;p.roundRect(x,y,w,h,r);shape(p,color,l)}
 rect(-45,-31,90,81,22,ink)
 shape(new Path2D('M-44 -9 L-43 -45 Q-42 -54 -34 -49 L-14 -36 Q0 -39 14 -36 L34 -49 Q42 -54 43 -45 L44 -9 V21 Q44 43 21 43 H-21 Q-44 43 -44 21Z'),col)
 rect(-32,-26,45,6,3,'#ffffff80')
 for(let i of [-1,1]){
 rect(i*19-5,-9,10,19,5,ink);rect(i*19-3,-7,4,5,2,'white')
 rect(i*29-7,12,14,7,4,'#ff89a1')
 }
 g.lineWidth=4;g.stroke(new Path2D('M-9 13Q-5 21 0 14Q5 21 9 13'))
 g.restore()
}
function grid(){
 c.fillStyle='#e6f4ff';c.fillRect(0,0,W,H)
 c.fillStyle='#cde3f5';for(let x=0;x<W;x+=42)c.fillRect(x,0,1,H)
 for(let y=0;y<H;y+=42)c.fillRect(0,y,W,1)
}
function splash(){
 grid()
 let k=Math.min(W/1240,H/760)
 function corner(x,y,s,t,col,a){
 c.save();c.translate(x,y);c.scale(k*s,k*t)
 let p=new Path2D('M-30 -30H230V72Q230 106 196 106H139V177Q139 207 109 207H-30Z')
 c.lineWidth=6;c.strokeStyle=ink;c.fillStyle=col;c.fill(p);c.stroke(p)
 c.save();c.clip();c.fillStyle='#ffffff25';for(let i=0;i<240;i+=45)for(let j=0;j<210;j+=45)if((i+j)%90)c.fillRect(i,j,45,45);c.restore()
 let l=new Path2D('M118 165H255Q289 165 289 199V254')
 for(let [width,color] of [[37,ink],[26,col],[5,'#ffffff77']]){c.lineWidth=width;c.strokeStyle=color;c.stroke(l)}
 c.restore();pet(c,x+s*289*k,y+t*254*k,93*k,col,a)
 }
 corner(0,0,1,1,colors[1],-.18);corner(W,H,-1,-1,colors[2],.18)
 c.save();c.translate(W,0);c.scale(-k,k)
 c.fillStyle=colors[4];c.strokeStyle=ink;c.lineWidth=6
 let r=new Path2D('M-10 -10H320V65Q320 98 288 98H180V185Q180 220 145 220H-10Z');c.fill(r);c.stroke(r);c.restore()
 c.save();c.translate(0,H);c.scale(k,-k)
 r=new Path2D('M-10 -10H362V65Q362 101 324 101H205V197Q205 230 166 230H-10Z');c.fillStyle=colors[0];c.strokeStyle=ink;c.lineWidth=6;c.fill(r);c.stroke(r);c.restore()
 for(let [x,y,size] of [[.28,.19,24],[.71,.31,18],[.2,.62,16],[.73,.79,25],[.11,.46,11],[.87,.39,12]]){
 c.save();c.translate(x*W,y*H);c.scale(size*k,size*k);c.rotate(.19);let p=new Path2D('M0 -1.5Q.16 -.14 1.1 0Q.14 .2 0 1.5Q-.15 .14 -1.1 0Q-.16 -.13 0 -1.5');c.fillStyle='#ffdb35';c.strokeStyle=ink;c.lineWidth=.16;c.fill(p);c.stroke(p);c.restore()
 }
}
function select(n=0){
 choice=(choice+n+colors.length)%colors.length
 let g=skin.getContext('2d');g.clearRect(0,0,240,240);pet(g,120,120,183,colors[choice],.08)
 mode.innerHTML='‹ <span>'+(timed?'Гонка · 90 сек':'Свободная игра')+'</span> ›'
 stats.textContent='🏆 Рекорд '+best.toFixed(1)+'%'
}
prev.onclick=()=>select(-1);next.onclick=()=>select(1);mode.onclick=()=>{timed=!timed;select()}
function tone(f){
 if(muted||!window.AudioContext)return
 audio??=new AudioContext()
 let o=audio.createOscillator(),g=audio.createGain();o.connect(g);g.connect(audio.destination);o.frequency.value=f;g.gain.value=.07;g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.18);o.start();o.stop(audio.currentTime+.2)
}
function icon(){sound.innerHTML='<svg viewBox="0 0 24 24"><path d="M2 9H6L12 4V20L6 15H2Z"/><path stroke="currentColor" fill="none" stroke-width="2" d="'+(muted?'M15 9L22 16M22 9L15 16':'M15 8Q19 12 15 16M18 5Q25 12 18 19')+'"/></svg>'}
sound.onclick=()=>{muted=!muted;icon();tone(600)}
const N=80,L=N*N,idx=(x,y)=>x+y*N,rand=n=>Math.floor(Math.random()*n)
let land,trail,players,me,time,cool,freeze,kills,items,drag
function start(){
 state='run';menu.hidden=panel.hidden=true;help.textContent='Ⅱ';dash.hidden=false
 land=new Uint8Array(L);trail=new Uint8Array(L);time=cool=freeze=kills=0;drag=null
 players=[[40,40],[12,12],[40,10],[68,12],[12,68],[40,70],[68,68]].map(([x,y],i)=>{
 for(let u=x-4;u<=x+4;u++)for(let v=y-4;v<=y+4;v++)land[idx(u,v)]=i+1
 return {x,y,id:i+1,col:colors[(choice+i)%7],dx:0,dy:0,path:[],q:[],progress:0}
 })
 me=players[0];items=[[50,40],[30,40],[40,30],[40,50]]
 tone(520);hud();draw()
}
function eliminate(p,by){
 if(p.dead)return
 p.dead=true
 for(let i=0;i<L;i++){if(land[i]===p.id)land[i]=0;if(trail[i]===p.id)trail[i]=0}
 if(by===me&&p!==me){kills++;tone(840)}
 if(p===me)finish(by===me?'Ты пересёк свой след':'Твой след перерезали')
}
function claim(p){
 let seen=new Uint8Array(L),q=new Int32Array(L),end=0
 function add(i){if(!seen[i]&&land[i]!==p.id&&trail[i]!==p.id){seen[i]=1;q[end++]=i}}
 for(let i=0;i<N;i++){add(i);add(L-1-i);add(i*N);add(i*N+N-1)}
 for(let j=0;j<end;j++){
 let i=q[j];if(i%N)add(i-1);if(i%N<N-1)add(i+1);if(i>=N)add(i-N);if(i<L-N)add(i+N)
 }
 for(let i=0;i<L;i++)if(!seen[i])land[i]=p.id
 for(let i of p.path)trail[i]=0
 p.path=[]
 if(p===me)tone(680)
 for(let b of players)if(!b.dead&&!land.includes(b.id))eliminate(b,p)
}
function plan(p){
 let {x,y}=p
 let a=(x<20?1:x>59?-1:rand(2)?1:-1)*(7+rand(12))
 let b=(y<20?1:y>59?-1:rand(2)?1:-1)*(7+rand(12))
 let loop=[[x+a,y],[x+a,y+b],[x,y+b],[x,y]]
 if(rand(2))loop=[loop[2],loop[1],loop[0],loop[3]]
 if(!p.path.length&&rand(2)){
 let [u,v]=loop[0]
 loop.push([x+Math.trunc((u-x)/2),y+Math.trunc((v-y)/2)])
 }
 p.q=loop
}
function step(p){
 if(p!==me){
 if(!p.q.length)plan(p)
 let [x,y]=p.q[0];p.dx=Math.sign(x-p.x);p.dy=Math.sign(y-p.y)
 if(x===p.x+p.dx&&y===p.y+p.dy)p.q.shift()
 }else if(p.turn){[p.dx,p.dy]=p.turn;p.turn=null}
 if(!p.dx&&!p.dy)return
 let x=p.x+p.dx,y=p.y+p.dy
 if(x<0||y<0||x>=N||y>=N){p.dx=p.dy=0;return}
 p.x=x;p.y=y
 let i=idx(x,y)
 if(trail[i])eliminate(players[trail[i]-1],p)
 if(p.dead||state!=='run')return
 if(land[i]!==p.id){trail[i]=p.id;p.path.push(i)}
 else if(p.path.length)claim(p)
 if(p===me)for(let item of items)if(Math.hypot(item[0]-x,item[1]-y)<1.5){
 freeze=time+5;item[0]=6+rand(68);item[1]=6+rand(68);tone(1000)
 }
}
function steer(x,y){
 if(state!=='run'||(me.path.length&&x===-me.dx&&y===-me.dy))return
 me.turn=[x,y]
}
function boost(){if(state==='run'&&cool<=time){cool=time+6;tone(360)}}
dash.onpointerdown=boost
const dirs={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],KeyW:[0,-1],KeyA:[-1,0],KeyS:[0,1],KeyD:[1,0]}
onkeydown=e=>{
 if(e.code==='Escape'){if(state==='pause')resume();else if(state==='run')pause();return}
 if(state!=='run')return
 if(dirs[e.code])steer(...dirs[e.code])
 if(e.code==='Space'){e.preventDefault();boost()}
}
field.onpointerdown=e=>{
 if(state!=='run')return
 field.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]
 if(e.pointerType==='mouse')aim(e.clientX-W/2,e.clientY-H/2)
}
function aim(x,y){if(Math.abs(x)>Math.abs(y))steer(Math.sign(x),0);else steer(0,Math.sign(y))}
field.onpointermove=e=>{
 if(!drag)return
 let x=e.clientX-drag[0],y=e.clientY-drag[1]
 if(Math.hypot(x,y)>15){aim(x,y);drag=[e.clientX,e.clientY]}
}
field.onpointercancel=field.onpointerup=()=>drag=null
function hud(){
 let counts=Array(8).fill(0)
 for(let v of land)counts[v]++
 me.score=counts[1]*100/L
 me.rank=1+counts.slice(2).filter(n=>n>counts[1]).length
 if(me.score>best){best=me.score;localStorage.loopBest=best}
 stats.textContent=me.score.toFixed(1)+'%   ·   #'+me.rank+'   ·   ✖ '+kills+(timed?'\n⏱ '+Math.ceil(90-time)+' с':'')+(freeze>time?'\n❄ '+Math.ceil(freeze-time)+' с':'')
 dash.textContent=cool>time?Math.ceil(cool-time):'⚡'
 if(players.slice(1).every(p=>p.dead))finish('Победа!')
 else if(timed&&time>=90)finish(me.rank===1?'Победа!':'Время вышло')
}
function draw(){
 let s=Math.max(11,Math.min(27,Math.min(W,H)/25)),ox=W/2-(me.x+.5)*s,oy=H/2-(me.y+.5)*s
 c.fillStyle='#8499bf';c.fillRect(0,0,W,H)
 c.save();c.translate(ox,oy);c.fillStyle='#e6f4ff';c.fillRect(0,0,N*s,N*s)
 for(let y=Math.max(0,Math.floor(-oy/s));y<Math.min(N,(H-oy)/s);y++)
 for(let x=Math.max(0,Math.floor(-ox/s));x<Math.min(N,(W-ox)/s);x++){
 let i=idx(x,y)
 c.fillStyle=land[i]?players[land[i]-1].col:'#d6eafa';c.fillRect(x*s,y*s,s-.7,s-.7)
 if(trail[i]){c.fillStyle=ink;c.fillRect(x*s,y*s,s,s);c.fillStyle=players[trail[i]-1].col;c.fillRect(x*s+1,y*s+1,s-2,s-2)}
 }
 c.textAlign='center';c.font='bold '+s*1.6+'px sans-serif'
 for(let [x,y] of items){c.fillStyle=ink;c.fillText('❄',(x+.5)*s,(y+1)*s)}
 for(let p of [...players].reverse())if(!p.dead){
 let x=(p.x+.5)*s,y=(p.y+.5)*s
 pet(c,x,y,s*(p===me?2.2:1.75),p.col,p.dx*.09)
 }
 c.restore()
 let size=Math.min(136,W*.23,H*.25),unit=size/N
 c.save();c.translate(16,H-size-20)
 c.fillStyle=ink;c.fillRect(-3,-3,size+6,size+6)
 c.fillStyle='#fff';c.fillRect(0,0,size,size)
 for(let i=0;i<L;i++)if(land[i]){c.fillStyle=players[land[i]-1].col;c.fillRect(i%N*unit,Math.floor(i/N)*unit,unit+.4,unit+.4)}
 for(let p of players)if(!p.dead){
 c.beginPath();c.arc((p.x+.5)*unit,(p.y+.5)*unit,p===me?4:2,0,Math.PI*2);c.fillStyle=ink;c.fill()
 }
 c.restore()
 if(!me.dx&&!me.dy){
 c.font='15px r';c.textAlign='center';c.fillStyle=ink
 c.fillText(me.path.length?'Поверни вдоль края':'Свайп, клик или стрелки',W/2,H/2+s*3)
 }
}
function dialog(title,txt,label,fn){
 panel.hidden=false;dash.hidden=true;heading.textContent=title;desc.textContent=txt;ok.textContent=label;ok.onclick=fn
}
function finish(title){
 state='end';dialog(title,'Место #'+me.rank+' · Территория '+me.score.toFixed(1)+'% · Выбито '+kills,'Ещё раз',start)
}
function pause(){
 let run=state==='run';state='pause';menu.hidden=true;home.hidden=!run
 dialog(run?'Пауза':'Как играть','Выйди из своего цвета и вернись, чтобы закрасить область. Перережь след соперника и береги свой. В гонке побеждает лидер по площади через 90 секунд. В свободной игре выбей всех ботов. Свайп, клик от центра или WASD — поворот. ⚡ или пробел — рывок. ❄ замедляет ботов на 5 секунд.',run?'Продолжить':'Понятно',run?resume:reset)
}
function resume(){state='run';panel.hidden=true;dash.hidden=false;drag=null}
function reset(){state='menu';menu.hidden=home.hidden=false;panel.hidden=dash.hidden=true;help.textContent='?';select();splash()}
help.onclick=()=>{if(state==='menu'||state==='run')pause()}
home.onclick=reset;play.onclick=start
document.onvisibilitychange=()=>{if(document.hidden&&state==='run')pause()}
let last=0
function frame(now){
 let dt=Math.min(.06,(now-last)/1000);last=now
 if(state==='run'&&(me.turn||me.dx||me.dy||time)){
 time+=dt
 for(let p of players)if(!p.dead){
 p.progress+=dt*(p===me?(cool-time>5.2?17:8):freeze>time?2:5.5)
 while(p.progress>=1&&!p.dead&&state==='run'){p.progress--;step(p)}
 }
 if(state==='run')hud()
 draw()
 }
 requestAnimationFrame(frame)
}
onresize=resize;resize();select();icon();requestAnimationFrame(frame)
