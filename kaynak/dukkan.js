/* ---------- Altın, dükkân, başarılar, günlük hediye ---------- */
const COIN='<svg viewBox="0 0 24 24" class="coin"><circle cx="12" cy="12" r="10.500" fill="#ffc928" stroke="#a8720b" stroke-width="1.800"/><path d="m12 5.500 5 6.500-5 6.500-5-6.500z" fill="#fff2b0" stroke="#d99a12" stroke-width="1.300"/></svg>';
const gld=n=>`<span class="cn">${COIN}${n}</span>`;
const IC={shop:'<path d="M5 9h14l1.500 11.500h-17z"/><path d="M8.500 11V7a3.500 3.500 0 0 1 7 0v4" fill="none" stroke-width="2"/>',ach:'<path d="M7 3h10v7a5 5 0 0 1-10 0z"/><path d="M7 5H3.500c0 4 1.500 5.500 4 5.500M17 5h3.500c0 4-1.500 5.500-4 5.500" fill="none" stroke-width="2"/><path d="M11 14h2v4h4v3H7v-3h4z"/>',book:'<path d="M4 4c3-1 6-.5 8 1 2-1.500 5-2 8-1v15c-3-1-6-.5-8 1-2-1.500-5-2-8-1z"/><path d="M12 5v15" stroke="#fff" stroke-width="1.500"/>',set:'<path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke-width="2.500"/><circle cx="9" cy="7" r="2.800"/><circle cx="16" cy="12" r="2.800"/><circle cx="8" cy="17" r="2.800"/>',duel:'<path d="m3 3 4 1 11 12-2 2L4 7zM21 3l-4 1L6 16l2 2L20 7z"/><path d="m14 20 6-6M10 20l-6-6" fill="none" stroke-width="2.500"/>',league:'<path d="M2 21v-8h6v8zM9 21V6h6v15zM16 21v-6h6v6z"/>'};
const ico=k=>`<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1">${IC[k]}</svg>`;
if(!S.a)S.a={};if(!S.ac)S.ac=[];if(!S.own)S.own=[];if(!S.tok)S.tok=[];
const stat=(k,n)=>{S.a[k]=(S.a[k]||0)+(n||1)};
function earn(n){S.gold+=n;store()}
function spend(n){if(S.gold<n){toast(T('notEnough'));sfx.no();return false}S.gold-=n;store();sfx.serve();return true}

/* başarılar: 10 görev, her birinin 4 basamağı var; metinlerin sırası diller/ içindeki 'achs' ile aynı */
const ACH=[['serve',[25,100,400,1000]],['c8',[5,25,100,300]],['stars',[10,40,90,180]],['lv',[5,15,30,60]],['fever',[3,15,50,150]],['bee',[5,20,60,150]],['burnt',[10,50,150,400]],['duel',[1,10,40,100]],['bak',[1,5,20,50]],['days',[3,7,14,30]]],APR=[30,60,120,250];
const starSum=()=>Object.values(S.st).reduce((a,b)=>a+b,0);
const achVal=k=>k==='stars'?starSum():k==='lv'?Object.keys(S.st).length:k==='days'?S.dm||0:S.a[k]||0;
const achReady=()=>ACH.filter(([k,g],i)=>(S.ac[i]||0)<4&&achVal(k)>=g[S.ac[i]||0]).length;
function achs(){state='ach';show(`<h2>${T('ach')}</h2><p>${gld(S.gold)}</p>${ACH.map(([k,g],i)=>{const t=S.ac[i]||0,end=t>3,goal=g[Math.min(t,3)],v=Math.min(achVal(k),goal),ok=!end&&v>=goal;return`<div class="goal${ok?' ok':''}"><div>${T('achs',{n:goal},i)}<div class="tier">${[0,1,2,3].map(q=>STAR(q<t)).join('')}<small>${v} / ${goal}</small></div><div class="pb"><u style="width:${v/goal*100}%"></u></div></div>${end?STAR(1):ok?`<button class="mini g" data-i="${i}">${T('claim')} ${gld(APR[t])}</button>`:gld(APR[t])}</div>`}).join('')}${btn('b','b',T('back'))}`);
document.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{audio();const i=+b.dataset.i,t=S.ac[i]||0;S.ac[i]=t+1;earn(APR[t]);sfx.win();const y=$('ov').scrollTop;achs();$('ov').scrollTop=y});$('b').onclick=goHome}

/* günlük hediye */
const DAILY=[20,30,40,50,60,80,150];
const dayOf=o=>{const d=new Date;d.setDate(d.getDate()+o);return d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate()};
function daily(){state='daily';const n=S.dd===dayOf(-1)?(S.ds||0)+1:1,i=(n-1)%7;show(`<h2>${T('daily')}</h2><div class="days">${DAILY.map((g,q)=>`<div class="${q<i?'old':q===i?'now':''}"><small>${T('dayN',{n:n-i+q})}</small>${COIN}<b>${g}</b></div>`).join('')}</div>${btn('g','g',`${T('claim')} ${gld(DAILY[i])}`)}`);
$('g').onclick=()=>{audio();S.dd=day();S.ds=n;S.dm=Math.max(S.dm||0,n);earn(DAILY[i]);sfx.win();goHome()}}

