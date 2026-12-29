// ===================== DRAFT: FILTER, NEEDS, AUTO DRAFT =====================
// Sam: show one position at a time (not just sort), mark what you still need, and offer to draft for you.
const DRN={weak:25,open:1.6,short:1.35,poor:1.15,full:.7,spare:.45}; // weak: starters ranked this low or lower of 32. The rest is how much auto draft wants a position.
// Every position, from the roster as it is right now. The best starters by rating, not by depth chart, because a rookie joins the depth chart last.
function draftNeeds(){const best=(t,k)=>{const l=t.ros.filter(p=>p.pos===k).map(p=>p.ovr).sort((a,b)=>b-a).slice(0,START[k]);while(l.length<START[k])l.push(55);return l.reduce((s,o)=>s+o,0)/l.length;}; // 55: about a camp body
  return POS.map(k=>{const n=me().ros.filter(p=>p.pos===k).length,mine=best(me(),k),rank=1+G.teams.slice(0,32).filter(t=>t.i!==G.me&&best(t,k)>mine).length;
    return{k,n,short:Math.max(0,NEED[k]-n),open:Math.max(0,START[k]-n),rank,weak:rank>=DRN.weak&&k!=='K'&&k!=='P'};});}
const nth=n=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th');
const dpos=()=>POS.includes(SUB.dp)?SUB.dp:'All'; // the positions themselves can change with the league
function draftBar(){const N=draftNeeds(),k=dpos(),x=N.find(d=>d.k===k),sh=N.filter(d=>d.short),wk=N.filter(d=>d.weak&&!d.short);
  return'<div class="tabs dneed">'+btn('All','dpos','All',k==='All'?'on':'')+N.map(d=>btn(d.k+(d.short?'<span class="sg">need '+d.short+'</span>':d.weak?'<span class="sg wk">weak</span>':''),'dpos',d.k,d.k===k?'on':'')).join('')+'</div><p id="dline" style="margin:0 0 6px">'
  +(x?'<span class="dim">Yours, '+x.n+' of '+NEED[k]+':</span> '+(me().ros.filter(p=>p.pos===k).sort((a,b)=>b.ovr-a.ovr).map(p=>p.ovr+' '+esc(lastN(p))+(p.rk?' <span class="gd">rookie</span>':'')).join(', ')||'nobody')+'. <span class="dim">Starters rank '+nth(x.rank)+' of 32.</span>'
  :(sh.length?'<b class="gd">You still need</b> '+sh.map(d=>d.short+' '+d.k).join(', ')+'. ':'<span class="dim">You have enough players at every position.</span> ')+(wk.length?'<span class="dim">Weak starters:</span> '+wk.map(d=>d.k+' <span class="dim">('+nth(d.rank)+' of 32)</span>').join(', ')+'.':''))+'</p>';}
const draftList=()=>{const k=dpos();return sortL('cls',k==='All'?G.cls:G.cls.filter(p=>p.pos===k),'board').slice(0,100);};
// ---- auto draft ----
const NOSC='<small style="display:block;line-height:1;margin-top:2px">ignores scouting</small>';
const myLeft=()=>{let n=0;const s=G.dp;for(;G.dp<128;G.dp++)if(curPick().own===G.me)n++;G.dp=s;return n;};
// The downside (Sam wanted one): it goes by the public grade every prospect starts with, and ignores your scouting reports even where you have them. harness/draft_balance.py measures what that costs.
const pubVal=p=>pval({...p,sc:0},1);
function autoChoice(only){const N={};draftNeeds().forEach(d=>N[d.k]=d);const left=myLeft();let l=G.cls.filter(p=>!only||p.pos===only);
  // down to the last picks with starting spots empty: fill those
  if(!only){const holes=POS.reduce((s,k)=>s+N[k].open,0);if(holes&&holes>=left){const f=l.filter(p=>N[p.pos].open);if(f.length)l=f;}}
  const w=p=>{const d=N[p.pos];return d.open?DRN.open:d.short?DRN.short:d.weak?DRN.poor:d.n>NEED[p.pos]?DRN.spare:DRN.full;};
  return l.map(p=>[p,(pubVal(p)+20)*w(p)]).sort((a,b)=>b[1]-a[1]).map(x=>x[0])[0];}
function autoPick(only){const p=autoChoice(only);if(!p)return null;p.sc=1;draftP(p);return p;}
function autoRest(){const got=[];let k;while((k=curPick())){if(k.own!==G.me){aiDraft();continue;}const n=G.dp+1,p=autoPick();if(!p)break;got.push([n,p]);}return got;}
