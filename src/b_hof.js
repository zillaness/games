// ===================== HALL OF FAME (Sam): your players, your coaches and you, counting only what they did for this team =====================
// G.hof = {p:{playerId:rec}, c:{coachId:rec}, g:{your own record}, nw:[just inducted]}. It lives in the save, keyed by id, so a new name never loses the history.
// Player rec: n name, pos, y0 first and y1 last season, ny seasons, g games, s career totals, ss this season, b [best season, year], pk best rating, r titles, in year inducted.
// Coach rec: n, role, y0, y1, ny, w, l, d, pw and pl (playoffs), r, in. Everyone near the bar is kept, so who gets in can change later without losing anybody.
const HOF={bar:100,keep:90,near:25};
const HOFK={QB:'py',RB:'ry',WR:'recy',TE:'recy',DL:'sk',LB:'tk',CB:'di',S:'di',DB:'di',K:'fg'}; // the stat each position is known for
const HOFS={py:'passing yards',ptd:'passing touchdowns',int:'interceptions thrown',ry:'rushing yards',rtd:'rushing touchdowns',rec:'catches',recy:'receiving yards',rctd:'receiving touchdowns',tk:'tackles',sk:'sacks',di:'interceptions',fg:'field goals'};
const HOFP={py:.04,ptd:4,int:-2,ry:.1,rtd:6,recy:.1,rctd:6,tk:1,sk:4,di:6,fg:3}; // points per stat
const HOFD={QB:165,RB:115,WR:98,TE:50,DL:38,LB:55,CB:36,S:47,DB:40,K:52}; // what a good season is worth at each position
const hofOn=()=>!!G&&(G.mode==='dynasty'||G.mode==='office');
const hofYear=(r,y)=>{if(r.y1!==y){r.y1=y;r.ny++;r.ss={};}return r;};
const hofP=p=>G.hof.p[p.id]=G.hof.p[p.id]||{n:p.n,pos:p.pos,y0:G.year,y1:0,ny:0,g:0,s:{},ss:{},b:0,pk:0,r:0};
const hofC=c=>G.hof.c[c.id]=G.hof.c[c.id]||{n:c.n,role:c.role,y0:G.year,y1:0,ny:0,w:0,l:0,d:0,pw:0,pl:0,r:0};
function hofBest(r,y){const k=HOFK[r.pos],v=Math.round((r.ss||{})[k]||0);if(k&&v>0&&v>(r.b?r.b[0]:0))r.b=[v,y];}
// A save from before the Hall of Fame: bring in the seasons current players spent only here. live = a game is under way, and it gets counted when it ends.
function hofInit(live){if(!hofOn()||G.hof)return;const now=(G.phase==='season'||G.phase==='playoffs'),gone=y=>+y>=2027;G.hof={p:{},c:{},g:{w:0,l:0,d:0,pw:0,pl:0,r:0},nw:[]};
  G.hist.forEach(h=>{G.hof.g.w+=h.w;G.hof.g.l+=h.l;if(h.c===G.me)G.hof.g.r++;});const m=me();if(now){G.hof.g.w+=m.w;G.hof.g.l+=m.l;G.hof.g.d+=m.d;}
  m.ros.forEach(p=>{const ys=Object.keys(p.y||{}).filter(gone).map(Number).sort();if(ys.some(y=>p.y[y]!==G.me))return;const here=p.hg||(p.y||{})[G.year-1]===G.me||ys.length,s={};
    const add=(o,k)=>{for(const x in o)if(HOFS[x]&&o[x])s[x]=Math.round((s[x]||0)+k*o[x]);};add(p.car||{},1);const ss={};if(here){add(p.st,1);if(live)add(p.gm||{},-1);for(const x in p.st)if(HOFS[x])ss[x]=Math.round(p.st[x]-(live&&p.gm&&p.gm[x]||0));}
    const on=now&&here&&G.week>0&&Object.keys(p.st).length>0;if(!ys.length&&!on)return;const r=hofP(p);r.s=s;r.y0=ys[0]||G.year;r.ny=ys.length+(on?1:0);r.y1=on?G.year:ys[ys.length-1];if(on||r.y1===G.year)r.ss=ss;
    const st=m.dep[p.pos].indexOf(p.id)<START[p.pos];r.g=st||Object.keys(s).length?ys.length*WEEKS+(on?G.week:0):0;r.pk=p.ovr;r.r=G.hist.filter(h=>h.c===G.me&&p.y[h.y]===G.me).length;});}
