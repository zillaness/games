# Builds the punt and kicking practice page from the current build. usage: python3 harness/practice.py out.html
import sys,re # add rpo as a second argument for the run-pass option page, chal for challenge calls, spam for calling one play over and over
s=open('/tmp/superb_owl_test.html').read();k='size();title();resumeLive(true);requestAnimationFrame(loop);';assert k in s
import os;rpo=sys.argv[2:]==['rpo'];chal=sys.argv[2:]==['chal'];spam=sys.argv[2:]==['spam'];deep=sys.argv[2:]==['deep'];ko=sys.argv[2:]==['ko'] # ko opens on kickoffs
s=s.replace(k,'size();\n'+('const KOP=1;\n' if ko else '')+open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'rpo_practice.js' if rpo else 'challenge_practice.js' if chal else 'spam_practice.js' if spam else 'deep_practice.js' if deep else 'practice.js')).read()+'requestAnimationFrame(loop);')
k='if(see(6.4))';assert k in s;s=s.replace(k,'if(K.df.length&&see(6.4))') # no blockers either when the defenders are off
s=s.replace('<title>Superb Owl</title>','<title>Superb Owl '+('option' if rpo else 'challenge' if chal else 'repeat play' if spam else 'overthrow' if deep else 'kickoff' if ko else 'punt and kicking')+' practice</title>',1)
s=re.sub(r'(<meta name="claude:search" content=")[^"]*',r'\1A kicking practice field from a retro pixel football game, for a phone held sideways. '+('Kick off and cover it, return a kickoff, punt,' if ko else 'Punt and cover it, return a punt,')+r' or pick a field goal or an onside kick.',s,count=1)
if rpo:s=re.sub(r'(<meta name="claude:search" content=")[^"]*',r'\1A practice field for run-pass options from a retro pixel football game, for a phone held sideways or a PC. Read the ringed linebacker: pull back to throw if he runs up, tap the back or wait for the handoff if he stays.',s,count=1)
if chal:s=re.sub(r'(<meta name="claude:search" content=")[^"]*',r'\1Challenge call practice from a retro pixel football game, for a phone held sideways. Watch the slow motion replay of a close catch or fumble, drag to rewind it, then challenge the call or let it stand.',s,count=1)
if deep:s=re.sub(r'(<meta name="claude:search" content=")[^"]*',r'\1A practice field from a retro pixel football game, for a phone held sideways or a PC. Throw the ball a few yards past a receiver and watch him sprint, jump or dive for it.',s,count=1)
if spam:s=re.sub(r'(<meta name="claude:search" content=")[^"]*',r'\1A practice field from a retro pixel football game, for a phone held sideways or a PC. Call the same play again and again and watch the defense learn it, then mix it up and watch it wear off.',s,count=1)
s=re.sub(r'file: superb_owl_v[\d.]+\.html','file: '+os.path.basename(sys.argv[1]),s,count=1)
open(sys.argv[1],'w').write(s)
