# Writes a copy of the last build for trying the yearly cap rise: a league with a button that skips to the next offseason, re-signing and filling holes under the cap on the way. usage: python3 harness/cap_preview.py out.html
import sys
s=open('/tmp/superb_owl_test.html').read();s=s.replace("KEY='sunday_dynasty_1_'","KEY='owl_cap_preview_'",1).replace("'sunday_dynasty_1_ach'","'owl_cap_preview_ach'")
x="""<style>#view{padding-bottom:64px!important}</style><button id="capskip" style="position:fixed;right:10px;bottom:10px;z-index:50;min-height:42px;padding:8px 14px;border:0;border-radius:6px;background:#f2c230;color:#241c00;font:inherit;font-weight:700">Skip to next offseason</button>
<script>const capSkip=()=>{const fin=()=>{let n=0;while(G.phase!=='resign'&&n++<60){G.drama=null;const g=myGame();let s=null;if(byeOn()){takeBye('train');continue;}if(g){const h=g[0]===G.me,r=simScore(G.teams[g[0]],G.teams[g[1]]);s=h?r:[r[1],r[0]];}finishWeek(s,true);}G.drama=null;};
if(G.phase!=='season'&&G.phase!=='playoffs'){const m=me();
if(G.phase==='resign'){G.exp.map(id=>byId(m,id)).filter(Boolean).sort((a,b)=>b.ovr-a.ovr).forEach(p=>{if(p.ovr>=68&&p.age<33&&capUsed(m)-p.sal+askTitle(p)<capOf(m))resign(p);});toFA();}
if(G.phase==='fa'){POS.forEach(k=>{for(let i=0;i<4&&m.ros.filter(p=>p.pos===k).length<NEED[k];i++){const c=G.fa.filter(p=>p.pos===k&&capUsed(m)+askMe(p)<capOf(m)).sort((a,b)=>b.ovr-a.ovr)[0];if(!c||sign(c))break;}});toDraft();}
while(curPick())aiDraft();newSeason();autoDepth(me());}fin();unmodal();gm('home');};
document.getElementById('capskip').onclick=capSkip;setInterval(()=>{document.getElementById('capskip').style.display=G&&G.mode==='dynasty'&&document.getElementById('gm').classList.contains('hide')===false?'':'none';},300);
setTimeout(()=>{if(hasSave('dynasty'))return;newLeague(12,'dynasty');G.opt.snd=0;capSkip();},400);</script>
"""
s=s.replace('<title>Superb Owl</title>','<title>Superb Owl rising cap preview</title>',1)
i=s.rindex('</body>');open(sys.argv[1],'w').write(s[:i]+x+s[i:])