/* dükkân. PACK kimlikleri Play Console'daki ürün kimlikleriyle aynı olmalı */
const PACK={altin_500:500,altin_1500:1500,altin_4000:4000},ITEM=40,CONT=100;
const TRAIL=[null,{p:300,a:'#7a3d00',b:'#ffa200',c:['#ffb52e','#ff9500']},{p:600,a:'#ffffff',b:null,c:['#ff4a5c','#ffe94a','#62c312','#4ab8ff','#b57aff']},{p:900,a:'#1a7fd0',b:'#e2f8ff',c:['#e2f8ff','#7fd4ff']},{p:1500,a:'#c21500',b:'#ffb300',c:['#ff5a00','#ffd000','#ff2a00']}];
const trailCol=t=>{const q=TRAIL[S.tr||0];return q?[q.a,q.b||`hsl(${t*.25%360} 95% 55%)`]:['#c9730f','#ffd34f']};
let price={},shopFrom=null;
const shopRow=(ic,t,d,id,r,c)=>`<div class="goal">${ic}<div><b>${t}</b>${d?`<br><small>${d}</small>`:''}</div><button class="mini ${c||'g'}" id="${id}">${r}</button></div>`;
function shop(back){if(back)shopFrom=back;state='shop';const pr=k=>price[k]||(N&&N.buy?'…':'Play Store'),sw=i=>`<i class="sw" style="background:${i===2?'conic-gradient(#ff4a5c,#ffe94a,#62c312,#4ab8ff,#b57aff,#ff4a5c)':TRAIL[i].b};border-color:${i===2?'#fff':TRAIL[i].a}"></i>`;
show(`<h2>${T('shop')}</h2><p>${gld(S.gold)}</p>
${S.noads?`<div class="goal">${AD2}<div><b>${T('noads')}</b></div>${T('owned')}</div>`:shopRow(AD2,T('noads'),T('noadsD'),'reklamsiz',pr('reklamsiz'),'')}
${Object.keys(PACK).map(k=>shopRow(COIN,`${PACK[k]} ${T('gold')}`,'',k,pr(k),'')).join('')}
${shopRow('',`+1 ${T('spoon')}`,`${T('spoon')}: ${S.pw[0]}`,'i0',gld(ITEM))}${shopRow('',`+1 ${T('shake')}`,`${T('shake')}: ${S.pw[1]}`,'i1',gld(ITEM))}
${[1,2,3,4].map(i=>shopRow(sw(i),T('trails')[i-1],'','t'+i,S.tr===i?T('using'):S.own.includes(i)?T('use'):gld(TRAIL[i].p),S.tr===i?'b':'g')).join('')}
${btn('b','b',T('back'))}`);
const re=()=>{const y=$('ov').scrollTop;shop();$('ov').scrollTop=y};
['reklamsiz',...Object.keys(PACK)].forEach(k=>{if($(k))$(k).onclick=()=>{audio();sfx.tap();if(!N||!N.buy)toast(T('appOnly'));else if(!price[k]){N.shopSync();toast(T('offline'))}else N.buy(k)}});
[0,1].forEach(i=>$('i'+i).onclick=()=>{audio();if(spend(ITEM)){S.pw[i]++;store();hudPw();re()}});
[1,2,3,4].forEach(i=>$('t'+i).onclick=()=>{audio();if(S.own.includes(i)){S.tr=S.tr===i?0:i;sfx.tap()}else if(spend(TRAIL[i].p)){S.own.push(i);S.tr=i}else return;store();re()});
$('b').onclick=shopBack}
const shopBack=()=>(shopFrom||goHome)();
const AD2='<svg viewBox="0 0 24 24" class="coin"><path d="M3 4h18a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" fill="#3c5f9b"/><path d="m10 8 6 4-6 4z" fill="#fff"/><path d="M3 21 21 3" stroke="#e4566c" stroke-width="3"/></svg>';
/* Play faturalandırma köprüsü. Aynı satın alma iki kez bildirilse de altın bir kez verilir. */
window.iapPrices=o=>{price=o;if(state==='shop'){const y=$('ov').scrollTop;shop();$('ov').scrollTop=y}};
window.iapBuy=(id,token,q)=>{const pack=PACK[id];if(!pack&&id!=='reklamsiz')return;if(!S.tok.includes(token)){S.tok=[...S.tok.slice(-39),token];if(pack)S.gold+=pack*Math.max(1,q||1);else S.noads=1;store();sfx.win();toast(T('thanks'));if(state==='shop')shop();else if(state==='home')goHome()}N.buyDone(token,!!pack)};
window.iapOwned=v=>{S.noads=v?1:0;store()};
if(N&&N.shopSync)N.shopSync();
