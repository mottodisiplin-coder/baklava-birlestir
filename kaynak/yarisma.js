/* ---------- Çevrimiçi yarışma: Firebase anonim giriş + Realtime Database (REST) ---------- */
const NET=window.ONLINE_AYAR||@@ONLINE@@,NKEY='baklava1o';
const online=()=>!!(NET.key&&NET.db),nap=ms=>new Promise(r=>setTimeout(r,ms));
let O={};try{O=JSON.parse(localStorage.getItem(NKEY)||'{}')}catch(e){}
const storeO=()=>{try{localStorage.setItem(NKEY,JSON.stringify(O))}catch(e){}};
async function http(u,o){const a=new AbortController,t=setTimeout(()=>a.abort(),8000);try{const r=await fetch(u,{...o,signal:a.signal});return{ok:r.ok,st:r.status,d:await r.json().catch(()=>null)}}finally{clearTimeout(t)}}
const AUTH=NET.auth||'https://identitytoolkit.googleapis.com',TOK=NET.tok||'https://securetoken.googleapis.com',JS={'Content-Type':'application/json'};
let signing=null;
function token(){if(O.t&&Date.now()<O.x)return Promise.resolve(O.t);return signing||(signing=sign().finally(()=>signing=null))}
async function sign(){if(O.rt){const r=await http(`${TOK}/v1/token?key=${NET.key}`,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(O.rt)});
if(r.ok){O.t=r.d.id_token;O.rt=r.d.refresh_token;O.x=Date.now()+(r.d.expires_in-120)*1e3;storeO();return O.t}if(r.st!==400)throw Error('net');O={no:O.no}}
const r=await http(`${AUTH}/v1/accounts:signUp?key=${NET.key}`,{method:'POST',headers:JS,body:'{"returnSecureToken":true}'});if(!r.ok)throw Error('net');
O.t=r.d.idToken;O.rt=r.d.refreshToken;O.uid=r.d.localId;O.x=Date.now()+(r.d.expiresIn-120)*1e3;if(!O.no)O.no=newName();storeO();return O.t}
async function db(m,p,b,q){const t=await token();return http(`${NET.db}/${p}.json?auth=${t}${q||''}${NET.ns?'&ns='+NET.ns:''}`,{method:m,body:b===undefined?undefined:JSON.stringify(b)})}
const NOW={'.sv':'timestamp'};
/* adlar serbest yazı değil "tatlı + sayı": herkes kendi dilinde görür, kötü söz yazılamaz */
const newName=()=>`${Math.random()*11|0}-${1000+(Math.random()*9000|0)}`;
const nameOf=n=>{const m=/^(\d\d?)-(\d{4})$/.exec(n);return m&&T('names')[m[1]]?{l:+m[1],s:`${T('names')[m[1]]} ${m[2]}`}:{l:0,s:'?'}};

