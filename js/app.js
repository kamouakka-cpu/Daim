{
const {P1,P2,CUE,BAR,INC,LIFTS,NAMES,LEVELS,QUOTES,RULES,FOODS}=window.DD;
const I=window.I18N;
let lang='ar';try{lang=localStorage.getItem('daim-lang')||'ar'}catch(e){}
const t=(k,...a)=>{let s=(I[lang]&&I[lang][k]!=null)?I[lang][k]:I.ar[k];if(typeof s==='string')a.forEach((v,i)=>{s=s.split('{'+i+'}').join(v)});return s};
const L=o=>o&&typeof o==='object'?(o[lang]||o.ar):o;
const LS='kamal-training';
const $=id=>document.getElementById(id);
const pad=n=>String(n).padStart(2,'0');
const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parse=s=>{const[a,b,c]=String(s).split('-').map(Number);return new Date(a,(b||1)-1,c||1)};
const addD=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const today=()=>{const d=new Date();return new Date(d.getFullYear(),d.getMonth(),d.getDate())};
const sunOf=d=>addD(new Date(d.getFullYear(),d.getMonth(),d.getDate()),-d.getDay());
const diff=(a,b)=>Math.round((a-b)/864e5);
const DAY=i=>t('days')[i],DS=i=>t('ds')[i];
const fmt=d=>lang==='en'?t('mon')[d.getMonth()]+' '+d.getDate():d.getDate()+' '+t('mon')[d.getMonth()];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=v=>{const x=parseFloat(String(v??'').replace(',','.'));return isFinite(x)?x:null};
const r1=x=>Math.round(x*10)/10;
const CHK='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const FLAME='<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2c1 4 5 6 5 11a5 5 0 01-10 0c0-2.5 1.2-4 2.5-5.2.2 1.7 1 2.7 2 3.2C11 8.5 11 5.5 12 2z"/></svg>';
const ARR=(d)=>`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="${d}"/></svg>`;

/* ---------- sound effects (synthesised, no files) ---------- */
let sfxOn=true;try{sfxOn=localStorage.getItem('daim-sfx')!=='0'}catch(e){}
let ac=null;
function actx(){try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();return ac}catch(e){return null}}
function tone(f,st,dur,type,vol,f2){const a=actx();if(!a)return;const t0=a.currentTime+st,o=a.createOscillator(),g=a.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t0);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t0+dur);g.gain.setValueAtTime(0.0001,t0);g.gain.exponentialRampToValueAtTime(vol||.1,t0+.012);g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);o.connect(g);g.connect(a.destination);o.start(t0);o.stop(t0+dur+.03)}
const SFX={
 set:()=>{tone(660,0,.09,'triangle',.16);tone(990,.06,.14,'triangle',.13)},
 undo:()=>tone(440,0,.12,'sine',.08,300),
 tap:()=>tone(560,0,.05,'sine',.07),
 habit:()=>{tone(784,0,.1,'sine',.13);tone(1046,.08,.16,'sine',.11)},
 water:()=>tone(380,0,.2,'sine',.13,950),
 start:()=>{tone(330,0,.14,'sawtooth',.05,660);tone(660,.13,.22,'triangle',.12)},
 session:()=>[523,659,784,1046].forEach((f,i)=>tone(f,i*.11,.26,'triangle',.14)),
 pr:()=>{[784,988,1175,1568].forEach((f,i)=>tone(f,i*.08,.2,'square',.05));tone(1568,.34,.5,'triangle',.11)},
 level:()=>[392,523,659,784,1046,1318].forEach((f,i)=>tone(f,i*.09,.34,'triangle',.12)),
 badge:()=>{tone(1046,0,.12,'triangle',.11);tone(1318,.1,.12,'triangle',.11);tone(1568,.2,.3,'triangle',.12)},
 tick:()=>tone(1200,0,.05,'square',.05),
 go:()=>{tone(880,0,.15,'square',.08);tone(880,.2,.15,'square',.08);tone(1320,.4,.4,'square',.09)},
 photo:()=>{tone(1800,0,.03,'square',.05);tone(900,.05,.07,'square',.04)}};
const sfx=k=>{if(sfxOn&&SFX[k])try{SFX[k]()}catch(e){}};
const buzz=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};

/* ---------- state ---------- */
const blank=()=>({v:2,t:0,start:iso(sunOf(today())),shift:{sun:iso(sunOf(today())),v:'am'},logs:{},sess:{},cr:{},hab:{},body:[],why:'',bw:null,since:iso(today())});
let S=blank();
try{const j=JSON.parse(localStorage.getItem(LS)||'null');if(j&&j.start)S=Object.assign(blank(),j)}catch(e){}
const since=()=>parse(S.since||iso(today()));
let photos=[];try{photos=JSON.parse(localStorage.getItem('daim-photos')||'[]')||[]}catch(e){photos=[]}

/* ---------- program ---------- */
const weekNum=d=>Math.floor(diff(sunOf(d),parse(S.start))/7)+1;
const curW=()=>Math.max(1,weekNum(today()));
const dateOf=(w,d)=>addD(parse(S.start),(w-1)*7+d);
const phase=w=>w<=3?P1:P2;
const isDeload=w=>w>=4&&(w-4)%5===4;
const shiftOf=d=>{const k=Math.round(diff(sunOf(d),parse(S.shift.sun))/7);return Math.abs(k)%2===1?(S.shift.v==='am'?'pm':'am'):S.shift.v};
const timeFor=d=>d.getDay()===0?t('tFree'):(shiftOf(d)==='am'?t('tAm'):t('tPm'));
const shiftLbl=d=>d.getDay()===0?t('sOff'):(shiftOf(d)==='am'?t('sAm'):t('sPm'));
const key=(w,d,id)=>w+'-'+d+'-'+id;
const skey=(w,d)=>w+'-'+d;
const getLog=(w,d,id)=>S.logs[key(w,d,id)]||{sets:[]};
const repTop=ex=>num(String(ex.r.en).split('-').pop());
function session(w,d){const b=phase(w)[d];if(!b)return null;const ss=S.sess[skey(w,d)]||{};const dl=isDeload(w),mini=!!ss.mini;
 let ex=b.ex.map(e=>Object.assign({},e,{s:dl&&e.t!=='time'?Math.max(2,e.s-1):e.s}));
 if(mini)ex=ex.filter(e=>e.t!=='time').slice(0,3).map(e=>Object.assign(e,{s:2}));
 return{title:b.title,ex,deload:dl,mini}}
