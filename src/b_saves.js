// ===================== SAVE SLOTS =====================
// Every saved mode has SLOTS slots. Slot 1 keeps the first key ever used (KEY+mode), so old saves are slot 1. The others add _2, _3.
// A save is about half a megabyte and a phone gives a site only a few, so slots nobody is playing are kept compressed.
const SLOTS=3,SAVED=['dynasty','office','run'];
const sid=(m,n)=>m+(n>1?'_'+n:''),gid=g=>sid(g.mode,g.sl||1);
const sidOf=id=>{const[m,n]=id.split('_');return{m,n:+n||1};};
const allSids=()=>SAVED.flatMap(m=>Array.from({length:SLOTS},(_,i)=>sid(m,i+1)));
const onLoad=[]; // functions that bring an older save up to date: onLoad.push(fn). They run on G after every load, so they must be safe to run twice.
onLoad.push(()=>posMode()); // first, the others read the list of positions
onLoad.push(()=>{hurdlers();spinners();});
function loaded(){onLoad.forEach(f=>f());}
const rawOf=id=>{try{return localStorage.getItem(KEY+id);}catch(e){return null;}};
const packed=s=>!!s&&s.startsWith('SD1.');
// ---- the list of slots, so a menu never has to open a whole save ----
const IDX=KEY+'slots';
function readIdx(){try{const x=JSON.parse(localStorage.getItem(IDX));return x&&typeof x==='object'?x:{};}catch(e){return{};}}
const sumOf=g=>({me:g.me,y:g.year,wk:g.week,ph:g.phase,w:g.teams[g.me].w,l:g.teams[g.me].l,d:g.teams[g.me].d,t:(g.hist||[]).filter(h=>h.c===g.me).length,r:g.run?g.run.n:null,hp:g.run?g.run.hp:null});
function setIdx(id,v){const x=readIdx();if(v)x[id]=v;else delete x[id];try{localStorage.setItem(IDX,JSON.stringify(x));}catch(e){}}
function slotInfo(id){const s=rawOf(id);if(!s)return null;let v=readIdx()[id];if(!v&&!packed(s)){try{v=sumOf(JSON.parse(s));setIdx(id,v);}catch(e){}}return v&&TEAMS[v.me]?v:{bad:1};}
function slotText(v){if(v.bad)return'Saved game';if(v.r!=null)return'Game '+(v.r+1)+' of 8, '+v.hp+' loss'+(v.hp===1?'':'es')+' left';return v.y+', '+(v.ph==='season'?'week '+(v.wk+1):v.ph==='playoffs'?'playoffs':'offseason')+', '+v.w+'-'+v.l+(v.d?'-'+v.d:'')+(v.t?', '+v.t+' title'+(v.t===1?'':'s'):'');}
// ---- reading and writing ----
let FULL=0;
function save(){if(!G||!SAVED.includes(G.mode))return;const id=gid(G);try{localStorage.setItem(KEY+id,JSON.stringify(G));FULL=0;}catch(e){if(!FULL){FULL=1;setTimeout(()=>toast('Could not save: this browser is out of room. Back up in Options, then delete a slot.'),50);}return;}setIdx(id,sumOf(G));}
const hasSave=id=>!!rawOf(id);
function wipe(id){try{localStorage.removeItem(KEY+id);}catch(e){}setIdx(id,null);}
function useSave(txt,id){const g=JSON.parse(txt);if(!g||!g.teams||!g.teams[g.me])throw Error('save is damaged');g.sl=sidOf(id).n;G=g;loaded();}
function load(id){const s=rawOf(id);if(!s||packed(s))return false;try{useSave(s,id);}catch(e){return false;}packIdle();return true;}
async function loadPacked(id){try{useSave(await gunz(rawOf(id)),id);}catch(e){return false;}packIdle();return true;}
// Compress every slot except the one in play. The copy is read back and compared first, and a slot that changed meanwhile is left alone.
let packing=false;
async function packIdle(){if(packing||typeof CompressionStream==='undefined')return;packing=true;try{for(const id of allSids()){const s=rawOf(id);if(!s||packed(s)||G&&gid(G)===id)continue;if(!slotInfo(id)||slotInfo(id).bad)continue;const c=await pack(s);if(await gunz(c)!==s)continue;if(rawOf(id)===s&&!(G&&gid(G)===id))localStorage.setItem(KEY+id,c);}}catch(e){console.warn(e);}packing=false;if(FULL)save();}
// ---- the settings you last picked, ready for the next new game. Saves keep their own in G.opt ----
// 'all' holds what carries over between modes, and each mode holds what only makes sense there. Only picks are stored, so a changed default still reaches everyone who never touched that setting.
const SETS=KEY+'prefs',FEEL=['snd','vib','push','auto','help','rd','slo','hand','dirO','dirD','runc','gd','asw','pk','kcam'],HOW=['diff','off','dfn','kick','ko','ret'],SEATS=['hand','dirO','dirD'];
let sets=null;
function readSets(){if(!sets){try{sets=JSON.parse(localStorage.getItem(SETS));}catch(e){}if(!sets||typeof sets!=='object')sets={};}return sets;}
const setAt=(m,k)=>m==='h2h'?(k==='snd'||k==='vib'?'all':m):FEEL.includes(k)||HOW.includes(k)?'all':m;
// Two players take their feel from yours, but not the seats or how they play. Front office never plays its games, so it only takes the difficulty.
function lastSet(m){const s=readSets(),o={};for(const k in s.all||{})if(m==='h2h'?FEEL.includes(k)&&!SEATS.includes(k):m!=='office'||k==='diff'||FEEL.includes(k))o[k]=s.all[k];return Object.assign(o,s[m]);}
function keepSet(o,m,k){const s=readSets(),ks=[k,...(k==='hand'?SEATS:k==='rules'?['flags','inj']:k==='call'?['off','dfn','kick','rules','flags','inj']:[])];
  for(const q of ks){let to=q;if(m==='h2h'&&!SET.m&&M&&M.who===2&&(q==='diff'||q==='diff2'))to=q==='diff'?'diff2':'diff'; // the sheet swaps them while player 2 has the ball
    const a=s[setAt(m,q)]=s[setAt(m,q)]||{};if(o[q]==null)delete a[to];else a[to]=o[q];}
  try{localStorage.setItem(SETS,JSON.stringify(s));}catch(e){}}