/* ---------- Lig ---------- */
const week=()=>Math.floor((Date.now()/864e5+3)/7),weekLeft=()=>7-Math.floor(Date.now()/864e5+3)%7;
const PRIZE=i=>i===0?300:i===1?200:i===2?100:i<10?50:0;
function points(n){if(!online()||!O.uid)return;O.pend=Math.min(300,(O.pend||0)+n);storeO();flush().catch(()=>{})}
const top50=async w=>{const r=await db('GET','lig/'+w,undefined,'&orderBy="p"&limitToLast=50');if(!r.ok)throw Error('net');return Object.entries(r.d||{}).map(([u,q])=>({u,n:q.n,p:+q.p||0})).sort((a,b)=>b.p-a.p||(a.u<b.u?-1:1))};
let flushing=null;const flush=()=>flushing||(flushing=doFlush().finally(()=>flushing=null));
async function doFlush(){const w=week();await token();
if(O.lw&&O.lw<w){const l=await top50(O.lw),i=l.findIndex(q=>q.u===O.uid);const old=O.old;O.old=O.lw;O.lw=0;O.lp=0;storeO();if(i>=0){const g=PRIZE(i);if(g)earn(g);toast(T('prize',{n:i+1})+(g?` +${g} ${T('gold')}`:''));sfx.win()}if(old)await db('DELETE',`lig/${old}/${O.uid}`)}
if(!O.pend)return;const r=await db('GET',`lig/${w}/${O.uid}`);if(!r.ok)return;const add=Math.min(100,O.pend),p=(r.d?+r.d.p:0)+add;
const s=await db('PUT',`lig/${w}/${O.uid}`,{n:O.no,p,w,t:NOW});if(s.ok){O.pend-=add;O.lw=w;O.lp=p;storeO()}}
async function league(){state='league';const mine=()=>state==='league';const head=`<h2>${T('league')}</h2>`,wait=`<div class="spin"></div>`,foot=btn('b','b',T('back'));
const draw=(m,rn)=>{show(head+m+(rn?btn('rn','g',T('rename')):'')+foot);$('b').onclick=goHome;if(rn)$('rn').onclick=async()=>{const n=O.no;O.no=newName();storeO();if(O.lw===week()){const r=await db('PUT',`lig/${O.lw}/${O.uid}/n`,O.no).catch(()=>({}));if(!r.ok){O.no=n;storeO();toast(T('offline'));return}}if(mine())league()}};
if(!online()){draw(`<p>${T('soon')}</p>`);return}draw(wait);
try{await flush().catch(()=>{});const l=await top50(week());if(!mine())return;const row=(q,i)=>{const n=nameOf(q.n),me=q.u===O.uid;return`<div class="rk${me?' me':''}"><b>${i}</b><canvas width="100" height="100" data-l="${n.l}"></canvas><span>${n.s}${me?` (${T('you')})`:''}</span>${i<=10?`<small>${gld(PRIZE(i-1))}</small>`:''}<b>${q.p}</b></div>`};
draw(`<p>${T('endsIn',{n:weekLeft()})}</p>`+(l.length?l.map((q,i)=>row(q,i+1)).join(''):`<p>${T('empty')}</p>`)+(l.some(q=>q.u===O.uid)?'':row({u:O.uid,n:O.no,p:O.lw===week()?O.lp||0:0},l.length<50?'-':'50+')),1)}catch(e){if(mine())draw(`<p>${T('offline')}</p>`)}}

