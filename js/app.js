/* JV Playbook: the app shell and the 2D diagram view.
   mount(root) is the only entry point. index.html calls it on GitHub Pages; the Onusly
   Custom code block calls it from inside its sealed frame (see README).
   The 3D view (view3d.js) is loaded only when someone taps 3D. */
import { PLAYS, ZONE23 } from './plays.js';
import { TEMPLATE } from './template.js';

const CSS_URL = new URL('../css/app.css', import.meta.url).href;
const VIEW3D_URL = new URL('./view3d.js', import.meta.url).href;

function loadCss() {
  return new Promise((resolve) => {
    if (document.querySelector('link[data-pb]')) return resolve();
    const l = document.createElement('link');
    l.rel = 'stylesheet'; l.href = CSS_URL; l.dataset.pb = '1';
    l.onload = l.onerror = () => resolve();
    document.head.append(l);
  });
}

/* A casual team password: it keeps the page from being wandered into, nothing more
   (the code and this hash are public). Not case sensitive. */
const PASS_HASH = 1499353440;
function gate(root) {
  return new Promise((resolve) => {
    root.innerHTML = '<div class="gate"><h1>Team password</h1><input id="pb-pw" type="password" placeholder="Password" autocomplete="off" autocapitalize="off"><button id="pb-pwgo">Open playbook</button><p id="pb-pwerr" aria-live="polite"></p></div>';
    const input = root.querySelector('#pb-pw'), err = root.querySelector('#pb-pwerr');
    const go = () => {
      let h = 5381;
      for (const c of input.value.trim().toLowerCase()) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0;
      if (h === PASS_HASH) resolve(); else { err.textContent = 'Wrong password.'; input.select(); }
    };
    root.querySelector('#pb-pwgo').onclick = go;
    // No <form>: the sealed frame can't submit one. And no bare boolean return here:
    // returning false from a key handler throws the key away.
    input.onkeydown = (e) => { if (e.key === 'Enter') go(); };
  });
}

export async function mount(root, { password = true } = {}) {
  await loadCss();
  if (password) await gate(root);
  root.innerHTML = TEMPLATE;
  start(root);
}

function start(root) {

/* ---------- Court drawing ---------- */
const NS='http://www.w3.org/2000/svg';
function el(n,a){const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);return e;}
function halfCourt(g){
  const L='var(--court-line)';
  g.append(el('rect',{x:0,y:0,width:500,height:470,fill:'var(--court)',rx:4}));
  g.append(el('rect',{x:190,y:280,width:120,height:190,fill:'var(--court-paint)',stroke:L,'stroke-width':2.5}));
  g.append(el('circle',{cx:250,cy:280,r:60,fill:'none',stroke:L,'stroke-width':2.5}));
  g.append(el('path',{d:'M55 470 V385.7 A197.5 197.5 0 0 1 445 385.7 V470',fill:'none',stroke:L,'stroke-width':2.5}));
  g.append(el('path',{d:'M190 0 A60 60 0 0 0 310 0',fill:'none',stroke:L,'stroke-width':2.5}));
  g.append(el('line',{x1:0,y1:1.5,x2:500,y2:1.5,stroke:L,'stroke-width':3}));
  g.append(el('line',{x1:220,y1:432,x2:280,y2:432,stroke:L,'stroke-width':4}));
  g.append(el('circle',{cx:250,cy:417,r:7.5,fill:'none',stroke:'var(--ball)','stroke-width':3}));
}
function fullCourt(g){
  const L='var(--court-line)';
  g.append(el('rect',{x:0,y:0,width:940,height:500,fill:'var(--court)',rx:4}));
  g.append(el('rect',{x:0,y:190,width:190,height:120,fill:'var(--court-paint)',stroke:L,'stroke-width':2.5}));
  g.append(el('rect',{x:750,y:190,width:190,height:120,fill:'var(--court-paint)',stroke:L,'stroke-width':2.5}));
  g.append(el('circle',{cx:190,cy:250,r:60,fill:'none',stroke:L,'stroke-width':2.5}));
  g.append(el('circle',{cx:750,cy:250,r:60,fill:'none',stroke:L,'stroke-width':2.5}));
  g.append(el('path',{d:'M0 55 H83.8 A197.5 197.5 0 0 1 83.8 445 H0',fill:'none',stroke:L,'stroke-width':2.5}));
  g.append(el('path',{d:'M940 55 H856.2 A197.5 197.5 0 0 0 856.2 445 H940',fill:'none',stroke:L,'stroke-width':2.5}));
  g.append(el('circle',{cx:470,cy:250,r:60,fill:'none',stroke:L,'stroke-width':2.5}));
  g.append(el('line',{x1:470,y1:0,x2:470,y2:500,stroke:L,'stroke-width':2.5}));
  g.append(el('rect',{x:0,y:0,width:940,height:500,fill:'none',stroke:L,'stroke-width':3}));
  g.append(el('line',{x1:40,y1:220,x2:40,y2:280,stroke:L,'stroke-width':4}));
  g.append(el('line',{x1:900,y1:220,x2:900,y2:280,stroke:L,'stroke-width':4}));
  g.append(el('circle',{cx:52.5,cy:250,r:7.5,fill:'none',stroke:'var(--ball)','stroke-width':3}));
  g.append(el('circle',{cx:887.5,cy:250,r:7.5,fill:'none',stroke:'var(--ball)','stroke-width':3}));
}