if(typeof onLoad!=='undefined')onLoad.push(()=>hofInit(!!M));
// after every game of yours, before anything else moves
function hofGame(s,po){if(!hofOn())return;hofInit(true);const H=G.hof,m=me(),k=s[0]>s[1]?'w':s[0]<s[1]?'l':'d';H.nw=[];
  m.ros.forEach(p=>{const st=(m.dep[p.pos]||[]).filter(i=>{const q=byId(m,i);return q&&avail(q);}).slice(0,START[p.pos]).includes(p.id),gm=p.gm;if(!st&&!gm)return;const r=hofYear(hofP(p),G.year);r.g++;r.pk=Math.max(r.pk,p.ovr);r.n=p.n;for(const x in gm||{})if(HOFS[x]&&gm[x]){const v=Math.round(gm[x]);r.s[x]=(r.s[x]||0)+v;r.ss[x]=(r.ss[x]||0)+v;}});
  const add=r=>{if(po)r[k==='w'?'pw':'pl']++;else r[k]++;};Object.values(m.co).forEach(c=>c&&add(hofYear(hofC(c),G.year)));add(H.g);}
// when the last game of the year is over, before anyone ages, retires or leaves
function hofSeason(){if(!hofOn())return;hofInit(false);const m=me(),won=G.champ===G.me;
  m.ros.forEach(p=>{let r=G.hof.p[p.id];if(won){r=hofYear(hofP(p),G.year);r.r++;}if(!r)return;r.pk=Math.max(r.pk,p.ovr);r.n=p.n;if(r.y1===G.year){record('season',{n:p.n,id:p.id},r.ss,G.year);hofBest(r,G.year);}});
  if(won){Object.values(m.co).forEach(c=>c&&hofYear(hofC(c),G.year).r++);G.hof.g.r++;}}
const hofProd=r=>{let v=0;for(const k in HOFP)v+=(r.s[k]||0)*HOFP[k];return v;};
// 100 gets you in. Players: production, time, how good you got, titles. Coaches: wins, playoff wins, titles.
function hofScore(r){if(r.role)return Math.round(r.ny*2+r.w+r.pw*4+r.r*15);const d=HOFD[r.pos];return Math.max(0,Math.round((d?Math.max(0,hofProd(r))/d*11:0)+r.g*(d?.25:.6)+Math.max(0,r.pk-75)*1.2+r.r*7));}
const hofPct=r=>Math.min(r.in?100:99+(hofScore(r)>=HOF.bar),Math.round(hofScore(r)/HOF.bar*100));
// players go in once they have retired or left, coaches as soon as they earn it. Forgettable careers are dropped once the player is out of the league, to keep saves small.
function hofSweep(){if(!hofOn()||!G.hof)return;const H=G.hof,here=new Set(me().ros.map(p=>String(p.id))),live={};G.teams.forEach(t=>t.ros.forEach(p=>live[p.id]=p));G.fa.forEach(p=>live[p.id]=p);
  const go=(r,id,t)=>{if(r.in||hofScore(r)<HOF.bar)return;r.in=G.year;H.nw.push(t+id);news((r.role?'Coach '+r.n:r.pos+' '+r.n)+' is going into your Hall of Fame.');};
  for(const id in H.p){const r=H.p[id];if(live[id])r.n=live[id].n;if(!here.has(id)){hofBest(r,r.y1);go(r,id,'p');}}
  Object.values(me().co).forEach(c=>{if(c&&H.c[c.id])H.c[c.id].n=c.n;});for(const id in H.c)go(H.c[id],id,'c');
  [[H.p,HOF.keep,here],[H.c,24,new Set(Object.values(me().co).filter(Boolean).map(c=>String(c.id)))]].forEach(([o,n,keep])=>Object.keys(o).filter(i=>!o[i].in&&!keep.has(i)&&!(o===H.p&&live[i])).map(i=>[i,hofScore(o[i])]).sort((a,b)=>b[1]-a[1]).forEach(([i,v],j)=>{if(j>=n||v<HOF.near&&!o[i].r&&!o[i].role)delete o[i];else delete o[i].ss;}));}
