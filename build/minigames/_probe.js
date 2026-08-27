MINIGAMES.push({ id:'_probe', name:'PROBE', faculty:'focus', blurb:'harness self-test',
  create(api){ let t=0, done=false;
    api.prompt('probe');
    return {
      update(dt){ t+=dt; if(t>2 && !done){ done=true; api.solve(); } },
      draw(ctx){ ctx.fillStyle=api.P.accent; ctx.fillRect(10,10,100,100);
        ctx.fillStyle=api.P.ink; ctx.font='14px system-ui,sans-serif'; ctx.fillText('probe '+t.toFixed(1),20,200); },
      pointer(){}, destroy(){}
    }; } });