/* ---------- State ---------- */
const $=id=>root.querySelector('#pb-'+id);
// Remembered on this phone when the browser allows it. Inside the Onusly sealed frame
// there is no storage, so there it quietly remembers nothing.
const store={
  get(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } },
  set(k,v){ try{ v==null?localStorage.removeItem(k):localStorage.setItem(k,v); }catch(e){} }
};
const SPEEDS=[{v:.5,label:'Slow'},{v:1,label:'Normal'},{v:2,label:'Fast'}];
const POSNAMES={1:'Point',2:'Shooting guard',3:'Wing',4:'Forward',5:'Center'};
// How the 2D diagram draws each action. jog / slide / closeout are all a plain arrow.
const DRAW={cut:'cut',jog:'cut',slide:'cut',closeout:'cut',screen:'screen',dribble:'dribble',pass:'pass',handoff:'handoff'};
const isBall=m=>m.act==='pass'||m.act==='handoff';
const target=m=>m.path[m.path.length-1];

let play, states=[], stepIdx=0, R=16, ptype='offense';
let me=store.get('jvpb-me'); if(!/^[1-5]$/.test(me||'')) me=null;
let names={}; try{ names=JSON.parse(store.get('jvpb-names')||'{}')||{}; }catch(e){ names={}; }
let speedIdx=1, running=false, runTimer=null, animTimer=null;
const speed=()=>SPEEDS[speedIdx].v, dur=()=>900/speed(), lead=()=>Math.max(150,350/speed());

/* positions + ball holder before each step (and after the last one) */
function buildStates(p){
  const out=[]; const pos={}; for(const id in p.players) pos[id]=p.players[id].at.slice(); let ball=p.ball;
  const snap=()=>{ const c={}; for(const id in pos) c[id]=pos[id].slice(); out.push({pos:c,ball}); };
  snap();
  for(const s of p.steps){ for(const m of s.moves){ if(isBall(m)) ball=m.to; else pos[m.who]=target(m).slice(); } snap(); }
  return out;
}

/* ---------- Court ---------- */
const stage=$('stage');
let svg, gMoves, gBall, playerEls={};

function buildSvg(){
  stage.innerHTML='';
  const full=play.court==='full'; R=full?26:16;
  svg=el('svg',{viewBox: full?'-20 -22 1024 544':'-14 130 528 354', class: full?'full':'half', role:'img', 'aria-label':play.name+' diagram'});
  const defs=el('defs',{});
  for(const [id,c] of [['ah','var(--marker)'],['ahy','var(--you)']]){
    const m=el('marker',{id,viewBox:'0 0 10 10',refX:'8',refY:'5',markerWidth:'7',markerHeight:'7',orient:'auto-start-reverse'});
    m.append(el('path',{d:'M0 0 L10 5 L0 10 z',fill:c,stroke:id==='ahy'?'var(--you-ink)':'none','stroke-width':1.2,'stroke-linejoin':'round'})); defs.append(m);
  }
  svg.append(defs);
  const court=el('g',{}); (full?fullCourt:halfCourt)(court); svg.append(court);
  if(play.zone){ const z=el('g',{}); for(const [x,y] of ZONE23) z.append(el('path',{class:'def',d:`M${x-9} ${y-9} L${x+9} ${y+9} M${x+9} ${y-9} L${x-9} ${y+9}`})); svg.append(z); }
  gMoves=el('g',{}); svg.append(gMoves);
  const gPlayers=el('g',{}); svg.append(gPlayers);
  playerEls={};
  for(const id of Object.keys(play.players)){
    const opp=isNaN(id);
    const g=el('g',{class:'player'+(opp?' opp':'')});
    if(!opp){ g.append(el('circle',{class:'hit',r:R*1.7})); g.addEventListener('click',()=>pick(id)); }
    g.append(el('circle',{class:'tok',r:opp?R*.8:R}));
    const t=el('text',{}); t.textContent=opp?'O':id; g.append(t);
    gPlayers.append(g); playerEls[id]=g;
  }
  gBall=el('g',{class:'ball'}); gBall.append(el('circle',{r:R*.44,fill:'var(--ball)',stroke:'#fff','stroke-width':1.5}));
  svg.append(gBall);
  stage.append(svg);
}
function place(id,p){ playerEls[id].style.transform=`translate(${p[0]}px,${p[1]}px)`; }
function ballAt(st){ const [x,y]=st.pos[st.ball]; const o=R*(isNaN(st.ball)?.7:.88); gBall.style.transform=`translate(${x+o}px,${y-o}px)`; }

