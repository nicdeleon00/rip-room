{
const $=i=>document.getElementById(i);
const enc=new TextEncoder();
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const sleep=ms=>new Promise(r=>setTimeout(r,RM?0:ms));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>(Math.round(n*100)/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const r2=n=>Math.round(n*100)/100;
const KEY='riproom-v2';
const SELL=0.85, RTP=0.92;

const DATA=window.RIP;
const IMG=DATA.imageBase;
const TIERNAME=['Junk','Common','Rare','Hit','Big hit','Grail'];
const TIERCOL=['#8a7f86','#7fb2d9','#6fd6a0','#ffd23f','#ff9f3f','#ff5ad1'];
const tierOf=v=>v<0.5?0:v<2?1:v<10?2:v<50?3:v<300?4:5;
const EM={
star:'<path d="M20 2l5.3 11.2 12.2 1.4-9 8.4 2.5 12-11-6.2-11 6.2 2.5-12-9-8.4 12.2-1.4z"/>',
bolt:'<path d="M24 1L7 23H18L14 39L33 15H22Z"/>',
moon:'<path d="M25 3A17 17 0 1 0 37 27A13 13 0 1 1 25 3Z"/>',
eye:'<path d="M2 20C9 9 31 9 38 20C31 31 9 31 2 20Z"/><circle cx="20" cy="20" r="6" fill="#0005"/>',
scale:'<path d="M20 1L37 20L20 39L3 20Z"/><path d="M20 9L29 20L20 31L11 20Z" fill="#0003"/>',
flame:'<path d="M20 2C25 11 33 16 31 26C30 33 25 38 20 38C13 38 8 32 9 25C10 19 15 18 14 10C19 14 21 8 20 2Z"/>'};
const PEM={'151':'star',ssp:'bolt',dri:'moon',pre:'eye',evs:'scale',bs:'flame',bss:'flame'};

// ---------- data ----------
const PACKS=DATA.packs;
const CARDS={};
for(const p of PACKS){
  p.W=0;p.ev=0;
  p.tiers.forEach(t=>{
    t.cards=t.c.map(([id,n,num,v])=>{const c={id:String(id),n,num,v,r:t.r,s:p.set,p:p.id,t:tierOf(v)};CARDS[c.id]=c;return c});
    t.avg=t.cards.reduce((a,c)=>a+c.v,0)/t.cards.length;p.W+=t.w;
  });
  p.tiers.forEach(t=>p.ev+=t.w/p.W*t.avg);
  p.price=Math.max(0.1,r2(p.ev/RTP));
  p.top=p.tiers.flatMap(t=>t.cards).sort((a,b)=>b.v-a.v);
}
const packById=id=>PACKS.find(p=>p.id===id)||PACKS[0];

function cardHTML(c,big){
  const src=IMG+c.id+(big?'_400w.jpg':'_200w.jpg');
  return `<div class="card t${c.t}" style="--tc:${TIERCOL[c.t]}"><div class="pic"><img src="${src}" alt="${esc(c.n)}" loading="lazy" decoding="async" referrerpolicy="no-referrer"><div class="alt">${esc(c.n)}<br>${esc(c.num)}</div></div><div class="info"><div><b title="${esc(c.n)}">${esc(c.n)}</b><span>${esc(c.r)} · #${esc(c.num)}</span></div><span class="val">${fmt(c.v)}</span></div></div>`;
}
document.addEventListener('error',e=>{if(e.target.tagName==='IMG'&&e.target.parentNode.classList.contains('pic'))e.target.parentNode.classList.add('noimg')},true);
const backHTML='<div class="back"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" fill="#ff5a4e"/><path d="M3 20h34" stroke="#f2e6dc" stroke-width="4"/><circle cx="20" cy="20" r="6" fill="#f2e6dc" stroke="#3b1a24" stroke-width="3"/></svg></div>';
function packSVG(p,big){
  const [a,b]=p.col,id='g'+p.id+(big?'b':'');
  const zz=(y,d)=>{const o=[];for(let x=0;x<=200;x+=10)o.push(x+' '+(y+(x/10%2?d:0)));return o};
  const top=zz(36,6),bot=zz(280,-6).reverse(),stp=zz(0,6);
  const body='M'+top.join(' L')+' L'+bot.join(' L')+' Z';
  const strip='M'+stp.join(' L')+' L'+top.slice().reverse().join(' L')+' Z';
  return `<svg ${big?'id="bigpack"':''} viewBox="0 0 200 300" role="img" aria-label="${esc(p.name)} pack"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><linearGradient id="${id}s" x1="0" x2="1"><stop offset="0" stop-color="#fff0"/><stop offset=".5" stop-color="#fff9"/><stop offset="1" stop-color="#fff0"/></linearGradient></defs>
  <path d="${body}" fill="url(#${id})"/><path d="${body}" fill="url(#${id}s)" opacity=".35"/>
  <g transform="translate(100 140)"><path d="M0-78L16-26 70-34 25 0 56 48 0 22-56 48-25 0-70-34-16-26Z" fill="#fff" opacity=".25"/><circle r="42" fill="#0002"/><g transform="translate(-26 -26) scale(1.3)" fill="#fff">${EM[PEM[p.id]]||EM.star}</g></g>
  <rect x="14" y="214" width="172" height="48" rx="8" fill="#0007"/>
  <text x="100" y="236" text-anchor="middle" font-family="Archivo,sans-serif" font-weight="900" font-size="${p.name.length>14?14:18}" fill="#fff">${esc(p.name)}</text>
  <text x="100" y="252" text-anchor="middle" font-family="Archivo,sans-serif" font-weight="600" font-size="10" fill="#fffd">${esc(p.series)}</text>
  <g class="strip"><path d="${strip}" fill="url(#${id})"/><path d="${strip}" fill="#0003"/><path d="M6 20H194" stroke="#fff8" stroke-dasharray="4 4"/><text x="100" y="32" text-anchor="middle" font-family="Archivo,sans-serif" font-weight="800" font-size="9" fill="#fff">TEAR HERE</text></g></svg>`;
}

// ---------- fairness ----------
const hex=b=>[...b].map(x=>x.toString(16).padStart(2,'0')).join('');
const rnd=n=>{const b=new Uint8Array(n);crypto.getRandomValues(b);return hex(b)};
async function sha(s){return hex(new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(s))))}
async function hmac(k,m){const key=await crypto.subtle.importKey('raw',enc.encode(k),{name:'HMAC',hash:'SHA-256'},false,['sign']);return new Uint8Array(await crypto.subtle.sign('HMAC',key,enc.encode(m)))}
const u32=(b,o)=>((b[o]<<24)>>>0)+(b[o+1]<<16)+(b[o+2]<<8)+b[o+3];
async function draw(p,seed,cs,nonce){
  const h=await hmac(seed,cs+':'+nonce);
  let x=u32(h,0)/4294967296*p.W,ti=0;
  for(;ti<p.tiers.length-1;ti++){if(x<p.tiers[ti].w)break;x-=p.tiers[ti].w}
  const t=p.tiers[ti],ci=Math.floor(u32(h,4)/4294967296*t.cards.length);
  return{card:t.cards[ci],h:hex(h)};
}
async function newSeed(){const seed=rnd(32);return{seed,hash:await sha(seed)}}