function stats(w,d){const s=session(w,d);if(!s)return null;let tot=0,ok=0,vol=0;for(const ex of s.ex){tot+=ex.s;const Lg=getLog(w,d,ex.id);for(let i=0;i<ex.s;i++){const st=Lg.sets[i];if(st&&st.ok){ok++;const kg=num(st.kg),r=num(st.reps);if(kg&&r)vol+=kg*r}}}return{tot,ok,vol,done:tot>0&&ok>=Math.ceil(tot*.6)}}
const plannedDays=w=>Object.keys(phase(w)).map(Number);
function weekDone(w){let n=0;for(const d of plannedDays(w))if(stats(w,d).done)n++;return n}
const weekMet=w=>weekDone(w)>=3;
function wStreak(){const W=curW();let n=0;for(let w=W-1;w>=1;w--){if(weekMet(w))n++;else break}if(weekMet(W))n++;return n}
function missed(){const tt=today(),out=[];for(let w=1;w<=curW();w++)for(const d of plannedDays(w)){const dt=dateOf(w,d);if(dt<tt&&dt>=since())out.push(stats(w,d).done)}const n=out.length;if(n>1&&!out[n-1]&&!out[n-2])return 2;if(n&&!out[n-1])return 1;return 0}

/* ---------- records & xp ---------- */
const e1=(kg,r)=>kg*(1+r/30);
const isBW=id=>['pullup','dips','pushup','box','hlr'].includes(id);
function bestOf(Lg,bw){let b=null;for(const st of(Lg&&Lg.sets)||[]){if(!st)continue;const kg=num(st.kg),r=num(st.reps);if(bw){if(r==null)continue;const v=r+(kg||0)/2;if(!b||v>b.v)b={v,kg,r}}else{if(kg==null||r==null)continue;const v=e1(kg,r);if(!b||v>b.v)b={v,kg,r}}}return b}
function orderedKeys(){return Object.keys(S.logs).map(k=>{const[w,d,...id]=k.split('-');return{k,w:+w,d:+d,id:id.join('-'),o:+w*7+ +d}}).sort((a,b)=>a.o-b.o)}
function prList(){const best={},out=[];for(const x of orderedKeys()){const b=bestOf(S.logs[x.k],isBW(x.id));if(!b)continue;if(best[x.id]!=null&&b.v>best[x.id]+1e-9)out.push(Object.assign({id:x.id,w:x.w,d:x.d},b));if(best[x.id]==null||b.v>best[x.id])best[x.id]=b.v}return out}
function latestBW(){const b=S.body.filter(x=>num(x.kg)).sort((a,b)=>a.d<b.d?-1:1);return b.length?num(b[b.length-1].kg):num(S.bw)}
const protTarget=()=>Math.round(1.8*(latestBW()||70));
function habDone(h){if(!h)return 0;let n=0;if((h.w||0)>=3000)n++;if((h.p||0)>=protTarget())n++;if(h.s)n++;if(h.k)n++;return n}
function totals(){let sets=0,ses=0,vol=0,weeks=0;const W=curW();for(let w=1;w<=W+1;w++){for(const d of plannedDays(w)){const st=stats(w,d);sets+=st.ok;vol+=st.vol;if(st.done)ses++}if(w<=W&&weekMet(w))weeks++}
 const cr=Object.keys(S.cr).filter(k=>S.cr[k]).length;let hb=0;for(const k in S.hab)hb+=habDone(S.hab[k]);const prs=prList().length;
 const xp=sets*5+ses*50+cr*10+hb*8+S.body.length*20+photos.length*30+prs*25+weeks*100;return{sets,ses,vol,cr,hb,prs,weeks,xp}}
function level(xp){let n=1;while(xp>=125*n*(n+1))n++;const lo=125*(n-1)*n,hi=125*n*(n+1),Ls=LEVELS[lang]||LEVELS.ar;return{n,name:Ls[Math.min(n-1,Ls.length-1)]+(n>Ls.length?' '+(n-Ls.length+1):''),pct:Math.round((xp-lo)/(hi-lo)*100),left:hi-xp}}
function crStreak(){const tt=today();let n=0,c=S.cr[iso(tt)]?tt:addD(tt,-1);while(S.cr[iso(c)]){n++;c=addD(c,-1)}return n}
function waterStreak(){const tt=today();let n=0,c=(S.hab[iso(tt)]||{}).w>=3000?tt:addD(tt,-1);while((S.hab[iso(c)]||{}).w>=3000){n++;c=addD(c,-1)}return n}
function badges(T){const ws=wStreak(),ok=[T.ses>=1,T.weeks>=1,ws>=4,ws>=8,T.ses>=10,T.ses>=25,T.ses>=50,T.prs>=1,T.prs>=10,T.vol>=10000,T.vol>=50000,crStreak()>=7,T.cr>=30,waterStreak()>=7,S.body.length>=4,photos.length>=1];return t('b').map((b,i)=>[b[0],b[1],ok[i]])}

/* ---------- save: local, then private cloud ---------- */
let db=null,uid=null,docRef=null,saving=false,again=false,tmr=0,status='local';
function save(){S.t=Date.now();try{localStorage.setItem(LS,JSON.stringify(S))}catch(e){}clearTimeout(tmr);tmr=setTimeout(flush,900)}
async function flush(){if(!docRef)return;if(saving){again=true;return}saving=true;again=false;try{await docRef.set(JSON.parse(JSON.stringify(S)));status='cloud'}catch(e){status='local'}saving=false;paintStatus();if(again)flush()}
function paintStatus(){const el=$('st');if(el)el.textContent=status==='cloud'?t('cloud'):t('local')}

/* ---------- ui ---------- */
const ui={tab:'today',w:curW(),d:today().getDay(),open:{},lastLvl:null,lastB:null};
const top=$('top'),app=$('app');
function applyLang(){document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';document.title=lang==='ar'?'دايم — Daim':'Daim — دايم';
 const nv=t('nav');document.querySelectorAll('.nav button').forEach((b,i)=>{b.lastChild.textContent=nv[i]});
 $('fab').setAttribute('aria-label',t('timer'));$('tkeep').textContent=t('keepLog');$('tplus').textContent=t('plus15');$('tstop').textContent=t('stop');$('sumok').textContent=t('great');$('tlab').textContent=t('rest')}
