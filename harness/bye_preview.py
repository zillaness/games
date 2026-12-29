# Writes a copy of the last build that opens on the first-round bye after a 12-0 season. usage: python3 harness/bye_preview.py out.html
import sys
s=open('/tmp/superb_owl_test.html').read();s=s.replace("KEY='sunday_dynasty_1_'","KEY='owl_bye_preview_'",1).replace("'sunday_dynasty_1_ach'","'owl_bye_preview_ach'")
x="""<script>setTimeout(()=>{if(hasSave('dynasty'))return;newLeague(12,'dynasty');while(G.phase==='season'){G.drama=null;if(byeOn())takeBye('train');finishWeek([27,13]);}
[[starters(me(),'QB')[0],3],[starters(me(),'WR')[0],5]].forEach(([p,n])=>Object.assign(p,{inj:n,sev:2,it:'Knee sprain',ph:0,sx:0,wk:0}));G.drama=null;unmodal();gm('home');},400);</script>
"""
i=s.rindex('</body>');open(sys.argv[1],'w').write(s[:i]+x+s[i:])
