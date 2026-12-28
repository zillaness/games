# Builds the two player preview page: the normal game, opened on the Live, one tablet setup. usage: python3 harness/duo_preview.py out.html
import sys,re,os
s=open('/tmp/superb_owl_test.html').read();k='size();title();resumeLive(true);';assert k in s
s=s.replace(k,"size();title();resumeLive(true);if(!M){A.mode('h2h');A.opt('call:2');}")
s=s.replace('<title>Superb Owl</title>','<title>Superb Owl two player preview</title>',1)
s=re.sub(r'(<meta name="claude:search" content=")[^"]*',r'\1A retro pixel football game for two people facing each other across one tablet. One plays offense and the other defense, live, on the same field.',s,count=1)
s=re.sub(r'file: superb_owl_v[\d.]+\.html','file: '+os.path.basename(sys.argv[1]),s,count=1)
open(sys.argv[1],'w').write(s)