function renderTop(){const T=totals(),Lv=level(T.xp),ws=wStreak(),W=curW(),wd=weekDone(W);
 const got=badges(T).filter(b=>b[2]);
 if(ui.lastLvl&&Lv.n>ui.lastLvl){toast(t('levelUp',Lv.n,Lv.name));sfx('level');buzz([80,60,80,60,160])}
 else if(ui.lastB!=null&&got.length>ui.lastB){toast(t('badgeNew',got[got.length-1][0]));sfx('badge')}
 ui.lastLvl=Lv.n;ui.lastB=got.length;
 top.innerHTML=`<div class="wrap hdr"><div class="ring" style="--p:${Lv.pct}"><b>${Lv.n}</b></div><div class="hm"><div class="brand">${t('brand')}</div><div class="lv">${esc(Lv.name)} · ${T.xp} XP</div></div><button class="lng" data-act="lang" aria-label="${t('lang')}">${lang==='ar'?'EN':'ع'}</button><div class="stk">${FLAME}<b>${ws}</b><span>${t('weeks')}</span></div></div>
 <div class="wrap"><div class="wkline"><span>${t('week')} ${weekNum(today())<1?0:W}${isDeload(W)?' · '+t('light'):''}</span><span>${t('thisWeek',wd)}</span></div><div class="pbar"><i style="width:${Math.min(100,wd/3*100)}%"></i></div></div>`}

function banner(){const m=missed(),tt=today(),W=curW(),d=tt.getDay(),st=phase(W)[d]?stats(W,d):null,Q=QUOTES[lang]||QUOTES.ar;
 const why=S.why?`<p class="why">«${esc(S.why)}»</p>`:'';
 if(m===2)return`<div class="ban red">${t('miss2')}${why}</div>`;
 if(m===1)return`<div class="ban amb">${t('miss1')}${why}</div>`;
 if(st&&!st.done&&S.why)return`<div class="ban"><b>${t('whyHead')}</b>${why}</div>`;
 return`<div class="ban q">${Q[((diff(tt,new Date(2026,0,1))%Q.length)+Q.length)%Q.length]}</div>`}

function vToday(){const w=ui.w,d=ui.d,date=dateOf(w,d),s=session(w,d),tIso=iso(today()),rtl=lang==='ar';
 let h=banner()+`<div class="wk"><button class="ib" data-act="wk" data-dir="-1" ${w<=1?'disabled':''} aria-label="${t('prevW')}">${ARR(rtl?'M9 6l6 6-6 6':'M15 6l-6 6 6 6')}</button><b>${t('week')} ${w} · ${w<=3?t('phComeback'):isDeload(w)?t('phLight'):t('phBuild')}</b><button class="ib" data-act="wk" data-dir="1" ${w>=curW()+1?'disabled':''} aria-label="${t('nextW')}">${ARR(rtl?'M15 6l-6 6 6 6':'M9 6l6 6-6 6')}</button></div><div class="strip">`;
 for(let dd=0;dd<7;dd++){const dt=dateOf(w,dd),has=phase(w)[dd],st=has&&stats(w,dd),past=dt<today()&&dt>=since();h+=`<button class="dy${has?' tr':''}${st&&st.done?' dn':''}${has&&past&&!st.done?' ms':''}${dd===d?' sel':''}${iso(dt)===tIso?' td':''}" data-act="day" data-d="${dd}"><small>${DS(dd)}</small><b>${dt.getDate()}</b><i></i></button>`}
 const hb=S.hab[iso(date)]||{};
 h+=`</div><div class="row"><p>${t('creatine')}<span>${DAY(d)} ${fmt(date)} · ${t('habits',habDone(hb))}</span></p><button class="btn sm" data-act="tab" data-t="day">${t('myDay')}</button><button class="tog${S.cr[iso(date)]?' on':''}" data-act="cr" aria-label="${t('tookCr')}">${CHK}</button></div>`;
 if(s){const st=stats(w,d),ss=S.sess[skey(w,d)]||{};
  h+=`<div class="sesh"><div><h2>${L(s.title)}</h2><p>${DAY(d)} · ${timeFor(date)}${s.deload?' · <b class="tag">'+t('tagLight')+'</b>':''}${s.mini?' · <b class="tag">'+t('tagMini')+'</b>':''}</p></div><span class="cnt" id="cnt">${st.ok}/${st.tot}</span></div>
  <div class="acts">${ss.en?`<span class="donechip">${CHK} ${t('doneMin',Math.max(1,Math.round((ss.en-ss.st)/60000)))}</span>`:ss.st?`<span class="clock" id="clock">00:00</span><button class="btn pri" data-act="finish">${t('finish')}</button>`:`<button class="btn pri" data-act="start">${t('start')}</button>`}<button class="btn" data-act="mini">${s.mini?t('miniOff'):t('miniOn')}</button></div>`;
  for(const ex of s.ex)h+=card(w,d,ex)}
 else{const msg=d===1?[t('restFull'),t('restFullTxt')]:[t('restAct'),t('restActTxt')];
  let nx='';for(let k=1;k<8;k++){const dd=(d+k)%7,ww=w+Math.floor((d+k)/7);if(phase(ww)[dd]){nx=t('next',DAY(dd),L(phase(ww)[dd].title));break}}
  h+=`<div class="rest"><h2>${msg[0]}</h2><p>${msg[1]}</p>${nx?`<p class="nx">${nx}</p>`:''}</div>`}
 if(iso(date)!==tIso)h+=`<div class="acts c"><button class="btn" data-act="home">${t('backToday')}</button></div>`;
 return h}

