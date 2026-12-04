const $=id=>document.getElementById(id);
const catalog={
 sport:['Apex GT','Vortex S','Comet RS'],super:['Falcon X','Venom 9','Nova Hyper'],muscle:['Raptor V8','Thunder SS','Rebel  muscle'],rally:['Dirtstorm R','Gravel X','Turbo Cross']
};
const colors=['#53f4e8','#ff4e83','#ffc857','#a78bfa','#7ee787','#ff884d'];
let mode='bot', game=null, animation=0;
function fillModels(n){const type=$('type'+n).value,sel=$('model'+n);sel.innerHTML='';catalog[type].forEach((m,i)=>{let o=document.createElement('option');o.value=m;o.textContent=m;sel.appendChild(o)});updatePreview(n)}
function updatePreview(n){const idx=($('type'+n).selectedIndex*3+$('model'+n).selectedIndex+(n==='2'?2:0))%colors.length;const c=colors[idx];$('preview'+n).querySelector('.mini-car').style.background=c;$('preview'+n).querySelector('.mini-car').style.boxShadow=`0 0 24px ${c}88`;$('p'+n+'-color').style.background=c;$('p'+n+'-color').style.color=c}
['1','2'].forEach(n=>{fillModels(n);$('type'+n).addEventListener('change',()=>fillModels(n));$('model'+n).addEventListener('change',()=>updatePreview(n))});
document.querySelectorAll('.mode').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.mode;document.querySelectorAll('.mode').forEach(x=>x.classList.toggle('active',x===b));$('picker2').classList.toggle('hidden',mode==='bot');$('p2-controls').textContent=mode==='bot'?'Bot drives automatically':'Player 2: ← / → steer · ↑ accelerate · ↓ brake · Enter for nitro'}));
$('start').onclick=startGame;$('restart').onclick=startGame;$('back').onclick=()=>{stopGame();$('game').classList.add('hidden');$('setup').classList.remove('hidden')};
const canvas=$('track'),ctx=canvas.getContext('2d');const W=canvas.width,H=canvas.height;
const keys={};
window.addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault()});
window.addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
function startGame(){stopGame();$('setup').classList.add('hidden');$('game').classList.remove('hidden');$('finish').classList.add('hidden');$('countdown').classList.remove('hidden');$('countdown').textContent='3';
 const p1color=$('p1-color').style.background||colors[0],p2color=$('p2-color').style.background||colors[1];
 game={mode,started:performance.now(),last:performance.now(),count:3,phase:'count',elapsed:0,road:0,players:[{name:'PLAYER 1',color:p1color,x:.35,speed:0,progress:0,nitro:100,nitroAt:0,lap:0,finished:false},{name:mode==='bot'?'RIVAL BOT':'PLAYER 2',color:p2color,x:.65,speed:0,progress:0,nitro:100,nitroAt:0,lap:0,finished:false}]};
 $('race-title').textContent=mode==='bot'?'NEON CIRCUIT · VS BOT':'NEON CIRCUIT · 2 PLAYER';renderHud();animation=requestAnimationFrame(loop)}
function stopGame(){if(animation)cancelAnimationFrame(animation);animation=0;game=null}
function renderHud(){$('hud').innerHTML=game.players.map((p,i)=>`<div class="driver-hud"><div class="driver-top"><span style="color:${p.color}">${p.name}</span><span id="speed${i}">0 KM/H</span></div><div class="meter"><span id="bar${i}" style="background:${p.color}"></span></div><div class="nitro-label" id="nitro${i}">⚡ NITRO READY · SHIFT</div></div>`).join('')}
function loop(now){if(!game)return;let dt=Math.min((now-game.last)/1000,.04);game.last=now;game.elapsed=(now-game.started)/1000;
 if(game.phase==='count'){let left=3-Math.floor(game.elapsed);$('countdown').textContent=left>0?left:'GO!';if(game.elapsed>3){game.phase='race';$('countdown').classList.add('hidden')}}
 else if(game.phase==='race')update(dt);
 draw();$('timer').textContent=formatTime(game.elapsed);$('lap').textContent=`${Math.min(3,game.players[0].lap+1)} / 3`;animation=requestAnimationFrame(loop)}