/* ---------- Eşleşme ---------- */
let seek=0;/* her arama/düello bir numara alır; numara değişince eski döngü durur */
const newCode=()=>Array.from({length:5},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.random()*32|0]).join('');
function duel(){state='duel';seek++;const on=online();show(`<h2>${T('duel')}</h2><p>${T('duelD')}</p>${on?btn('f','',T('find'))+btn('fr','g',T('friend')):`<p><b>${T('soon')}</b></p>`}${btn('rb',on?'b':'g',T('robot'))}${btn('b','b',T('back'))}`);
if(on){$('f').onclick=()=>{audio();sfx.tap();find()};$('fr').onclick=()=>{sfx.tap();friend()}}$('rb').onclick=()=>{audio();robot()};$('b').onclick=goHome}
function searching(m){state='search';show(`<h2>${T('duel')}</h2>${m}<div class="spin"></div>${btn('b','b',T('no'))}`);$('b').onclick=duel}
function noOpp(k){state='duel';show(`<h2>${T('duel')}</h2><p>${T(k)}</p>${btn('f','',T('retry'))}${btn('rb','g',T('robot'))}${btn('b','b',T('back'))}`);$('f').onclick=duel;$('rb').onclick=()=>{audio();robot()};$('b').onclick=goHome}
async function open(){for(let i=0;i<4;i++){const id=newCode();const r=await db('PUT','oda/'+id,{a:O.uid,an:O.no,s:1+(Math.random()*2e9|0),t:NOW});if(r.ok){O.oda=id;storeO();return id}}throw Error('net')}
async function join(id){await token();const r=await db('PUT',`oda/${id}/b`,{u:O.uid,n:O.no,t:NOW});if(!r.ok)return null;const g=await db('GET','oda/'+id);return g.ok&&g.d&&g.d.b&&g.d.b.u===O.uid?g.d:null}
const leave=id=>{db('DELETE','bekle/'+O.uid).catch(()=>{});if(id)db('DELETE','oda/'+id).catch(()=>{})};
async function host(pub,me,onId){await token();if(O.oda)await db('DELETE','oda/'+O.oda);let id=await open(),t0=performance.now(),i=0;if(onId)onId(id);
for(;;i++){if(me!==seek||document.hidden&&pub){leave(id);if(me===seek)noOpp('noopp');return}
const r=await db('GET','oda/'+id);if(me!==seek)continue;if(r.ok&&r.d&&r.d.b){if(pub)db('DELETE','bekle/'+O.uid).catch(()=>{});begin('a',id,r.d);return}
const late=performance.now()-t0>(pub?30000:300000);
if(pub&&!late&&i%2===0){await db('PUT','bekle/'+O.uid,{o:id,t:NOW});const l=(await db('GET','bekle',undefined,'&orderBy="t"&limitToLast=20')).d||{},my=l[O.uid];
/* iki bekleyenden kimliği büyük olan öbürünün odasına geçer; kendi odasını silebildiyse oraya kimse girmemiştir */
const c=my&&Object.entries(l).filter(([u,q])=>u<O.uid&&q.t>my.t-9000).sort((a,b)=>b[1].t-a[1].t)[0];
if(c&&me===seek&&(await db('DELETE','oda/'+id)).ok){const g=await join(c[1].o);if(g){db('DELETE','bekle/'+O.uid).catch(()=>{});O.oda=c[1].o;storeO();if(me===seek)begin('b',c[1].o,g);return}id=await open()}}
if(late&&(await db('DELETE','oda/'+id)).ok){leave();noOpp('noopp');return}
await nap(1300)}}
function find(){const me=++seek;searching(`<p>${T('searching')}</p>`);host(true,me).catch(()=>{if(me===seek)noOpp('offline')})}
function friend(){state='duel';show(`<h2>${T('friend')}</h2>${btn('cr','',T('create'))}<div class="row" style="margin-top:16px"><input id="cd" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="${T('code')}" placeholder="${T('code')}"><button class="btn g" id="jn" style="margin:0">${T('join')}</button></div>${btn('b','b',T('back'))}`);
$('cr').onclick=()=>{audio();const me=++seek;searching('');host(false,me,id=>{if(me===seek)searching(`<p>${T('share')}</p><p class="big code">${id}</p>`)}).catch(()=>{if(me===seek)noOpp('offline')})};
$('jn').onclick=async()=>{audio();const id=$('cd').value.trim().toUpperCase();if(!/^[A-Z2-9]{5}$/.test(id)){toast(T('codeBad'));return}const me=++seek;searching('');try{const g=await join(id);if(me!==seek)return;if(g){O.oda=id;storeO();begin('b',id,g)}else{friend();toast(T('codeBad'))}}catch(e){if(me===seek)noOpp('offline')}};$('b').onclick=duel}