function lastLog(w,d,id){for(let ww=w;ww>=1;ww--)for(let dd=6;dd>=0;dd--){if(ww===w&&dd>=d)continue;const Lg=S.logs[key(ww,dd,id)];if(Lg&&bestOf(Lg,isBW(id)))return{L:Lg,w:ww,d:dd}}return null}
function suggest(w,ex){if(ex.t!=='kg')return null;const p=lastLog(w,ui.d,ex.id);if(!p)return w<=3?{txt:t('sugStart')}:null;
 const sets=p.L.sets.filter(Boolean),kgs=sets.map(s=>num(s.kg)).filter(x=>x!=null);if(!kgs.length)return null;const tp=Math.max(...kgs);
 const want=repTop(ex)||8;const all=sets.length>=ex.s&&sets.every(s=>s.ok&&num(s.reps)>=want);const inc=INC[ex.id]||2.5;
 if(isDeload(w))return{kg:r1(tp*.6),txt:t('sugLight',r1(tp*.6))};
 if(p.L.fb==='h')return{kg:tp,txt:t('sugHard',tp)};
 if(all){const k=r1(tp+inc*(p.L.fb==='e'?2:1));return{kg:k,txt:t('sugUp',k,r1(k-tp))}}
 return{kg:tp,txt:t('sugSame',tp,ex.s,want)}}
function plates(kg){let side=(kg-20)/2;if(side<=0)return t('barOnly');const P=[25,20,15,10,5,2.5,1.25],out=[];for(const p of P)while(side>=p-1e-9){out.push(p);side-=p}return t('perSide')+out.join(' + ')+(side>0.01?' (+'+r1(side)+')':'')}
function card(w,d,ex){const Lg=getLog(w,d,ex.id),last=lastLog(w,d,ex.id),sg=suggest(w,ex),op=ui.open[ex.id],bw=isBW(ex.id);let rows='';
 for(let i=0;i<ex.s;i++){const st=Lg.sets[i]||{};
  if(ex.t==='time')rows+=`<div class="set t2${st.ok?' ok':''}" data-i="${i}"><span class="n">${i+1}</span><span class="tt">${L(ex.r)}</span><button class="chk" data-act="ok" aria-label="${t('done',i+1)}">${CHK}</button></div>`;
  else rows+=`<div class="set${st.ok?' ok':''}" data-i="${i}"><span class="n">${i+1}</span><input inputmode="decimal" data-f="kg" value="${esc(st.kg)}" placeholder="${ex.t==='bw'?t('plusKg'):(sg&&sg.kg?esc(sg.kg):t('kg'))}" aria-label="${t('weightN',i+1)}"><input inputmode="numeric" data-f="reps" value="${esc(st.reps)}" placeholder="${ex.t==='bw'?t('reps'):esc(String(ex.r.en).split(' ')[0])}" aria-label="${t('repsN',i+1)}"><button class="chk" data-act="ok" aria-label="${t('done',i+1)}">${CHK}</button></div>`}
 let lastTxt='';if(last){const b=bestOf(last.L,bw);lastTxt=bw?b.r+' '+t('repsWord')+(b.kg?' +'+b.kg+' '+t('kg'):''):b.kg+' '+t('kg')+' × '+b.r}
 const wk=sg&&sg.kg?sg.kg:num((Lg.sets[0]||{}).kg);
 const warm=BAR.includes(ex.id)&&wk?`<div class="warm"><b>${t('warm',wk)}</b> ${[[0,10],[.5,8],[.7,5],[.85,2]].map(([p,r])=>`<span>${p?Math.max(20,Math.round(wk*p/2.5)*2.5):20}×${r}</span>`).join('')}<br><b>${t('plates')}</b> ${plates(wk)}</div>`:'';
 const fb=Lg.fb||'';
 return`<article class="ex" data-ex="${ex.id}"><div class="exh"><h3>${L(ex.n)}</h3><span class="tg">${ex.s} × ${L(ex.r)}</span></div>
 ${sg?`<div class="sug"><span>${esc(sg.txt)}</span>${sg.kg?`<button class="btn sm" data-act="fill" data-kg="${sg.kg}">${t('fill')}</button>`:''}</div>`:''}
 ${lastTxt?`<p class="hint">${esc(t('last',lastTxt,last.w))}</p>`:''}
 <div class="sets">${rows}</div>
 ${ex.t!=='time'?`<div class="fb"><span>${t('how')}</span>${[['e',t('fbE')],['g',t('fbG')],['h',t('fbH')]].map(([k,l])=>`<button class="chip${fb===k?' on':''}" data-act="fb" data-v="${k}">${l}</button>`).join('')}</div>`:''}
 <button class="more" data-act="open">${op?t('hide'):t('howTo')}${BAR.includes(ex.id)?t('warmPlates'):''}</button>
 ${op?`<div class="cue">${esc(L(CUE[ex.id])||'')}</div>${warm}`:''}</article>`}

function vDay(){const date=dateOf(ui.w,ui.d),k=iso(date),h=S.hab[k]||{},pt=protTarget(),wl=h.w||0,pr=h.p||0;
 let out=`<h2>${t('dayTitle',DAY(date.getDay())+' '+fmt(date))}</h2><p class="sub">${t('daySub')}</p>
 <div class="hab"><div class="hh"><b>${t('creatine')}</b><button class="tog${S.cr[k]?' on':''}" data-act="cr" aria-label="${t('tookCr')}">${CHK}</button></div></div>
 <div class="hab"><div class="hh"><b>${t('water')}</b><span>${t('litres',r1(wl/1000))}</span></div><div class="meter"><i style="width:${Math.min(100,wl/30)}%"></i></div><div class="acts"><button class="btn" data-act="water" data-v="500">${t('halfL')}</button><button class="btn" data-act="water" data-v="250">${t('glass')}</button><button class="btn ghost" data-act="water" data-v="-500">${t('minusHalf')}</button></div></div>
 <div class="hab"><div class="hh"><b>${t('protein')}</b><span>${t('grams',pr,pt)}</span></div><div class="meter"><i style="width:${Math.min(100,pr/pt*100)}%"></i></div><div class="foods">${FOODS.map(([n,g])=>`<button class="chip" data-act="prot" data-v="${g}">${L(n)} <small>${g}${t('g')}</small></button>`).join('')}<button class="chip ghost" data-act="prot" data-v="-10">${t('minus10')}</button></div>${latestBW()?'':`<p class="sub" style="margin-top:8px">${t('protNote')}</p>`}</div>
 <div class="hab"><div class="hh"><b>${t('sleep')}</b><button class="tog${h.s?' on':''}" data-act="hb" data-k="s" aria-label="${t('sleep')}">${CHK}</button></div></div>
 <div class="hab"><div class="hh"><b>${t('walk')}</b><button class="tog${h.k?' on':''}" data-act="hb" data-k="k" aria-label="${t('walk')}">${CHK}</button></div></div>`;
 const tt=today();out+=`<h2>${t('last14')}</h2><div class="dots">`;for(let i=13;i>=0;i--){const dt=addD(tt,-i),n=habDone(S.hab[iso(dt)])+(S.cr[iso(dt)]?1:0);out+=`<span style="--a:${n/5}" title="${fmt(dt)}: ${n}/5"><small>${dt.getDate()}</small></span>`}out+=`</div>`;
 return out}

