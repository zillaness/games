# Builds the handoff practice page from the current build. usage: python3 harness/practice_hand.py out.html
import sys,re,os
s=open('/tmp/superb_owl_test.html').read();k='size();title();resumeLive(true);requestAnimationFrame(loop);';assert k in s
s=s.replace(k,'size();\n'+open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'practice_hand.js')).read()+'requestAnimationFrame(loop);')
s=s.replace('<title>Superb Owl</title>','<title>Superb Owl handoff practice</title>',1)
s=re.sub(r'(<meta name="claude:search" content=")[^"]*',r'\1Practice handoffs in a retro pixel football game, on a phone held sideways or a computer: give the ball early, wait, or keep it and run. Every play starts over by itself.',s,count=1)
s=re.sub(r'file: superb_owl_v[\d.]+\.html','file: '+os.path.basename(sys.argv[1]),s,count=1)
open(sys.argv[1],'w').write(s)