/* ---------- Düello ---------- */
const DSEC=90,seeded=s=>()=>(s=s*16807%2147483647)/2147483647;
function begin(role,id,g){const me=++seek;const d={role,id,seed:g.s,on:role==='a'?g.b.n:g.an};enter(d);link2(d,me)}
function robot(){++seek;const k=(S.dq||3000)*(.7+Math.random()*.55),steps=[];for(let t=5+Math.random()*4;t<DSEC;t+=2+Math.random()*6)steps.push(t);const w=steps.map(()=>.3+Math.random()),sum=w.reduce((a,b)=>a+b);enter({bot:steps.map((t,i)=>[t,Math.round(w[i]/sum*k/5)*5]),seed:1+(Math.random()*2e9|0)})}
function enter(d){Object.assign(d,{os:0,t0:Date.now(),end:Date.now()+DSEC*1e3,beep:11});start(0,d)}
const oppName=d=>d.bot?'🤖':nameOf(d.on).s;
/* iki saniyede bir puanını yazar, rakibinkini okur */
async function link2(d,me){const mine='p'+d.role,his=d.role==='a'?'pb':'pa';let seen=0;d.live=performance.now();d.mine=performance.now();
while(me===seek&&!d.over){try{const f=!!d.done;const w=await db('PUT',`oda/${d.id}/${mine}`,{s:Math.min(score0(d),2e6),f,t:NOW});const r=await db('GET',`oda/${d.id}/${his}`);if(w.ok&&r.ok){d.mine=performance.now();if(f)d.sent=1;if(r.d){d.os=+r.d.s||0;if(r.d.f)d.of=1;if(r.d.t!==seen){seen=r.d.t;d.live=performance.now()}}}}catch(e){}
if(d.done&&(d.sent&&(d.of||d.quit)||performance.now()-d.fin>40000))return;await nap(d.done?900:2000)}}
const score0=d=>d.done?d.my:run&&run.duel===d?score:0;
function duelTick(){const d=run&&run.duel;if(!d||d.done||state!=='play'&&state!=='pause')return;const left=(d.end-Date.now())/1e3;if(d.bot){const el=DSEC-left;d.os=d.bot.reduce((a,[t,p])=>a+(t<=el?p:0),0)}
const n=Math.max(0,Math.ceil(left));if(n!==d.n||d.os!==d.ho){d.n=n;d.ho=d.os;hud()}if(n<d.beep&&n>0){d.beep=n;wood(n<4?1175:880,0,.12)}if(left<=0)duelEnd(d)}
async function duelEnd(d,quit){d.done=1;d.quit=quit;d.fin=performance.now();d.my=quit?0:score;CH=[];hold=false;state='dwait';S.games++;if(!quit)S.dq=Math.round((S.dq||d.my)*.6+d.my*.4);store();sfx.over();
if(!d.bot){const me=seek;show(`<h2>${T('duel')}</h2>${versus(d)}<div class="spin"></div>`);const t0=performance.now();while(me===seek&&!(d.sent&&d.of)){const n=performance.now();if(d.sent&&(n-d.live>14000||n-t0>30000))break;if(!d.sent&&n-d.mine>14000){d.off=1;break}await nap(300)}if(me!==seek)return}
duelOver(d,quit)}
const versus=d=>`<div class="vs"><div><canvas width="150" height="150" data-l="${d.bot?10:nameOf(O.no).l}"></canvas><small>${T('you')}</small><b>${d.my}</b></div><i>${ico('duel')}</i><div>${d.bot?'<div class="bot">🤖</div>':`<canvas width="150" height="150" data-l="${nameOf(d.on).l}"></canvas>`}<small>${oppName(d)}</small><b>${d.os}</b></div></div>`;
function duelOver(d,quit){state='dover';if(!quit||d.sent)d.over=1;if(d.off){show(`<h2>${T('duel')}</h2><p>${T('offline')}</p>${btn('b','b',T('back'))}`);$('b').onclick=duel;return}
/* rakip bitirmeden koptuysa kazanan kalan oyuncudur */
const gone=!d.bot&&!d.of,r=quit?-1:gone?1:Math.sign(d.my-d.os),g=d.bot?(r>0?5:0):r>0?25:r?5:12;if(g)earn(g);if(r>0){if(!d.bot)stat('duel');sfx.win();for(let i=0;i<90;i++)CF.push({x:Math.random()*sw,y:-Math.random()*sh*.6,v:140+Math.random()*200,a:Math.random()*6,c:['#ff4a5c','#ffe94a','#62c312','#4ab8ff','#b57aff'][i%5],s:5+Math.random()*6})}store();if(!d.bot&&!quit)points(r>0?30:r?8:15);
show(`<h2>${T(r>0?'win':r?'lose':'draw')}</h2>${versus(d)}${g?`<p>+${gld(g)}</p>`:''}${btn('ag','',T('retry'))}<div class="row">${btn('lg','g',T('league'))}${btn('b','b',T('home'))}</div>`);
const go=f=>()=>{if(!adCb){audio();inter(f)}};$('ag').onclick=go(d.bot?robot:duel);$('lg').onclick=go(league);$('b').onclick=go(goHome)}
function duelPause(){hold=false;CH=[];state='pause';show(`<h2>${T('duel')}</h2>${btn('r','',T('cont'))}${btn('q','b',T('giveup'))}`);$('r').onclick=resume;$('q').onclick=()=>duelEnd(run.duel,1)}
async function wipe(){seek++;try{await token();const w=week(),r=[];for(const p of[...new Set([w,O.lw,O.old].filter(Boolean))].map(q=>`lig/${q}/${O.uid}`).concat('bekle/'+O.uid))r.push(await db('DELETE',p));if(O.oda)await db('DELETE','oda/'+O.oda);if(r.some(q=>!q.ok))throw 0;const a=await http(`${AUTH}/v1/accounts:delete?key=${NET.key}`,{method:'POST',headers:JS,body:JSON.stringify({idToken:O.t})});if(!a.ok)throw 0;O={};localStorage.removeItem(NKEY);toast(T('deleted'))}catch(e){toast(T('offline'))}}
