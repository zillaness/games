# Builds the punt and kicking practice page from the current build. usage: python3 harness/practice.py out.html
import sys,re
s=open('/tmp/superb_owl_test.html').read();k='size();title();resumeLive(true);requestAnimationFrame(loop);';assert k in s
import os
s=s.replace(k,'size();\n'+open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'practice.js')).read()+'requestAnimationFrame(loop);')
s=s.replace('<title>Superb Owl</title>','<title>Superb Owl punt and kicking practice</title>',1)
s=re.sub(r'(<meta name="claude:search" content=")[^"]*',r'\1A kicking practice field from a retro pixel football game, for a phone held sideways. Punt and cover it, return a punt, or pick a field goal or an onside kick.',s,count=1)
s=re.sub(r'file: superb_owl_v[\d.]+\.html','file: '+os.path.basename(sys.argv[1]),s,count=1)
open(sys.argv[1],'w').write(s)
