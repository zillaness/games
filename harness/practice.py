# Builds the kicking practice page from the current build. usage: python3 harness/practice.py out.html
import sys,re
s=open('/tmp/superb_owl_test.html').read();k='size();title();resumeLive(true);requestAnimationFrame(loop);';assert k in s
import os
s=s.replace(k,'size();\n'+open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'practice.js')).read()+'requestAnimationFrame(loop);')
s=s.replace('<title>Superb Owl</title>','<title>Superb Owl kicking practice</title>',1)
s=re.sub(r'(<meta name="claude:search" content=")[^"]*',r'\1A kicking practice field from a retro pixel football game, for a phone held sideways. Pick a field goal distance, an onside kick or a punt, touch to snap, pull back to aim past the rushers and let go, or tap the bouncing ball to recover it.',s,count=1)
s=re.sub(r'file: superb_owl_v[\d.]+\.html','file: '+os.path.basename(sys.argv[1]),s,count=1)
open(sys.argv[1],'w').write(s)
