// Sprite trim/trace pipeline (Chromium-canvas based; no ImageMagick/PIL needed).
// Usage: node sprite_trim.js <in.png> <out.png> [--tol 48] [--pad 6] [--erode 1] [--luma] [--slice x,y,w,h]
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const fs=require('fs');
function arg(f,d){const i=process.argv.indexOf(f);return i>=0?process.argv[i+1]:d;}
const has=f=>process.argv.indexOf(f)>=0;
const IN=process.argv[2], OUT=process.argv[3];
const TOL=+arg('--tol',48), PAD=+arg('--pad',6), ERODE=+arg('--erode',1), LUMA=has('--luma');
const SLICE=arg('--slice',null), SHADOW=has('--shadow');
(async()=>{
  const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome',args:['--no-sandbox']});
  const page=await b.newPage();
  const src='data:image/png;base64,'+fs.readFileSync(IN).toString('base64');
  const dataURL=await page.evaluate(async ({src,TOL,PAD,ERODE,LUMA,SLICE,SHADOW})=>{
    const im=new Image(); im.src=src; await im.decode();
    let sx=0,sy=0,sw=im.naturalWidth,sh=im.naturalHeight;
    if(SLICE){const p=SLICE.split(',').map(Number);sx=p[0];sy=p[1];sw=p[2];sh=p[3];}
    const c=document.createElement('canvas'); c.width=sw;c.height=sh;
    const x=c.getContext('2d'); x.drawImage(im,sx,sy,sw,sh,0,0,sw,sh);
    const id=x.getImageData(0,0,sw,sh), d=id.data, N=sw*sh;
    if(LUMA){
      // white-on-dark foam/smoke -> alpha = luminance, rgb = white
      for(let i=0;i<N;i++){const o=i*4;const l=(d[o]*0.299+d[o+1]*0.587+d[o+2]*0.114);d[o]=255;d[o+1]=255;d[o+2]=255;d[o+3]=Math.min(255,l*1.15|0);}
    } else if(SHADOW){
      // dark-on-white drop shadow -> alpha = darkness, rgb = black (use as a multiply/normal blob)
      for(let i=0;i<N;i++){const o=i*4;const l=(d[o]*0.299+d[o+1]*0.587+d[o+2]*0.114);d[o]=0;d[o+1]=0;d[o+2]=0;d[o+3]=Math.min(255,(255-l)|0);}
    } else {
      // flood-fill background removal from the 4 corners (connected region only -> no interior holes)
      const seen=new Uint8Array(N);
      const corners=[[0,0],[sw-1,0],[0,sh-1],[sw-1,sh-1]];
      // average corner color as the key
      let kr=0,kg=0,kb=0; corners.forEach(([cx,cy])=>{const o=(cy*sw+cx)*4;kr+=d[o];kg+=d[o+1];kb+=d[o+2];});
      kr/=4;kg/=4;kb/=4;
      const stack=[]; corners.forEach(([cx,cy])=>stack.push(cy*sw+cx));
      const tol2=TOL*TOL;
      while(stack.length){
        const p=stack.pop(); if(seen[p])continue; seen[p]=1;
        const o=p*4; const dr=d[o]-kr,dg=d[o+1]-kg,db=d[o+2]-kb;
        if(dr*dr+dg*dg+db*db>tol2) continue;
        d[o+3]=0;
        const px=p%sw, py=(p-px)/sw;
        if(px>0)stack.push(p-1); if(px<sw-1)stack.push(p+1);
        if(py>0)stack.push(p-sw); if(py<sh-1)stack.push(p+sw);
      }
      // erode alpha to bite off dark fringe left by anti-aliasing
      for(let e=0;e<ERODE;e++){
        const a=new Uint8Array(N); for(let i=0;i<N;i++)a[i]=d[i*4+3];
        for(let p=0;p<N;p++){ if(a[p]===0)continue; const px=p%sw,py=(p-px)/sw;
          if((px>0&&a[p-1]===0)||(px<sw-1&&a[p+1]===0)||(py>0&&a[p-sw]===0)||(py<sh-1&&a[p+sw]===0)) d[p*4+3]=0; }
      }
    }
    x.putImageData(id,0,0);
    // auto-trim to alpha bbox
    let minX=sw,minY=sh,maxX=-1,maxY=-1;
    for(let p=0;p<N;p++){ if(d[p*4+3]>8){const px=p%sw,py=(p-px)/sw; if(px<minX)minX=px;if(px>maxX)maxX=px;if(py<minY)minY=py;if(py>maxY)maxY=py;} }
    if(maxX<0)return {empty:true};
    minX=Math.max(0,minX-PAD);minY=Math.max(0,minY-PAD);maxX=Math.min(sw-1,maxX+PAD);maxY=Math.min(sh-1,maxY+PAD);
    const tw=maxX-minX+1,th=maxY-minY+1;
    const t=document.createElement('canvas');t.width=tw;t.height=th;
    t.getContext('2d').putImageData(id,-minX,-minY);
    return {url:t.toDataURL('image/png'), w:tw, h:th, srcW:sw, srcH:sh};
  }, {src,TOL,PAD,ERODE,LUMA,SLICE,SHADOW});
  await b.close();
  if(dataURL.empty){console.error('nothing left after keying — raise --tol or check the bg');process.exit(2);}
  fs.writeFileSync(OUT, Buffer.from(dataURL.url.split(',')[1],'base64'));
  console.error(`OK: ${IN} (${dataURL.srcW}x${dataURL.srcH}) -> ${OUT} trimmed ${dataURL.w}x${dataURL.h}`);
})().catch(e=>{console.error('FAIL',e.message);process.exit(3);});
