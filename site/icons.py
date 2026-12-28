"""
file: icons.py
version: 1.0
author: Sam Cao
created: 2026-12-28
last_updated: 2026-12-28
description: Draws the home screen icons from the game's own pixel owl. Run build.sh first.
ai_update: Update last_updated and version. Append changelog at bottom.
"""
import base64, pathlib
from playwright.sync_api import sync_playwright
OUT = pathlib.Path(__file__).parent
JS = """n=>{const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),u=n/180,s=Math.floor(n*.6/12);
const g=x.createLinearGradient(0,0,0,n);g.addColorStop(0,'#1c0f33');g.addColorStop(.78,'#c9502c');x.fillStyle=g;x.fillRect(0,0,n,n);
x.fillStyle='#ffe9b0';x.beginPath();x.arc(n/2,n*.47,n*.36,0,7);x.fill();
x.fillStyle='#277038';x.fillRect(0,n*.8,n,n);x.fillStyle='#f4f1e6';x.fillRect(0,n*.8,n,3*u);
const m={X:'#2a1a3e',S:'#8c95a3',W:'#fff8e0',K:'#1a1712',O:'#ffb13a'},ox=Math.round((n-12*s)/2),oy=Math.round(n*.82-12*s);
OWL.forEach((r,j)=>[...r].forEach((k,i)=>{if(m[k]){x.fillStyle=m[k];x.fillRect(ox+i*s,oy+j*s,s,s);}}));return c.toDataURL('image/png').split(',')[1];}"""
with sync_playwright() as p:
    g = p.chromium.launch().new_page(); g.goto('file:///tmp/superb_owl_test.html')
    for n in (180, 192, 512): (OUT / f'icon-{n}.png').write_bytes(base64.b64decode(g.evaluate(JS, n)))
# CHANGELOG
# v1.0 (2026-12-28): Initial release.
