// file: harness/spot.js | author: Sam Cao
// Measures the picture, not the code: finds the ball's own pixels in the runner's sprite, follows them to the screen and back to yards.
// spotRun(n, dive): plays n runs and catches, returns for each the ruled spot, where the ball lies on screen when all is still, and the farthest it was ever seen.
const _tips={};let _nose=null;
function _tip(im,key){return _tips[key]||(_tips[key]=(()=>{const g=c=>c.getContext('2d').getImageData(0,0,PW,PH).data,m=key.split('|'),a=g(im),b=g(_ps(m[0],m[1],m[2],m[3],m[4],m[5],false)),out=[];for(let i=0;i<PW*PH;i++){const o=i*4,hit=[[143,74,34],[154,85,39],[138,74,32]].some(k=>Math.abs(a[o]-k[0])+Math.abs(a[o+1]-k[1])+Math.abs(a[o+2]-k[2])<6);if(hit)out.push([i%PW,Math.floor(i/PW)]);}return out;})());}
const _ps=poseSprite;let _last=null;poseSprite=function(...a){const im=_ps(...a);_last=a[6]?[im,a.slice(0,6).join('|')]:null;return im;};
const _di=X.drawImage;X.drawImage=function(im,...a){if(_last&&im===_last[0]&&a.length===4){const t=X.getTransform(),px=_tip(im,_last[1]),k=a[2]/PW;let best=-1e9;for(const p of px)for(const q of[0,1])for(const r of[0,1]){const u=a[0]+(p[0]+q)*k,v=a[1]+(p[1]+r)*k,x=(t.a*u+t.c*v+t.e)/DPR;best=Math.max(best,wx(x));}if(px.length)_nose=best;_last=null;}return _di.call(X,im,...a);};
function spotRun(n,mode,o){o=o||{};const out=[];for(let k=0;k<n;k++){UI.after=null;UI.wait=0;M.ban=null;M.pat=0;M.q=1;M.clk=90;M.pos=k%2;M.phase='call';M.down=1;M.los=o.los||30+k%50;M.ltg=Math.min(100,M.los+(o.tg||10));
  const pool=PLAYS.filter(p=>o.play?p.n===o.play:mode==='catch'?!p.run&&!p.hail:p.run&&!p.sneak),pl=pool[k%pool.length];lineUp(pl,DPLAYS[k%DPLAYS.length]);drawMatch(1/60);doSnap();let far=-99,at=null,dv=0,go=M.los+1+R()*6;
  for(let i=0;i<1100&&L;i++){if(L.st!=='dead'){step(1/60,null);if(L.st==='qb'&&!L.play.run&&L.t>1.5){const r=L.rec[k%3];throwBall(r.x+2,r.y,false);}
      if(L&&L.st==='run'&&L.car){if(mode==='dive'&&!dv&&L.car.x>go){dv=1;const a=o.ang==null?0:o.ang;doDive(L.car,Math.cos(a),Math.sin(a),'dive');}if(mode==='slide'&&!dv&&L.car.x>go&&slide(L.car))dv=1;if(L.st==='run'&&mode==='catch'&&L.grab&&!dv&&k%2){dv=1;doDive(L.car,1,0,'dive');}}}
    else L.dt+=1/60;if(!L)break;_nose=null;drawMatch(1/60);const dead=L.st==='dead',ok=!L.bw;
    if(dead&&!at)at={bx:L.car?L.car.x:null,vx:L.car?L.car.vx:0,spin:0};if(_nose!=null&&ok&&(L.st==='run'||dead))far=Math.max(far,_nose);
    if(dead&&L.dt>1.1){const r=L.res;if(['tackle','oob','td','sack'].includes(r.t))out.push({t:r.t,x:r.x,body:at.bx,rest:_nose,far,los:M.los,ltg:M.ltg,dv,p:pl.n});break;}}}
  return out;}