// ---------- state ----------
const fresh=()=>({v:2,cr:500,binder:{},stats:{rips:0,spent:0,pulled:0,sold:0,best:null},hist:[],cseed:rnd(8),nonce:0,next:null,pack:PACKS[0].id,mute:false});
let S=fresh(),busy=false;
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}

// ---------- sound ----------
let AC=null;
function ac(){if(S.mute)return null;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch(e){AC=null}return AC}
function ripSound(){const a=ac();if(!a)return;const len=Math.floor(a.sampleRate*.35),buf=a.createBuffer(1,len,a.sampleRate),d=buf.getChannelData(0);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*(1-i/len)**2;const s=a.createBufferSource();s.buffer=buf;const f=a.createBiquadFilter();f.type='bandpass';f.frequency.setValueAtTime(900,a.currentTime);f.frequency.exponentialRampToValueAtTime(4000,a.currentTime+.3);const g=a.createGain();g.gain.value=.5;s.connect(f).connect(g).connect(a.destination);s.start()}
function chime(tier){const a=ac();if(!a)return;const notes=tier>=5?[523,659,784,1047,1319,1568]:tier>=4?[523,659,784,1047]:[659,880];notes.forEach((fq,i)=>{const o=a.createOscillator(),g=a.createGain();o.type=tier>=5?'sawtooth':'triangle';o.frequency.value=fq;const t=a.currentTime+i*.09;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+.5);o.connect(g).connect(a.destination);o.start(t);o.stop(t+.55)})}
function tick(){const a=ac();if(!a)return;const o=a.createOscillator(),g=a.createGain();o.frequency.setValueAtTime(300,a.currentTime);o.frequency.exponentialRampToValueAtTime(120,a.currentTime+.08);g.gain.setValueAtTime(.12,a.currentTime);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+.1);o.connect(g).connect(a.destination);o.start();o.stop(a.currentTime+.12)}

