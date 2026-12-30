# Writes a copy of the last build that opens in week 3 with a strong team about $18M over the cap. usage: python3 harness/sell_preview.py out.html
import sys
s=open('/tmp/superb_owl_test.html').read();s=s.replace("KEY='sunday_dynasty_1_'","KEY='owl_sell_preview_'",1).replace("'sunday_dynasty_1_ach'","'owl_sell_preview_ach'")
x="""<script>setTimeout(()=>{if(hasSave('dynasty'))return;newLeague(12,'dynasty');for(let i=0;i<2;i++){G.drama=null;finishWeek([27,13]);}const m=me(),o=['WR','DL','CB','OL','LB','QB','TE','RB'];
for(let g=0;capNow()>-18&&g<24;g++){const k=o[g%8],w=depth(m,k)[Math.floor(g/8)];if(!w||w.ovr>=82)continue;const p=mkP(k,ri(80,86),ri(24,30));past(p,G.me);p.yrs=ri(1,3);m.ros.splice(m.ros.indexOf(w),1,p);syncDepth(m);}
autoDepth(m);m.ros.filter(p=>p.sal>3).forEach((p,i)=>{if(i%3===0)p.yrs=1;});G.news=[];news('You are over the cap. Open Money or Trade to sell a player for picks.');G.drama=null;unmodal();gm('money');},400);</script>
"""
i=s.rindex('</body>');open(sys.argv[1],'w').write(s[:i]+x+s[i:])