// ---- screens ----
const nameOf=(id,n)=>{const p=id!=null&&findP(id);return p?p.n:n;};
const hofLine=(r,l)=>l.filter(k=>r.s[k]).map(k=>r.s[k].toLocaleString('en-US')+' '+(r.s[k]===1?HOFS[k].replace('ies','y').replace(/(catch)es/,'$1').replace(/s( |$)/,'$1'):HOFS[k])).join(', ');
const hofMain={QB:['py','ptd'],RB:['ry','rtd'],WR:['recy','rctd'],TE:['recy','rctd'],DL:['sk','tk'],LB:['tk','sk'],CB:['di','tk'],S:['tk','di'],DB:['di','tk'],K:['fg'],OL:[],P:['fg']};
const pl_=(n,w)=>n+' '+w+(n===1?'':'s');
const hofSpan=r=>r.y1>r.y0?r.y0+' to '+r.y1:String(r.y0);
const hofWL=r=>r.w+'-'+r.l+(r.d?'-'+r.d:'');
const hofSum=(r,t)=>t==='c'?hofWL(r)+(r.pw+r.pl?', '+r.pw+'-'+r.pl+' in the playoffs':''):hofLine(r,hofMain[r.pos])||pl_(r.g,'game')+', best rating '+r.pk;
const hofRole=(r,t)=>t==='c'?CROLE[r.role]+(r.role==='HC'?'':' coach'):r.pos;
const hofRings=r=>r.r?'<span class="gd">'+pl_(r.r,'title')+'</span>':'';
const hofRow=(id,r,t,x)=>'<div class="pl" data-a="hofcard" data-v="'+t+id+'"><span class="nm"><b>'+esc(r.n)+'</b> <span class="dim">'+hofRole(r,t)+'</span>'+(r.r?' '+hofRings(r):'')+'<br><small>'+hofSum(r,t)+'</small></span>'+x+'</div>';
function hofView(){if(!hofOn())return'';hofInit(false);const H=G.hof,T=TEAMS[G.me],here=new Set(me().ros.map(p=>String(p.id))),all=[...Object.entries(H.p).map(([i,r])=>[i,r,'p']),...Object.entries(H.c).map(([i,r])=>[i,r,'c'])];H.p&&me().ros.forEach(p=>{if(H.p[p.id])H.p[p.id].n=p.n;});
  const inn=all.filter(x=>x[1].in).sort((a,b)=>b[1].in-a[1].in||hofScore(b[1])-hofScore(a[1])),co=Object.values(me().co).filter(Boolean).map(c=>String(c.id));
  const next=all.filter(([i,r,t])=>!r.in&&(t==='c'?co.includes(i):here.has(i))&&hofScore(r)>=20).sort((a,b)=>hofScore(b[1])-hofScore(a[1])).slice(0,6);
  const plaque=([i,r,t])=>'<button data-a="hofcard" data-v="'+t+i+'" style="text-align:left;padding:10px 12px;font-weight:500;line-height:1.3;color:#fff;background:'+T.c1+';box-shadow:inset 0 0 0 2px var(--gold)"><b style="font-size:18px">'+esc(r.n)+'</b><br>'+hofRole(r,t)+', '+hofSpan(r)+'<br>'+hofSum(r,t)+(r.r?'<br><b>'+pl_(r.r,'title')+'</b>':'')+'</button>';
  const lead=k=>{const l=Object.entries(H.p).filter(x=>x[1].s[k]>0).sort((a,b)=>b[1].s[k]-a[1].s[k]).slice(0,5);return l.length?'<div class="pan"><h3>'+HOFS[k][0].toUpperCase()+HOFS[k].slice(1)+'</h3>'+l.map(([i,r])=>'<div class="row '+(here.has(i)?'gd':'')+'" data-a="hofcard" data-v="p'+i+'" style="min-height:34px;cursor:pointer"><span class="sp">'+esc(r.n)+' <span class="dim">'+r.pos+'</span></span><b>'+r.s[k].toLocaleString('en-US')+'</b></div>').join('')+'</div>':'';};
  const g=H.g,leads=['py','ptd','ry','rtd','recy','rctd','tk','sk','di','fg'].map(lead).join('');
  return'<div class="pan" style="margin-bottom:12px"><h3>You, general manager of the '+T.n+'</h3><div class="row" style="flex-wrap:wrap;gap:4px 18px;margin-top:4px"><span><b>'+hofWL(g)+'</b> <span class="dim">record</span></span><span><b>'+g.pw+'-'+g.pl+'</b> <span class="dim">playoffs</span></span><span><b class="gd">'+g.r+'</b> <span class="dim">title'+(g.r===1?'':'s')+'</span></span><span><b>'+inn.length+'</b> <span class="dim">in your Hall</span></span></div></div>'
   +'<h3 style="margin:4px 0 6px">Hall of Fame</h3>'+(inn.length?'<div style="display:grid;gap:8px;grid-template-columns:repeat(auto-fill,minmax(210px,1fr))">'+inn.map(plaque).join('')+'</div>':'<div class="pan">Nobody yet. Great players go in when they retire or leave your team, and coaches go in as soon as they earn it. Stats, seasons, best rating and titles with you all count.</div>')
   +(next.length?'<h3 style="margin:14px 0 6px">On the way</h3><div class="pan">'+next.map(([i,r,t])=>hofRow(i,r,t,'<span style="width:110px;flex:none"><small>'+(t==='p'&&hofScore(r)>=HOF.bar?'Earned it':hofPct(r)+'%')+'</small><span class="bar" style="display:block"><i style="width:'+hofPct(r)+'%;background:var(--gold)"></i></span></span>')).join('')+'</div>':'')
   +(leads?'<h3 style="margin:14px 0 2px">Career leaders with your team</h3><p class="dim" style="margin:0 0 6px">Gold names are on your roster now.</p><div class="cols">'+leads+'</div>':'');}
