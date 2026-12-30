# Writes a copy of the last build that opens on the draft, on the clock with thin spots on the roster. It keeps its own saves. usage: python3 harness/draft_preview.py out.html
import sys
s=open('/tmp/superb_owl_test.html').read();s=s.replace("KEY='sunday_dynasty_1_'","KEY='owl_classes_preview_'",1).replace("'sunday_dynasty_1_ach'","'owl_classes_preview_ach'")
x="""<script>setTimeout(()=>{if(hasSave('dynasty'))return;newLeague(12,'dynasty');while(G.phase!=='resign'){G.drama=null;finishWeek(myGame()?[17,20]:null,true);}G.cexp=[];
G.exp.slice().forEach((i,n)=>{if(n%3)resign(byId(me(),i));});toFA();toDraft();G.scout=12;G.drama=null;let k;while((k=curPick())&&k.own!==G.me)aiDraft();unmodal();gm('scout');},400);</script>
"""
i=s.rindex('</body>');open(sys.argv[1],'w').write(s[:i]+x+s[i:])