// ---------- render ----------
function toast(m){const t=$('toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),2200)}
function flash(tier,label){
  const f=$('flash'),c=TIERCOL[tier];
  f.style.background=`radial-gradient(circle at 50% 45%,${c}cc 0,${c}55 35%,transparent 70%)`;
  f.querySelector('b').textContent=label;
  f.classList.remove('on');void f.offsetWidth;f.classList.add('on');
  const st=$('stage');st.classList.remove('bump');void st.offsetWidth;st.classList.add('bump');
}
function renderPacks(){
  $('packs').innerHTML=PACKS.map(p=>`<button class="pk" data-p="${p.id}" aria-pressed="${p.id===S.pack}">${packSVG(p)}<div><b>${esc(p.name)}</b><span>Top pull ${fmt(p.top[0].v)}</span><em>${fmt(p.price)} credits</em></div></button>`).join('');
}
function renderStage(){
  const p=packById(S.pack);
  $('pname').textContent=p.name;
  $('psub').textContent=`${p.set} · ${p.top.length} cards · one card per rip`;
  $('packwrap').innerHTML=packSVG(p,true);
  [1,5,10].forEach(n=>{$('c'+n).textContent=fmt(p.price*n)+' cr';$('r'+n).disabled=busy});
  $('oname').textContent=p.name;
  const big=p.top.filter(c=>c.v>=50).length;
  const pBig=p.tiers.reduce((a,t)=>a+t.w/p.W*t.cards.filter(c=>c.v>=50).length/t.cards.length,0);
  const pTop=p.tiers.find(t=>t.cards.includes(p.top[0]));
  const oddsTop=pTop.w/p.W/pTop.cards.length;
  $('ev').innerHTML=`<div><b>${fmt(p.price)}</b>Price per rip</div><div><b>${fmt(p.ev)}</b>Average card value</div><div><b>${Math.round(p.ev/p.price*100)}%</b>Return</div><div><b>1 in ${Math.round(1/pBig).toLocaleString()}</b>Odds of a 50+ card (${big} in pack)</div><div><b>1 in ${Math.round(1/oddsTop).toLocaleString()}</b>Odds of ${esc(p.top[0].n)}</div>`;
  $('odds').innerHTML=p.tiers.map(t=>{
    const pc=t.w/p.W*100,lw=Math.max(2,(Math.log10(pc)+1)/3*100);
    const lo=Math.min(...t.cards.map(c=>c.v)),hi=Math.max(...t.cards.map(c=>c.v)),col=TIERCOL[tierOf(hi)];
    return `<div class="row"><span><b>${esc(t.r)}</b><small>${t.cards.length} cards · ${fmt(lo)} to ${fmt(hi)}</small></span><span class="bar"><i style="width:${lw}%;background:${col}"></i></span><span>${pc>=1?pc.toFixed(1)+'%':'1 in '+Math.round(100/pc).toLocaleString()}</span></div>`}).join('');
  $('tophits').innerHTML=p.top.slice(0,6).map(c=>cardHTML(c)).join('');
}
function renderFair(){
  $('cseed').value=S.cseed;
  $('nonce').textContent=S.nonce;
  $('nexthash').textContent=S.next?S.next.hash.slice(0,16)+'…':'…';
  $('nexthash2').textContent=S.next?S.next.hash:'…';
  const h=S.hist[0];
  $('last').innerHTML=h?`Server seed: ${esc(h.seed)}<br>Hash: ${esc(h.hash)}<br>Client seed: ${esc(h.cs)}<br>Nonces: ${h.n0} to ${h.n0+h.ids.length-1}`:'No rips yet.';
}
function renderBal(){$('bal').textContent=fmt(S.cr)}
function renderStats(){
  const s=S.stats,net=s.pulled-s.spent,best=s.best&&CARDS[s.best];
  const bv=Object.entries(S.binder).reduce((a,[id,n])=>a+(CARDS[id]?CARDS[id].v*n:0),0);
  $('stats').innerHTML=`<div><b>${s.rips.toLocaleString()}</b>Cards ripped</div><div><b>${fmt(s.spent)}</b>Credits spent</div><div><b>${fmt(s.pulled)}</b>Value pulled</div><div><b class="${net>=0?'pos':'neg'}">${net>=0?'+':''}${fmt(net)}</b>Net</div><div><b>${fmt(bv)}</b>Binder value</div><div><b style="font-size:17px" title="${best?esc(best.n):''}">${best?esc(best.n)+' · '+fmt(best.v):'None yet'}</b>Best pull</div>`;
}
function renderBinder(){
  const f=$('bfilter').value||'all';
  const items=Object.entries(S.binder).filter(([id,n])=>n>0&&CARDS[id]&&(f==='all'||CARDS[id].p===f)).map(([id,n])=>({c:CARDS[id],n})).sort((a,b)=>b.c.v-a.c.v);
  const tot=items.reduce((a,x)=>a+x.n,0),val=items.reduce((a,x)=>a+x.n*x.c.v,0);
  $('bsum').textContent=`${tot.toLocaleString()} cards · ${items.length} different · worth ${fmt(val)}`;
  $('binder').innerHTML=items.length?items.slice(0,240).map(({c,n})=>`<div class="slot" style="position:relative">${n>1?`<span class="cnt">×${n}</span>`:''}${cardHTML(c)}<button data-sell="${c.id}">Sell 1 for ${fmt(c.v*SELL)}</button></div>`).join('')+(items.length>240?`<div class="empty">Showing the 240 most valuable of ${items.length}.</div>`:''):'<div class="empty">Your binder is empty. Rip a pack to start collecting.</div>';
}
function renderHist(){
  $('hist').innerHTML=S.hist.length?S.hist.map((h,i)=>{const p=packById(h.p);const top=h.ids.map(id=>CARDS[id]).filter(Boolean).sort((a,b)=>b.v-a.v)[0];return`<div class="h"><span><b>${esc(p.name)}</b> ×${h.ids.length} · best ${top?esc(top.n)+' ('+fmt(top.v)+')':''}</span><button data-v="${i}">Verify</button><span class="mono mut">seed ${esc(h.seed.slice(0,18))}… · nonce ${h.n0}</span></div>`}).join(''):'<div class="empty">No rips yet.</div>';
}
function renderAll(){renderBal();renderPacks();renderStage();renderFair();renderStats();renderBinder();renderHist();$('mute').textContent=S.mute?'Sound off':'Sound on';$('mute').setAttribute('aria-pressed',S.mute)}

// ---------- rip ----------
async function rip(n){
  if(busy)return;
  const p=packById(S.pack),cost=r2(p.price*n);
  if(S.cr<cost){toast('Not enough credits. Grab some free ones up top.');$('topup').focus();return}
  busy=true;renderStage();
  try{
    if(!S.next)S.next=await newSeed();
    const {seed,hash}=S.next,cs=S.cseed,n0=S.nonce,res=[];
    for(let i=0;i<n;i++)res.push(await draw(p,seed,cs,n0+i));
    S.cr=r2(S.cr-cost);S.nonce+=n;S.next=await newSeed();
    const cards=res.map(r=>r.card);
    cards.forEach(c=>S.binder[c.id]=(S.binder[c.id]||0)+1);
    const st=S.stats;st.rips+=n;st.spent=r2(st.spent+cost);
    cards.forEach(c=>{st.pulled=r2(st.pulled+c.v);if(!st.best||c.v>(CARDS[st.best]?.v||0))st.best=c.id});
    S.hist.unshift({p:p.id,seed,hash,cs,n0,ids:cards.map(c=>c.id),t:Date.now()});S.hist=S.hist.slice(0,40);
    save();renderBal();renderFair();renderStats();renderBinder();renderHist();
    // preload images while the pack tears
    cards.forEach(c=>{const im=new Image();im.referrerPolicy='no-referrer';im.src=IMG+c.id+(n===1?'_400w.jpg':'_200w.jpg')});
    ripSound();
    $('stage').classList.add('tearing');
    await sleep(650);
    $('stage').classList.remove('tearing');
    $('packview').hidden=true;
    const rv=$('reveal');rv.hidden=false;
    rv.innerHTML=`<div class="${n===1?'single':'grid'}">${cards.map((c,i)=>`<div class="slot"><div class="flip rise" id="f${i}"><div class="in"><div class="face">${backHTML}</div><div class="face front">${cardHTML(c,n===1)}</div></div></div><button data-rs="${i}" hidden>Sell for ${fmt(c.v*SELL)}</button></div>`).join('')}</div><div class="acts" id="racts" hidden></div>`;
    await sleep(n===1?500:350);
    for(let i=0;i<cards.length;i++){
      const c=cards[i];
      if(c.t>=3&&n>1)await sleep(350);
      $('f'+i).classList.add('up');tick();
      if(c.t>=3){await sleep(250);chime(c.t);flash(c.t,c.t>=5?'GRAIL!':c.t>=4?'BIG HIT!':'HIT!');await sleep(c.t>=5?1400:c.t>=4?900:500)}
      else await sleep(n===1?450:170);
    }
    rv.querySelectorAll('[data-rs]').forEach(b=>b.hidden=false);
    const junk=cards.filter(c=>c.v<1).length,tot=cards.reduce((a,c)=>a+c.v,0);
    $('racts').innerHTML=`<span class="mut">Pulled ${fmt(tot)} for ${fmt(cost)}</span>${n>1&&junk?`<button id="selljunk">Sell ${junk} card${junk>1?'s':''} under 1</button>`:''}<button class="go" id="again">Rip ${n} again</button><button id="back">Back to pack</button>`;
    $('racts').hidden=false;
    rv._cards=cards;rv._sold=new Set();rv._n=n;
    $('again').focus();
  }finally{busy=false;[1,5,10].forEach(k=>$('r'+k).disabled=false)}
}
function sellId(id,qty){
  const c=CARDS[id];if(!c||!(S.binder[id]>0))return 0;
  const q=Math.min(qty||1,S.binder[id]);S.binder[id]-=q;if(!S.binder[id])delete S.binder[id];
  const g=r2(c.v*SELL*q);S.cr=r2(S.cr+g);S.stats.sold=r2(S.stats.sold+g);return g;
}
function backToPack(){$('reveal').hidden=true;$('reveal').innerHTML='';$('packview').hidden=false;renderStage()}
function afterSell(){save();renderBal();renderStats();renderBinder()}
function markSold(rv,i){rv._sold.add(i);const b=rv.querySelector(`[data-rs="${i}"]`);if(b){b.textContent='Sold';b.disabled=true}$('f'+i).classList.add('sold')}

// ---------- events ----------
$('packs').addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(!b||busy)return;S.pack=b.dataset.p;save();renderPacks();backToPack()});
[1,5,10].forEach(n=>$('r'+n).addEventListener('click',()=>rip(n)));
$('packwrap').addEventListener('click',()=>rip(1));
$('topup').addEventListener('click',()=>{S.cr=r2(S.cr+500);save();renderBal();toast('Added 500 free credits')});
$('mute').addEventListener('click',()=>{S.mute=!S.mute;save();$('mute').textContent=S.mute?'Sound off':'Sound on';$('mute').setAttribute('aria-pressed',S.mute)});
$('cseed').addEventListener('change',e=>{const v=e.target.value.trim().slice(0,64);if(!v){e.target.value=S.cseed;return}S.cseed=v;save();toast('Client seed set')});
$('newcs').addEventListener('click',()=>{S.cseed=rnd(8);save();renderFair()});
$('reset').addEventListener('click',e=>{if(e.target.dataset.sure){const m=S.mute;S=fresh();S.mute=m;newSeed().then(s=>{S.next=s;save();backToPack();renderAll();toast('Game reset')});return}e.target.dataset.sure=1;e.target.textContent='Press again to wipe binder and stats';setTimeout(()=>{delete e.target.dataset.sure;e.target.textContent='Reset game'},4000)});
$('reveal').addEventListener('click',e=>{
  const rv=$('reveal');
  if(e.target.id==='again'){const n=rv._n;backToPack();rip(n);return}
  if(e.target.id==='back'){backToPack();return}
  if(e.target.id==='selljunk'){let g=0;rv._cards.forEach((c,i)=>{if(c.v<1&&!rv._sold.has(i)){g+=sellId(c.id);markSold(rv,i)}});e.target.remove();afterSell();toast('Sold for '+fmt(g));return}
  const b=e.target.closest('[data-rs]');if(b){const i=+b.dataset.rs;if(rv._sold.has(i))return;const g=sellId(rv._cards[i].id);markSold(rv,i);afterSell();toast('Sold for '+fmt(g))}
});
$('binder').addEventListener('click',e=>{const b=e.target.closest('[data-sell]');if(!b)return;const g=sellId(b.dataset.sell);afterSell();toast('Sold for '+fmt(g))});
$('sellbulk').addEventListener('click',()=>{let g=0,n=0;for(const [id,q] of Object.entries(S.binder)){const c=CARDS[id];if(c&&c.v<1){n+=q;g+=sellId(id,q)}}afterSell();toast(n?`Sold ${n} cards for ${fmt(g)}`:'Nothing under 1 credit')});
$('bfilter').addEventListener('change',renderBinder);
$('hist').addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(!b)return;const h=S.hist[+b.dataset.v];$('vpack').value=h.p;$('vseed').value=h.seed;$('vcs').value=h.cs;$('vnonce').value=h.n0;$('vdet').open=true;$('vdet').scrollIntoView({behavior:RM?'auto':'smooth',block:'center'});verify()});
async function verify(){
  const p=packById($('vpack').value),seed=$('vseed').value.trim(),cs=$('vcs').value.trim(),n=parseInt($('vnonce').value,10);
  if(!seed||!cs||!(n>=0)){$('vout').textContent='Fill in all three fields.';return}
  const hh=await sha(seed),r=await draw(p,seed,cs,n);
  const rec=S.hist.find(h=>h.seed===seed);
  let out=`Hash of seed: ${hh}<br>`;
  if(rec)out+=rec.hash===hh?'<span class="ok">Matches the hash shown before the rip</span><br>':'<span class="bad">Does not match the committed hash</span><br>';
  out+=`HMAC: ${r.h.slice(0,32)}…<br>Result: <b>${esc(r.card.n)}</b> · ${esc(r.card.r)} #${esc(r.card.num)} · ${fmt(r.card.v)}`;
  if(rec&&n>=rec.n0&&n<rec.n0+rec.ids.length)out+=rec.ids[n-rec.n0]===r.card.id?'<br><span class="ok">Same card you were given</span>':'<br><span class="bad">Different from the card you were given</span>';
  $('vout').innerHTML=out;
}
$('verify').addEventListener('click',verify);
addEventListener('keydown',e=>{
  if(e.target.closest('input,select,textarea,button')&&e.code==='Space')return;
  if(e.target.closest('input,select,textarea'))return;
  const n=e.code==='Space'||e.key==='1'?1:e.key==='5'?5:e.key==='0'?10:0;
  if(!n||busy)return;e.preventDefault();if(!$('reveal').hidden)backToPack();rip(n);
});

// ---------- boot ----------
$('asof').textContent=new Date(DATA.asOf+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
$('vpack').innerHTML=PACKS.map(p=>`<option value="${p.id}">${esc(p.name)}</option>`).join('');
$('bfilter').innerHTML='<option value="all">All packs</option>'+PACKS.map(p=>`<option value="${p.id}">${esc(p.name)}</option>`).join('');
(async()=>{
  let loaded=null;try{loaded=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}
  if(loaded&&loaded.v===2)S=Object.assign(fresh(),loaded);
  if(!PACKS.some(p=>p.id===S.pack))S.pack=PACKS[0].id;
  renderAll();
  if(!S.next){S.next=await newSeed();save();renderFair()}
})();
}