function shorten(a,b,ra,rb){ const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1; return [[a[0]+dx/d*ra,a[1]+dy/d*ra],[b[0]-dx/d*rb,b[1]-dy/d*rb]]; }
function zigzag(a,b){ const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1,nx=-dy/d,ny=dx/d,w=R*.44; let s=`M${a[0]} ${a[1]}`; const n=Math.max(2,Math.floor(d/(R*.75))); for(let i=1;i<=n;i++){ const t=i/n,amp=i<n?(i%2?w:-w):0; s+=` L${a[0]+dx*t+nx*amp} ${a[1]+dy*t+ny*amp}`; } return s; }

function drawMoves(k){
  gMoves.innerHTML='';
  const pos=states[k].pos, end=states[k+1].pos, u=R/16;
  const mineEls=[];
  for(const m of play.steps[k].moves){
    const type=DRAW[m.act], who=m.who; let from=pos[who], to, mine=who===me;
    if(isBall(m)){ to=end[m.to]; mine=mine||m.to===me; } else to=target(m);
    const cls='mv '+type+(mine?' you':me!==null?' dim':''), head=`url(#${mine?'ahy':'ah'})`;
    const [a,b]=shorten(from,to,R+3,type==='screen'?R+2:R+8);
    if(Math.hypot(b[0]-a[0],b[1]-a[1])<4) continue;
    let p;
    if(type==='dribble') p=el('path',{class:cls,d:zigzag(a,b),'marker-end':head});
    else if(type==='screen'){ const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1,nx=-dy/d*R*.7,ny=dx/d*R*.7; p=el('path',{class:cls,d:`M${a[0]} ${a[1]} L${b[0]} ${b[1]} M${b[0]+nx} ${b[1]+ny} L${b[0]-nx} ${b[1]-ny}`}); }
    else if(type==='handoff'){ const x=(a[0]+b[0])/2,y=(a[1]+b[1])/2; p=el('path',{class:cls,d:`M${a[0]} ${a[1]} L${b[0]} ${b[1]} M${x-6*u} ${y-9*u} L${x-2*u} ${y+9*u} M${x+2*u} ${y-9*u} L${x+6*u} ${y+9*u} M${x-9*u} ${y-3*u} L${x+9*u} ${y-3*u} M${x-9*u} ${y+3*u} L${x+9*u} ${y+3*u}`,'marker-end':head}); }
    else p=el('path',{class:cls,d:`M${a[0]} ${a[1]} L${b[0]} ${b[1]}`,'marker-end':head});
    if(mine){ const under=p.cloneNode(); under.setAttribute('class','mv under'); under.removeAttribute('marker-end'); mineEls.push(under,p); } else gMoves.append(p);
  }
  gMoves.append(...mineEls);
}

