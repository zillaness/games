# Writes a copy of the last build that opens on Lineup, Returns, with an older star and a fast rookie to choose between. It keeps its own saves. usage: python3 harness/returner_preview.py out.html
import sys,os,re
s=open('/tmp/superb_owl_test.html').read();n=s.count("KEY='sunday_dynasty_1_'");assert n==1;s=s.replace("KEY='sunday_dynasty_1_'","KEY='owl_returner_preview_'",1).replace("'sunday_dynasty_1_ach'","'owl_returner_preview_ach'")
s=re.sub(r'file: superb_owl_v[\d.]+\.html','file: '+os.path.basename(sys.argv[1]),s,count=1).replace('<title>Superb Owl</title>','<title>Superb Owl returner preview</title>',1)
x="""<script>setTimeout(()=>{if(hasSave('dynasty'))return;newLeague(12,'dynasty');const m=me(),w=depth(m,'WR'),a=w[0],b=w[w.length-1];Object.assign(a,{age:32,spd:93,skl:91});calc(a);a.pot=Math.max(a.pot,a.ovr);Object.assign(b,{age:22,rk:1,spd:88,skl:70});calc(b);b.pot=88;G.news=[];G.drama=null;unmodal();SUB.pos='Returns';gm('roster');},400);</script>
"""
i=s.rindex('</body>');open(sys.argv[1],'w').write(s[:i]+x+s[i:])