// The first time, learn from the save you open: whatever differs from that mode's defaults was your pick.
onLoad.push(()=>{if(!G||!DEF[G.mode]||Object.keys(readSets()).length)return;const d=Object.assign({diff:1,snd:1,push:0,auto:1},DEF[G.mode]);for(const k of [...FEEL,...HOW,'rules','flags','inj','ql'])if(G.opt[k]!=null&&G.opt[k]!==d[k])keepSet(G.opt,G.mode,k);});
// ---- names ----
const lastN=p=>{const i=p.n.indexOf(' ');return i<0?p.n:p.n.slice(i+1);}; // a renamed player may have only one name
const NAMEMAX=22,cleanName=s=>String(s).replace(/[<>"`&$]/g,'').replace(/\s+/g,' ').trim().slice(0,NAMEMAX).trim();
function rename(p,s){const n=cleanName(s),o=p.n;if(!n)return'Type a name first.';if(n===o)return'';p.n=n;if(G.rec)['game','season'].forEach(k=>Object.values(G.rec[k]||{}).forEach(r=>{if(r[3]!=null?r[3]===p.id:r[1]===o)r[1]=n;}));return'';}
// ---- screens ----
function slotSheet(){const m=SET.m,lv=liveMode();SET.pg='slots';
  modal('<div class="row"><h2 class="sp">'+MODES[m][0]+'</h2>'+btn('Load a save code','restore','','ghost')+btn('Back','close','','ghost')+'</div><p class="dim" style="margin:6px 0 10px">'+MODES[m][1]+(m==='run'?' Feathers: '+meta.f+'.':'')+'</p>'
  +Array.from({length:SLOTS},(_,i)=>{const n=i+1,id=sid(m,n),v=slotInfo(id),T=v&&!v.bad&&TEAMS[v.me];return'<div class="row" style="margin-top:8px;min-height:58px;padding:6px 8px 6px 12px;border-radius:8px;background:'+(T?T.c1+';box-shadow:inset 5px 0 0 '+T.c2+';color:#fff':'var(--bg)')+'"><span class="sp" style="line-height:1.25;padding-left:'+(T?4:0)+'px"><b>'+(T?tn(v.me):v?'Slot '+n:'Slot '+n+', empty')+'</b>'+(v?'<br><small>'+(T?'Slot '+n+': ':'')+slotText(v)+(lv===id?', game in progress':'')+'</small>':'')+'</span>'+(v?'<button data-a="delslot" data-v="'+n+'" style="background:#0a1f15b0">Delete</button>'+btn('Continue','cont',id,'gold'):btn('New '+(m==='run'?'run':'game'),'newslot',n))+'</div>';}).join(''));}
const anySave=m=>Array.from({length:SLOTS},(_,i)=>i+1).some(n=>hasSave(sid(m,n)));
const freeSlot=m=>{for(let n=1;n<=SLOTS;n++)if(!hasSave(sid(m,n)))return n;return 0;};
const slotName=id=>{const{m,n}=sidOf(id);return MODES[m][0]+(SAVED.includes(m)?' slot '+n:'');};
// one game can be paused partway. Starting another one in a different slot would drop it, so ask.
function kickOK(id,go){const lv=liveMode();if(!lv||lv===id){go();return;}SUB.go=go;const x=readLive();modal('<h2>You have a game in progress</h2><p>'+slotName(lv)+': '+tn(x.G.me)+' '+x.M.sc[0]+', '+tn(x.M.opp)+' '+x.M.sc[1]+'. Only one game can be paused at a time. If you start this one, '+(SAVED.includes(lv)?'that game goes back to its kickoff. The rest of that save is safe.':'that game is gone.')+'</p><div class="row">'+btn('Start this one','kickgo','','hot')+btn('Not now','close','','ghost')+'</div>');}