/* ---------- Render one step ---------- */
/* The words for the current step: shared by the 2D and the 3D view. */
function renderText(){
  const k=stepIdx, n=play.steps.length, step=play.steps[k];
  $('playName').textContent=play.name; $('playCat').textContent=play.cat;
  $('stepNum').textContent=`Step ${k+1}`; $('stepTitle').textContent=step.title;
  const mine=me!==null;
  $('youbox').hidden=!mine; $('team').hidden=!mine; $('allText').hidden=mine; $('pickHint').hidden=mine;
  $('allText').textContent=step.text; $('teamText').textContent=step.text;
  if(mine){
    $('youNum').textContent=me;
    $('youLabel').textContent=names[me]?`${names[me]}, your job`:'Your job';
    $('youText').textContent=step.roles[me]||'Hold your spot and stay ready.';
  }
  [...$('prog').children].forEach((b,i)=>{ b.className=i<k?'done':i===k?'on':''; b.setAttribute('aria-current',i===k?'step':'false'); });
  // the one line of words that stays on screen in full-screen mode
  $('fsline').textContent=mine?`Your job: ${step.roles[me]||'Hold your spot and stay ready.'}`:step.text;
  $('fsline').classList.toggle('you',mine);
  if(is3d){ $('prev').disabled=false; $('prev').textContent='Restart'; $('next').textContent=cam; }
  else { $('prev').disabled=k===0; $('prev').textContent='Back'; $('next').textContent=k===n-1?'Restart':'Next'; }
  $('card').scrollTop=0;
}
function render(animate=true){
  if(is3d){ renderText(); return; }
  clearTimeout(animTimer);
  const k=stepIdx, st=states[k], nx=states[k+1], from=animate?st:nx;
  for(const id in playerEls){
    const g=playerEls[id], mine=id===me, opp=isNaN(id);
    g.classList.add('notrans'); place(id,from.pos[id]);
    g.classList.toggle('you',mine); g.classList.toggle('dim',me!==null&&!mine&&!opp);
    if(!opp) g.querySelector('.tok').setAttribute('r',mine?R*1.2:R);
  }
  gBall.classList.add('notrans'); ballAt(from);
  svg.getBoundingClientRect();
  for(const id in playerEls) playerEls[id].classList.remove('notrans');
  gBall.classList.remove('notrans');
  drawMoves(k);
  renderText();
  if(animate) animTimer=setTimeout(()=>{ for(const id in playerEls) place(id,nx.pos[id]); ballAt(nx); }, lead());
}

/* ---------- Choosing things ---------- */
function buildProg(){
  const w=$('prog'); w.innerHTML='';
  play.steps.forEach((s,i)=>{ const b=document.createElement('button'); b.setAttribute('aria-label',`Step ${i+1}: ${s.title}`); b.onclick=()=>goStep(i); w.append(b); });
}
function selectPlay(p){
  stopRun(); play=p; ptype=p.type; states=buildStates(p); stepIdx=0;
  store.set('jvpb-play',p.id);
  buildSvg(); buildProg(); buildPlays();
  if(is3d&&!can3d()) leave3d();
  syncViewUi();
  if(is3d&&view3d){ view3d.setPlay(play); view3d.setMe(me); renderText(); view3d.play(); } else render();
}
function pick(id){
  me=me===String(id)?null:String(id); store.set('jvpb-me',me);
  $('posrow').classList.remove('nudge');
  buildPositions();
  if(view3d){ view3d.setMe(me); if(is3d) setCam(me!==null?'Follow':cam==='Follow'?'Broadcast':cam); }
  render();
}
function goStep(i){
  if(is3d){ if(view3d) view3d.seekStep(i); else { stepIdx=i; renderText(); } return; }
  stopRun(); stepIdx=i; render();
}
function next(){ goStep((stepIdx+1)%play.steps.length); }
function prev(){ if(stepIdx>0) goStep(stepIdx-1); }

function buildPositions(){
  const wrap=$('positions'); wrap.innerHTML='';
  $('posrow').classList.toggle('named',[1,2,3,4,5].some(n=>names[n]));
  for(const n of [1,2,3,4,5]){
    const b=document.createElement('button'); b.className='pos'; b.textContent=n;
    b.setAttribute('aria-pressed',String(n)===me);
    b.setAttribute('aria-label',`Number ${n}, ${names[n]||POSNAMES[n]}`);
    if(names[n]){ const i=document.createElement('i'); i.textContent=names[n]; b.append(i); }
    b.onclick=()=>pick(n);
    wrap.append(b);
  }
}
function buildNames(){
  const w=$('nameInputs'); w.innerHTML='';
  for(const n of [1,2,3,4,5]){
    const l=document.createElement('label'); const s=document.createElement('span'); s.textContent=n; l.append(s);
    const i=document.createElement('input'); i.id='pb-name'+n; i.placeholder=POSNAMES[n]; i.value=names[n]||''; i.maxLength=14; i.autocomplete='off';
    i.oninput=()=>{ names[n]=i.value.trim(); store.set('jvpb-names',JSON.stringify(names)); buildPositions(); render(false); };
    l.append(i); w.append(l);
  }
}

