# Builds the running practice page (slide, spin, juke, dive, hurdle) from the current build. usage: python3 harness/practice_run.py out.html [hurdle, chase, open, goal, play or toss to start on]
import sys,re,os
s=open('/tmp/superb_owl_test.html').read();k='size();title();resumeLive(true);requestAnimationFrame(loop);';assert k in s
s=s.replace(k,'size();\n'+("window.PKIND='"+sys.argv[2]+"';\n" if len(sys.argv)>2 else '')+open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'practice_run.js')).read()+'requestAnimationFrame(loop);')
s=s.replace('<title>Superb Owl</title>','<title>Superb Owl '+({'toss':'toss','hurdle':'hurdle','keys':'Shift and Space'}.get((sys.argv+[''])[2],'slide') if len(sys.argv)>2 else 'slide')+' preview</title>',1)
s=re.sub(r'(<meta name="claude:search" content=")[^"]*',r'\1A running practice field from a retro pixel football game, for a phone held sideways or a computer. Pick the goal line, the open field or a full running play, then spin, hurdle, slide, juke, spin or dive. Every play starts over by itself.',s,count=1)
s=re.sub(r'file: superb_owl_v[\d.]+\.html','file: '+os.path.basename(sys.argv[1]),s,count=1)
open(sys.argv[1],'w').write(s)