function lineSvg(vals){const v=vals.filter(x=>x!=null);if(v.length<2)return'';const mn=Math.min(...v),mx=Math.max(...v),rg=mx-mn||1;const n=vals.length;const pts=[];vals.forEach((x,i)=>{if(x!=null)pts.push(((i/(n-1))*300).toFixed(1)+','+(90-(x-mn)/rg*80).toFixed(1))});
 return`<svg viewBox="0 0 300 100" preserveAspectRatio="none" class="ln" style="transform:${lang==='ar'?'none':'none'}"><polyline points="${pts.join(' ')}" fill="none" stroke="currentColor" stroke-width="2.5" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg><div class="lnl" dir="ltr"><span>${mn}</span><span>${mx}</span></div>`}
function vBody(){const B=S.body.slice().sort((a,b)=>a.d<b.d?-1:1),last=B[B.length-1],first=B[0],tt=iso(today());
 let h=`<h2>${t('body')}</h2><p class="sub">${t('bodySub')}</p>
 <form class="fld" id="bf"><div class="g4"><label>${t('date')}<input type="date" name="d" value="${tt}"></label><label>${t('wKg')}<input inputmode="decimal" name="kg" value="${esc(last&&last.d===tt?last.kg:'')}"></label><label>${t('waist')}<input inputmode="decimal" name="waist"></label><label>${t('chest')}<input inputmode="decimal" name="chest"></label><label>${t('arm')}<input inputmode="decimal" name="arm"></label></div><button class="btn pri" type="submit">${t('save')}</button></form>`;
 if(B.length){const ch=first&&last&&num(last.kg)&&num(first.kg)?r1(num(last.kg)-num(first.kg)):null;
  h+=`<div class="tiles"><div class="tile"><b>${esc(last.kg||'—')}</b><span>${t('lastW')}</span></div><div class="tile"><b dir="ltr">${ch==null?'—':(ch>0?'+':'')+ch}</b><span>${t('fromStart')}</span></div><div class="tile"><b>${B.length}</b><span>${t('entries')}</span></div></div>`;
  const ws=B.map(x=>num(x.kg));if(ws.filter(x=>x!=null).length>1)h+=`<div class="fig" dir="ltr">${lineSvg(ws)}</div>`;
  h+=`<table class="tb"><thead><tr><th>${t('date')}</th><th>${t('thW')}</th><th>${t('thWaist')}</th><th>${t('thChest')}</th><th>${t('thArm')}</th><th></th></tr></thead><tbody>${B.slice().reverse().slice(0,10).map(x=>`<tr><td>${fmt(parse(x.d))}</td><td>${esc(x.kg||'—')}</td><td>${esc(x.waist||'—')}</td><td>${esc(x.chest||'—')}</td><td>${esc(x.arm||'—')}</td><td><button class="x" data-act="bdel" data-d="${esc(x.d)}" aria-label="${t('del')}">×</button></td></tr>`).join('')}</tbody></table>`}
 h+=`<h2>${t('photos')}</h2><p class="sub">${t('photosSub')}</p><label class="btn pri up">${t('addPhoto')}<input type="file" accept="image/*" id="ph" hidden></label><p class="sub" id="phm"></p>`;
 if(photos.length){const P=photos.slice().sort((a,b)=>a.d<b.d?-1:1);if(P.length>1)h+=`<div class="cmp"><figure><img data-src="${esc(P[0].id)}" alt="${t('start0')}"><figcaption>${t('start0')} · ${fmt(parse(P[0].d))}</figcaption></figure><figure><img data-src="${esc(P[P.length-1].id)}" alt="${t('now')}"><figcaption>${t('now')} · ${fmt(parse(P[P.length-1].d))}</figcaption></figure></div>`;
  h+=`<div class="gal">${P.slice().reverse().map(p=>`<figure><img data-src="${esc(p.id)}" alt="${fmt(parse(p.d))}"><figcaption>${fmt(parse(p.d))} <button class="x" data-act="pdel" data-id="${esc(p.id)}" aria-label="${t('del')}">×</button></figcaption></figure>`).join('')}</div>`}
 return h}
function paintImgs(){for(const im of app.querySelectorAll('img[data-src]')){const p=photos.find(x=>x.id===im.dataset.src);if(p&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(p.img))im.src=p.img}}