function update(dt){game.road+=dt*game.players[0].speed*.9;
 game.players.forEach((p,i)=>{if(p.finished)return;let accel=0,steer=0,brake=false,nitro=false;
 if(i===0){accel=keys.w?1:0;steer=(keys.a?-1:0)+(keys.d?1:0);brake=keys.s;nitro=keys.shift}
 else if(game.mode==='two'){accel=keys.arrowup?1:0;steer=(keys.arrowleft?-1:0)+(keys.arrowright?1:0);brake=keys.arrowdown;nitro=keys.enter}
 else {const target=.5+Math.sin(game.elapsed*.65)*.18;steer=Math.abs(target-p.x)>.025?Math.sign(target-p.x):0;accel=1;nitro=p.nitro>=100&&p.speed<.85}
 if(game.elapsed-p.nitroAt>=10&&p.nitro<100)p.nitro=Math.min(100,p.nitro+dt*18);
 let boost=nitro&&p.nitro>0&&p.speed>.15;if(boost){p.nitro=Math.max(0,p.nitro-dt*42);p.nitroAt=game.elapsed}
 const max=boost?1.5:1;p.speed=Math.max(0,Math.min(max,p.speed+(accel?dt*(boost?1.3:.72): -dt*.38)-(brake?dt*1.4:0)));
 p.x+=steer*dt*(.62+p.speed*.18);p.x=Math.max(.12,Math.min(.88,p.x));if(p.x<.17||p.x>.83)p.speed=Math.max(0,p.speed-dt*.65);
 p.progress+=p.speed*dt*(game.mode==='bot'&&i===1?.095:.09);p.lap=Math.floor(p.progress/10);if(p.lap>=3){p.finished=true;p.progress=30}
 const speed=$('speed'+i),bar=$('bar'+i),nit=$('nitro'+i);if(speed)speed.textContent=Math.round(p.speed*220)+' KM/H';if(bar)bar.style.width=(p.nitro)+'%';if(nit){nit.textContent=boost?'⚡ NITRO ACTIVE':p.nitro>=99?'⚡ NITRO READY · '+(i===0?'SHIFT':game.mode==='two'?'ENTER':'AUTO'):'⚡ RECHARGING';nit.classList.toggle('ready',p.nitro>=99)}
 });
 if(game.players.some(p=>p.finished)){game.phase='done';let winner=game.players.slice().sort((a,b)=>b.progress-a.progress)[0];$('finish').innerHTML=`${winner.name} WINS!<small>Race complete · ${formatTime(game.elapsed)} · Restart or change cars to race again</small>`;$('finish').classList.remove('hidden')}}
function draw(){if(!game)return;ctx.clearRect(0,0,W,H);ctx.fillStyle='#183b2b';ctx.fillRect(0,0,W,H);
 // grass texture
 for(let y=0;y<H;y+=34){ctx.fillStyle=y%68?'#1b422f':'#1d4732';ctx.fillRect(0,y,W,17)}
 const roadX=175,roadW=550;ctx.fillStyle='#333b47';ctx.fillRect(roadX,0,roadW,H);ctx.fillStyle='#d6dce2';ctx.fillRect(roadX,0,9,H);ctx.fillRect(roadX+roadW-9,0,9,H);
 for(let y=-60+(game.road*90%80);y<H;y+=80){ctx.fillStyle='#e8e8e8';ctx.fillRect(W/2-5,y,10,43)}
 // side rumble strips
 for(let y=-35+(game.road*100%50);y<H;y+=50){ctx.fillStyle='#f4f4f4';ctx.fillRect(roadX+10,y,10,25);ctx.fillRect(roadX+roadW-20,y,10,25)}
 // start/finish stripe
 if(game.elapsed<5){for(let x=roadX+20;x<roadX+roadW-20;x+=24){ctx.fillStyle=(Math.floor(x/24)%2)?'#111':'#fff';ctx.fillRect(x,26,24,13)}}
 game.players.forEach((p,i)=>{const x=roadX+roadW*p.x,y=i===0?H*.72:H*.34;drawCar(x,y,p.color,p.speed>1.1)});
 ctx.fillStyle='#d7e0ea';ctx.font='11px DM Sans';ctx.fillText('NEON CIRCUIT',roadX+20, H-18)}
function drawCar(x,y,color,boost){ctx.save();ctx.translate(x,y);ctx.rotate(-.02);if(boost){ctx.fillStyle='#ff9b4a';ctx.beginPath();ctx.moveTo(-10,22);ctx.lineTo(0,48+Math.random()*12);ctx.lineTo(10,22);ctx.fill()}
 ctx.fillStyle='#080b10';ctx.fillRect(-21,-27,7,18);ctx.fillRect(14,-27,7,18);ctx.fillRect(-21,10,7,18);ctx.fillRect(14,10,7,18);
 ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(-17,-32,34,66,9);ctx.fill();ctx.fillStyle='#b9e8ed';ctx.beginPath();ctx.roundRect(-12,-18,24,19,5);ctx.fill();ctx.fillStyle='#fff4b0';ctx.fillRect(-13,-29,7,4);ctx.fillRect(6,-29,7,4);ctx.restore()}
function formatTime(s){let m=Math.floor(s/60),sec=Math.floor(s%60);return String(m).padStart(2,'0')+':'+String(sec).padStart(2,'0')}