function hofCard(v){const t=v[0],id=v.slice(1),r=(G.hof[t]||{})[id];if(!r)return;const tm=t==='p'?G.teams.find(x=>x.ros.some(p=>String(p.id)===id)):G.teams.find(x=>Object.values(x.co).some(c=>c&&String(c.id)===id)),fa=t==='p'&&G.fa.some(p=>String(p.id)===id);
  const now=tm?tm.i===G.me?'On your team now':'Now with '+tn(tm.i):fa?'Free agent':t==='c'?'No longer on your staff':'Retired';const row=(a,b)=>'<div class="row" style="padding:5px 0;border-bottom:1px solid var(--line)"><span class="sp dim">'+a+'</span><b>'+b+'</b></div>';
  const rows=[row('Seasons with you',r.ny+' ('+hofSpan(r)+')')];if(t==='c'){rows.push(row('Record',hofWL(r)),row('Playoffs',r.pw+'-'+r.pl));}else{rows.push(row('Games',r.g),row('Best rating',r.pk));for(const k in HOFS)if(r.s[k])rows.push(row(HOFS[k][0].toUpperCase()+HOFS[k].slice(1),r.s[k].toLocaleString('en-US')));if(r.b)rows.push(row('Best season',r.b[0].toLocaleString('en-US')+' '+HOFS[HOFK[r.pos]]+', '+r.b[1]));}rows.push(row('Titles',r.r));
  const h=Math.ceil(rows.length/2);modal('<div class="row"><div class="sp"><h2>'+esc(r.n)+'</h2><span class="dim">'+hofRole(r,t)+'. '+now+'.</span></div>'+btn('Close','close','','ghost')+'</div><p style="margin:8px 0">'+(r.in?'<b class="gd">Hall of Fame, class of '+r.in+'</b>':'Hall of Fame: '+(hofScore(r)>=HOF.bar?'<b class="gd">in when he retires or leaves</b>':'<b>'+hofPct(r)+'%</b> of the way'))+'</p><div class="cols"><div>'+rows.slice(0,h).join('')+'</div><div>'+rows.slice(h).join('')+'</div></div>');}
const hofBanner=()=>{const l=hofOn()&&G.hof?(G.hof.nw||[]).map(v=>G.hof[v[0]][v.slice(1)]).filter(Boolean):[];return l.length?'<div class="pan" style="margin-bottom:12px;box-shadow:inset 0 0 0 2px var(--gold)"><div class="row"><div class="sp"><b class="gd">New in your Hall of Fame</b><br>'+l.map(r=>esc(r.n)+', '+(r.role?CROLE[r.role]+(r.role==='HC'?'':' coach'):r.pos)).join('. ')+'</div>'+btn('See the Hall','hofgo','','gold')+'</div></div>':'';};