function vProg(){const T=totals(),Lv=level(T.xp),W=curW(),prs=prList();
 let h=`<h2>${t('prog')}</h2><div class="lvbox"><div><b>${esc(t('lvl',Lv.n,Lv.name))}</b><span>${t('xpLeft',T.xp,Lv.left)}</span></div><div class="meter"><i style="width:${Lv.pct}%"></i></div></div>
 <div class="tiles"><div class="tile"><b>${wStreak()}</b><span>${t('tStreak')}</span></div><div class="tile"><b>${T.ses}</b><span>${t('tSes')}</span></div><div class="tile"><b>${T.prs}</b><span>${t('tPr')}</span></div><div class="tile"><b>${r1(T.vol/1000)}</b><span>${t('tTon')}</span></div><div class="tile"><b>${crStreak()}</b><span>${t('tCr')}</span></div><div class="tile"><b>${T.weeks}</b><span>${t('tWeeks')}</span></div></div>
 <h2>${t('attend')}</h2><div class="heat"><div class="hr hd"><span></span>${[0,1,2,3,4,5,6].map(i=>`<span>${DS(i).slice(0,lang==='ar'?2:1)}</span>`).join('')}</div>`;
 for(let w=Math.max(1,W-9);w<=W;w++){h+=`<div class="hr"><span>${t('weekShort')}${w}</span>`;for(let d=0;d<7;d++){const dt=dateOf(w,d),has=phase(w)[d],st=has&&stats(w,d),cls=!has?'r':st.done?'y':(dt<today()&&dt>=since())?'n':'f';h+=`<i class="${cls}" title="${fmt(dt)}"></i>`}h+=`<b>${weekMet(w)?CHK:''}</b></div>`}
 h+=`</div><p class="sub" style="margin-top:6px">${t('heatKey')}</p><h2>${t('strength')}</h2>`;
 let any=false;for(const id of LIFTS){const bw=isBW(id),vals=[];for(let w=Math.max(1,W-7);w<=W;w++){let b=null;for(let d=0;d<7;d++){const x=bestOf(S.logs[key(w,d,id)],bw);if(x&&(!b||x.v>b.v))b=x}vals.push({w,b})}const got=vals.filter(x=>x.b);if(!got.length)continue;any=true;const mx=Math.max(...got.map(x=>x.b.v));
  h+=`<div class="lift"><h3>${L(NAMES[id])}<em>${bw?'':t('e1rm',Math.round(mx))}</em></h3>${vals.map(x=>`<div class="bar"><span>${t('weekShort')}${x.w}</span><div><i style="width:${x.b?Math.max(6,x.b.v/mx*100):0}%"></i></div><b>${x.b?(bw?x.b.r+' '+t('repsWord'):x.b.kg+'×'+x.b.r):'—'}</b></div>`).join('')}</div>`}
 if(!any)h+=`<div class="empty">${t('emptyProg')}</div>`;
 if(prs.length)h+=`<h2>${t('lastPr')}</h2><div class="prs">${prs.slice(-6).reverse().map(p=>`<div><b>${esc(L(NAMES[p.id])||p.id)}</b><span>${isBW(p.id)?p.r+' '+t('repsWord'):p.kg+' '+t('kg')+' × '+p.r} · ${t('week')} ${p.w}</span></div>`).join('')}</div>`;
 h+=`<h2>${t('badges')}</h2><div class="bdg">${badges(T).map(([n,r,ok])=>`<div class="${ok?'on':''}"><b>${n}</b><span>${r}</span></div>`).join('')}</div>`;
 return h}