/* ---------- Sheets ---------- */
const playSheet=$('playSheet'), menuSheet=$('menuSheet'); let opener=null;
function openSheet(s,btn){ opener=btn; s.classList.add('open'); const f=s.querySelector('[aria-pressed="true"],button,input'); if(f) f.focus({preventScroll:true}); }
function closeSheets(){ const was=playSheet.classList.contains('open')||menuSheet.classList.contains('open'); playSheet.classList.remove('open'); menuSheet.classList.remove('open'); if(was&&opener) opener.focus({preventScroll:true}); }
const sidebar=window.matchMedia('(min-width:1100px)');
function buildPlays(){
  const all=sidebar.matches;
  playSheet.setAttribute('role',all?'navigation':'dialog');
  all?playSheet.removeAttribute('aria-modal'):playSheet.setAttribute('aria-modal','true');
  root.querySelectorAll('#pb-types button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.type===ptype));
  const wrap=$('plays'); wrap.innerHTML='';
  for(const t of all?['offense','defense']:[ptype]){
    if(all){ const h=document.createElement('h3'); h.textContent=t==='offense'?'Offense':'Defense'; wrap.append(h); }
    const list=PLAYS.filter(p=>p.type===t);
    for(const c of [...new Set(list.map(p=>p.cat))]){
      const g=document.createElement('div'); g.className='grp';
      const s=document.createElement('span'); s.textContent=c; g.append(s);
      for(const p of list.filter(p=>p.cat===c)){
        const b=document.createElement('button'); b.className='chip'; b.textContent=p.name;
        b.setAttribute('aria-pressed',p===play);
        b.onclick=()=>{ closeSheets(); selectPlay(p); };
        g.append(b);
      }
      wrap.append(g);
    }
  }
}
sidebar.addEventListener('change',()=>{ closeSheets(); buildPlays(); });
$('openPlays').onclick=e=>{ if(sidebar.matches) return; ptype=play.type; buildPlays(); openSheet(playSheet,e.currentTarget); };
$('openMenu').onclick=e=>openSheet(menuSheet,e.currentTarget);
root.querySelectorAll('#pb-types button').forEach(b=>b.onclick=()=>{ ptype=b.dataset.type; buildPlays(); });
root.querySelectorAll('[data-close]').forEach(b=>b.onclick=closeSheets);
[playSheet,menuSheet].forEach(s=>s.addEventListener('click',e=>{ if(e.target===s) closeSheets(); }));

/* ---------- Run the whole play (2D) ---------- */
const runBtn=$('run');
const ICON_PLAY='M1 1l10 6-10 6z', ICON_STOP='M1 1h10v12H1z', ICON_PAUSE='M1 1h3.5v12H1zM7.5 1H11v12H7.5z';
function setRunUi(on){ running=on; runBtn.classList.toggle('on',on); $('runLabel').textContent=on?'Stop':'Run play'; $('runIcon').setAttribute('d',on?ICON_STOP:ICON_PLAY); }
function stopRun(){ clearTimeout(runTimer); setRunUi(false); }
function runStep(){
  if(!running) return;
  render();
  runTimer=setTimeout(()=>{ if(!running) return; if(stepIdx>=play.steps.length-1){ stopRun(); return; } stepIdx++; runStep(); }, lead()+dur()+700/speed());
}
runBtn.onclick=()=>{
  if(is3d){ if(view3d) view3d.toggle(); return; }
  if(running){ stopRun(); return; } setRunUi(true); stepIdx=0; runStep();
};
function setSpeed(i){ speedIdx=i; document.documentElement.style.setProperty('--dur',(dur()/1000)+'s'); $('speedLabel').textContent=SPEEDS[i].label; $('speed').setAttribute('aria-label',`Speed: ${SPEEDS[i].label}. Tap to change.`); if(view3d) view3d.setSpeed(speed()); }
$('speed').onclick=()=>setSpeed((speedIdx+1)%SPEEDS.length);

$('next').onclick=()=>{ if(is3d) nextCamera(); else next(); };
$('prev').onclick=()=>{ if(is3d){ if(view3d) view3d.restart(); } else prev(); };
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){ const open=playSheet.classList.contains('open')||menuSheet.classList.contains('open'); closeSheets(); if(!open&&isFs) setFs(false); return; }
  if(e.target.matches('input')||playSheet.classList.contains('open')||menuSheet.classList.contains('open')) return;
  if(e.metaKey||e.ctrlKey||e.altKey) return;
  if(e.key==='ArrowRight') next(); else if(e.key==='ArrowLeft') prev();
  else if(/^[1-5]$/.test(e.key)) pick(e.key);
  else if(e.key===' '&&!e.target.closest('button,summary,a')){ e.preventDefault(); runBtn.click(); }
});
/* swipe the court: left = next step, right = back */
let tx=null, ty=0;
stage.addEventListener('touchstart',e=>{ const t=e.changedTouches[0]; tx=t.clientX; ty=t.clientY; },{passive:true});
stage.addEventListener('touchend',e=>{ if(tx===null) return; const t=e.changedTouches[0], dx=t.clientX-tx, dy=t.clientY-ty; tx=null; if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.5) dx<0?next():prev(); },{passive:true});