function vMore(){const tt=today(),cur=shiftOf(addD(sunOf(tt),1)),R=RULES[lang]||RULES.ar;
 return`<h2>${t('lang')}</h2><div class="fld"><div class="seg"><button data-act="setlang" data-v="ar" class="${lang==='ar'?'on':''}">العربية</button><button data-act="setlang" data-v="en" class="${lang==='en'?'on':''}">English</button></div></div>
 <h2>${t('sfx')}</h2><div class="fld"><div class="seg"><button data-act="sfx" data-v="1" class="${sfxOn?'on':''}">${t('sfxOn')}</button><button data-act="sfx" data-v="0" class="${sfxOn?'':'on'}">${t('sfxOff')}</button></div></div>
 <h2>${t('why')}</h2><div class="fld"><textarea id="why" placeholder="${t('whyPh')}">${esc(S.why)}</textarea></div>
 <h2>${t('timing')}</h2><div class="fld"><label>${t('thisWeekWork')}</label><div class="seg"><button data-act="shift" data-v="am" class="${cur==='am'?'on':''}">${t('am')}<small>${t('amS')}</small></button><button data-act="shift" data-v="pm" class="${cur==='pm'?'on':''}">${t('pm')}<small>${t('pmS')}</small></button></div><p class="sub" style="margin-top:6px">${t('autoShift')}</p></div>
 <div class="fld"><label for="sd">${t('startDate')}</label><input type="date" id="sd" value="${esc(S.start)}"><p class="sub" style="margin-top:6px">${t('startSub')}</p></div>
 <h2>${t('full')}</h2>${[[t('ph1'),P1],[t('ph2'),P2]].map(([t2,P])=>`<details class="fld"><summary>${t2}</summary>${Object.keys(P).map(d=>`<p class="pd"><b>${DAY(+d)} — ${L(P[d].title)}</b><br>${P[d].ex.map(e=>L(e.n)+' '+e.s+'×'+L(e.r)).join(' · ')}</p>`).join('')}</details>`).join('')}
 <h2>${t('rules')}</h2><div class="fld"><dl>${R.map(r=>`<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join('')}</dl></div>
 <h2>${t('backup')}</h2><div class="fld"><p class="sub">${t('backupSub')}</p><textarea id="bk" spellcheck="false" dir="ltr" aria-label="${t('backup')}"></textarea><div class="acts"><button class="btn" data-act="copy">${t('copy')}</button><button class="btn pri" data-act="imp">${t('imp')}</button></div><p class="sub" id="bkm" style="margin-top:6px"></p></div><p class="st" id="st"></p>`}

function render(){renderTop();app.innerHTML=({today:vToday,day:vDay,body:vBody,prog:vProg,more:vMore})[ui.tab]();for(const b of document.querySelectorAll('.nav button'))b.classList.toggle('on',b.dataset.tab===ui.tab);paintStatus();paintImgs();tick()}
let toastT=0;function toast(m){const el=$('toast');el.textContent=m;el.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>el.hidden=true,3200)}
function setLang(v){lang=v==='en'?'en':'ar';try{localStorage.setItem('daim-lang',lang)}catch(e){}applyLang();render()}

function setLog(exId,i,patch){const k=key(ui.w,ui.d,exId);const Lg=S.logs[k]?Object.assign({},S.logs[k],{sets:S.logs[k].sets.slice()}):{sets:[]};while(Lg.sets.length<=i)Lg.sets.push(null);Lg.sets[i]=Object.assign({},Lg.sets[i]||{},patch);S.logs[k]=Lg;save()}
function setSess(patch){const k=skey(ui.w,ui.d);S.sess[k]=Object.assign({},S.sess[k]||{},patch);save()}
function setHab(patch){const k=iso(dateOf(ui.w,ui.d));S.hab[k]=Object.assign({},S.hab[k]||{},patch);save()}

let ck=0;function tick(){clearInterval(ck);const el=$('clock');const ss=S.sess[skey(ui.w,ui.d)];if(!el||!ss||!ss.st||ss.en)return;const f=()=>{const s=Math.floor((Date.now()-ss.st)/1000);el.textContent=pad(Math.floor(s/60))+':'+pad(s%60)};f();ck=setInterval(f,1000)}

function finish(){const w=ui.w,d=ui.d;setSess({en:Date.now()});const st=stats(w,d),ss=S.sess[skey(w,d)];
 const newPr=prList().filter(p=>p.w===w&&p.d===d);const xp=st.ok*5+(st.done?50:0)+newPr.length*25;
 $('sumbody').innerHTML=`<h2>${st.done?t('sumDone'):t('sumLogged')}</h2><div class="tiles"><div class="tile"><b>${Math.max(1,Math.round((ss.en-ss.st)/60000))}</b><span>${t('min')}</span></div><div class="tile"><b>${st.ok}/${st.tot}</b><span>${t('sets')}</span></div><div class="tile"><b>${Math.round(st.vol)}</b><span>${t('kgLifted')}</span></div></div>
 ${newPr.length?`<div class="prs">${newPr.map(p=>`<div><b>${esc(t('prNew',L(NAMES[p.id])||p.id))}</b><span>${isBW(p.id)?p.r+' '+t('repsWord'):p.kg+' '+t('kg')+' × '+p.r}</span></div>`).join('')}</div>`:''}
 <p class="xpg">+${xp} XP</p><p class="sub" style="text-align:center">${st.done?t('sumOk'):t('sumNo')}</p>`;
 sfx(st.done?'session':'tap');$('sum').hidden=false;tm.hidden=true;clearInterval(iv);iv=0;render()}

app.addEventListener('input',e=>{const f=e.target.dataset.f;if(f){const art=e.target.closest('.ex'),row=e.target.closest('.set');setLog(art.dataset.ex,+row.dataset.i,{[f]:e.target.value.trim()});return}
 if(e.target.id==='why'){S.why=e.target.value.slice(0,300);save()}});
app.addEventListener('change',e=>{if(e.target.id==='sd'&&e.target.value){S.start=iso(sunOf(parse(e.target.value)));ui.w=curW();save();render()}
 if(e.target.id==='ph'&&e.target.files&&e.target.files[0])addPhoto(e.target.files[0])});
app.addEventListener('submit',e=>{if(e.target.id!=='bf')return;e.preventDefault();const f=new FormData(e.target),d=f.get('d')||iso(today());const x={d};for(const k of['kg','waist','chest','arm']){const v=num(f.get(k));if(v!=null)x[k]=v}
 if(Object.keys(x).length<2){toast(t('needOne'));return}const old=S.body.find(b=>b.d===d);S.body=S.body.filter(b=>b.d!==d).concat([Object.assign({},old||{},x)]);save();toast(t('saved20'));sfx('habit');render()});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
 if(a==='lang'){setLang(lang==='ar'?'en':'ar');return}
 if(a==='setlang'){setLang(b.dataset.v);return}
 if(!app.contains(b))return;
 if(a==='day'){ui.d=+b.dataset.d;render()}
 else if(a==='wk'){ui.w=Math.max(1,Math.min(curW()+1,ui.w+ +b.dataset.dir));render()}
 else if(a==='home'){ui.w=curW();ui.d=today().getDay();render()}
 else if(a==='tab'){ui.tab=b.dataset.t;render();scrollTo(0,0)}
 else if(a==='cr'){const k=iso(dateOf(ui.w,ui.d));if(S.cr[k]){delete S.cr[k];sfx('undo')}else{S.cr[k]=1;sfx('habit')}save();render()}
 else if(a==='ok'){const art=b.closest('.ex'),row=b.closest('.set'),i=+row.dataset.i,id=art.dataset.ex;const was=row.classList.contains('ok');
  const ss=S.sess[skey(ui.w,ui.d)]||{};const firstStart=!was&&!ss.st;if(firstStart)setSess({st:Date.now()});
  const patch={ok:!was};if(!was){const kgI=row.querySelector('[data-f=kg]'),rI=row.querySelector('[data-f=reps]');if(kgI&&!kgI.value&&num(kgI.placeholder)!=null){kgI.value=kgI.placeholder;patch.kg=kgI.value}if(rI&&!rI.value&&num(rI.placeholder)!=null){rI.value=String(rI.placeholder).split('-').pop();patch.reps=rI.value}}
  const doneBefore=stats(ui.w,ui.d).done,prBefore=prList().length;setLog(id,i,patch);row.classList.toggle('ok');const st=stats(ui.w,ui.d);$('cnt').textContent=st.ok+'/'+st.tot;renderTop();
  const prNow=prList();
  if(!was&&prNow.length>prBefore){const p=prNow[prNow.length-1];toast(t('prToast',L(NAMES[p.id])||p.id));sfx('pr');buzz([60,40,120])}
  else if(!doneBefore&&st.done){toast(t('fullSes'));sfx('session');buzz([60,40,60,40,200])}
  else sfx(was?'undo':'set');
  if(firstStart){const y=scrollY;render();scrollTo(0,y)}
  if(!was){const ex=session(ui.w,ui.d).ex.find(x=>x.id===id);if(ex&&ex.rest>0&&st.ok<st.tot)startT(ex.rest,t('restEx',L(ex.n)))}}
 else if(a==='fill'){const art=b.closest('.ex');for(const inp of art.querySelectorAll('[data-f=kg]')){if(!inp.value){inp.value=b.dataset.kg;setLog(art.dataset.ex,+inp.closest('.set').dataset.i,{kg:inp.value})}}}
 else if(a==='fb'){const art=b.closest('.ex'),k=key(ui.w,ui.d,art.dataset.ex),Lg=Object.assign({sets:[]},S.logs[k]);Lg.fb=Lg.fb===b.dataset.v?'':b.dataset.v;S.logs[k]=Lg;save();sfx('tap');for(const c of art.querySelectorAll('.fb .chip'))c.classList.toggle('on',c.dataset.v===Lg.fb)}
 else if(a==='open'){const id=b.closest('.ex').dataset.ex;ui.open[id]=!ui.open[id];const y=scrollY;render();scrollTo(0,y)}
 else if(a==='start'){setSess({st:Date.now(),en:null});sfx('start');render()}
 else if(a==='finish')finish();
 else if(a==='mini'){const ss=S.sess[skey(ui.w,ui.d)]||{};setSess({mini:!ss.mini});render()}
 else if(a==='water'){const h=S.hab[iso(dateOf(ui.w,ui.d))]||{};setHab({w:Math.max(0,(h.w||0)+ +b.dataset.v)});sfx(+b.dataset.v>0?'water':'undo');render()}
 else if(a==='prot'){const h=S.hab[iso(dateOf(ui.w,ui.d))]||{};setHab({p:Math.max(0,(h.p||0)+ +b.dataset.v)});sfx(+b.dataset.v>0?'tap':'undo');render()}
 else if(a==='hb'){const h=S.hab[iso(dateOf(ui.w,ui.d))]||{},k=b.dataset.k;setHab({[k]:h[k]?0:1});sfx(h[k]?'undo':'habit');render()}
 else if(a==='sfx'){sfxOn=b.dataset.v==='1';try{localStorage.setItem('daim-sfx',sfxOn?'1':'0')}catch(e){}if(sfxOn)sfx('habit');render()}
 else if(a==='shift'){S.shift={sun:iso(sunOf(today())),v:b.dataset.v};save();render()}
 else if(a==='bdel'){S.body=S.body.filter(x=>x.d!==b.dataset.d);save();render()}
 else if(a==='pdel'){if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent=t('sure');return}delPhoto(b.dataset.id)}
 else if(a==='copy'){const txt=JSON.stringify(S),ta=$('bk'),m=$('bkm');ta.value=txt;try{await navigator.clipboard.writeText(txt);m.textContent=t('copied')}catch(err){ta.select();m.textContent=t('copySel')}}
 else if(a==='imp'){const m=$('bkm');try{const j=JSON.parse($('bk').value);if(!j||!j.start||typeof j.logs!=='object')throw 0;S=Object.assign(blank(),j);save();render();$('bkm').textContent=t('restored')}catch(err){m.textContent=t('badBk')}}
});
$('nav').addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(!b)return;ui.tab=b.dataset.tab;render();scrollTo(0,0)});
$('sumok').addEventListener('click',()=>{$('sum').hidden=true});

/* photos: compressed and private */
function compress(file){return new Promise((res,rej)=>{const fr=new FileReader();fr.onerror=rej;fr.onload=()=>{const im=new Image();im.onerror=rej;im.onload=()=>{const W=540,sc=Math.min(1,W/im.width),c=document.createElement('canvas');c.width=Math.round(im.width*sc);c.height=Math.round(im.height*sc);c.getContext('2d').drawImage(im,0,0,c.width,c.height);let q=.72,u=c.toDataURL('image/jpeg',q);while(u.length>180000&&q>.35){q-=.1;u=c.toDataURL('image/jpeg',q)}res(u)};im.src=fr.result};fr.readAsDataURL(file)})}
function saveLocalPhotos(){localStorage.setItem('daim-photos',JSON.stringify(photos))}
async function addPhoto(file){const m=$('phm');m.textContent=t('prep');try{const img=await compress(file),d=iso(today()),id='ph-'+d.replace(/-/g,'')+'-'+Date.now().toString(36),p={id,d,img};
 if(db&&uid){await db.collection('data/users/'+uid).doc(id).set({d,img});photos.push(p)}else{photos.push(p);try{saveLocalPhotos()}catch(e){photos.pop();m.textContent=t('noSpace');return}}
 toast(t('photoAdded'));sfx('photo');render()}catch(e){m.textContent=t('photoFail')}}
async function delPhoto(id){try{if(db&&uid)await db.collection('data/users/'+uid).doc(id).delete();photos=photos.filter(p=>p.id!==id);if(!db){try{saveLocalPhotos()}catch(e){}}render()}catch(e){toast(t('delFail'))}}

/* rest timer */
const tm=$('tm'),tv=$('tv'),tlab=$('tlab');let endAt=0,iv=0,lastLeft=-1;
function paintT(){const left=Math.max(0,Math.ceil((endAt-Date.now())/1000));tv.textContent=Math.floor(left/60)+':'+pad(left%60);if(left!==lastLeft&&left>0&&left<=3&&iv)sfx('tick');lastLeft=left;if(left<=0&&iv){clearInterval(iv);iv=0;tlab.textContent=t('go');sfx('go');buzz([200,100,200]);setTimeout(()=>{if(!iv)tm.hidden=true},4000)}}
function startT(sec,lab){actx();lastLeft=-1;endAt=Date.now()+sec*1000;tlab.textContent=lab||t('rest');tm.hidden=false;clearInterval(iv);iv=setInterval(paintT,250);paintT()}
$('fab').addEventListener('click',()=>{if(!tm.hidden){tm.hidden=true;clearInterval(iv);iv=0}else startT(90,t('rest'))});
tm.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.t)startT(+b.dataset.t,t('rest'));else if(b.id==='tplus'){if(iv)endAt+=15000;else startT(15,t('rest'));paintT()}else if(b.id==='tstop'){tm.hidden=true;clearInterval(iv);iv=0}});

applyLang();render();

/* installable app when hosted on its own site (GitHub Pages) */
try{if('serviceWorker' in navigator&&location.protocol==='https:'&&!/claude\.(ai|site)|claudeusercontent/.test(location.hostname))navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){}

/* private cloud copy when opened inside Claude */
(async()=>{try{if(!window.claude||!claude.use)return;const u=await claude.use('user'),d=await claude.use('db');if(!u||!d)return;const id=await u.id();if(!id)return;db=d;uid=id;docRef=db.doc('data/users/'+id+'/training');
 const snap=await docRef.get();let changed=false;
 if(snap.exists){const x=snap.data();if(x&&x.start&&(x.t||0)>(S.t||0)){S=Object.assign(blank(),JSON.parse(JSON.stringify(x)));try{localStorage.setItem(LS,JSON.stringify(S))}catch(e){}changed=true}else if(S.t>((x&&x.t)||0))await flush()}else if(S.t)await flush();
 status='cloud';
 try{const qs=await db.collection('data/users/'+id).get();const cloud=qs.docs.filter(x=>x.id.startsWith('ph-')&&x.exists).map(x=>{const v=x.data()||{};return{id:x.id,d:String(v.d||''),img:String(v.img||'')}});
  for(const p of photos.filter(p=>!cloud.some(c=>c.id===p.id))){try{await db.collection('data/users/'+id).doc(p.id).set({d:p.d,img:p.img});cloud.push(p)}catch(e){}}
  photos=cloud;try{localStorage.removeItem('daim-photos')}catch(e){}changed=true}catch(e){}
 if(changed){ui.w=curW();render()}else paintStatus()}catch(e){status='local';paintStatus()}})();
}