/* ---------- 2D / 3D ----------
   In 3D the same bar drives the 3D view: Back -> Restart, Run play -> Play / Pause,
   Speed stays Speed, Next -> the camera angle. The step dots jump to a step. */
const viewBtn=$('view'), stage3d=$('stage3d'), hint3d=$('hint3d');
const CAMERAS=['Broadcast','Corner','Behind','Above'];
// 'Follow' (behind your own player) joins the list once you've picked a number.
const cams=()=>me!==null?['Follow',...CAMERAS]:CAMERAS;
let is3d=false, view3d=null, cam='Broadcast';
const can3d=()=>true;                      // half and full court both have a 3D view
function set3dRunUi(on){ runBtn.classList.toggle('on',false); $('runLabel').textContent=on?'Pause':'Play'; $('runIcon').setAttribute('d',on?ICON_PAUSE:ICON_PLAY); }
function syncViewUi(){
  viewBtn.disabled=!can3d();
  viewBtn.setAttribute('aria-pressed',is3d);
  stage.hidden=is3d; stage3d.hidden=!is3d;
}
function setCam(name){ cam=cams().includes(name)?name:'Broadcast'; if(view3d) view3d.setCamera(cam); hint3d.textContent=cam==='Follow'?'Following you. Tap the camera button to change.':'Drag to look around'; renderText(); }
function nextCamera(){ const l=cams(); setCam(l[(l.indexOf(cam)+1)%l.length]); }
function leave3d(){
  is3d=false; if(view3d){ view3d.pause(); view3d.setActive(false); }
  setRunUi(false); syncViewUi();
}
async function enter3d(){
  stopRun(); is3d=true; syncViewUi(); set3dRunUi(false); renderText();
  try{
    if(!view3d){
      const { createView3D }=await import(VIEW3D_URL);
      view3d=createView3D(stage3d,{
        onStep:i=>{ stepIdx=i; renderText(); },
        onPlaying:on=>{ if(is3d) set3dRunUi(on); }
      });
      stage3d.addEventListener('pointerdown',()=>hint3d.classList.add('gone'),{once:true});
      setTimeout(()=>hint3d.classList.add('gone'),5000);
    }
    if(!is3d) return;                       // switched back while it was loading
    view3d.setActive(true); view3d.setPlay(play); view3d.setMe(me); view3d.setSpeed(speed());
    if(me!==null) cam='Follow';
    setCam(cam); view3d.seekStep(stepIdx); view3d.play();
  }catch(err){
    console.error(err);
    hint3d.className='hint3d err'; hint3d.textContent='3D isn’t available on this device. Tap 2D to go back.';
  }
}
viewBtn.onclick=()=>{ if(is3d){ leave3d(); render(); } else if(can3d()) enter3d(); };

/* ---------- Full screen ----------
   Not the browser's full screen (iPhones don't allow it, and neither does the Onusly frame):
   the app pins itself over the whole window, the court takes all the room it can, and the
   words shrink to one line. Every control still works. */
const fsBtn=$('fs'), appEl=root.querySelector('.app');
let isFs=false;
function setFs(on){
  isFs=on; appEl.classList.toggle('fs',on);
  fsBtn.setAttribute('aria-pressed',on); fsBtn.setAttribute('aria-label',on?'Exit full screen':'Full screen');
  $('fsIcon').setAttribute('d',on?'M8 3v5H3M19 8h-5V3M14 19v-5h5M3 14h5v5':'M3 8V3h5M14 3h5v5M19 14v5h-5M8 19H3v-5');
  window.scrollTo(0,0);
}
fsBtn.onclick=()=>setFs(!isFs);

setSpeed(1); buildNames(); buildPositions();
if(me===null) $('posrow').classList.add('nudge');
selectPlay(PLAYS[0]);
}
