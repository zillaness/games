#!/usr/bin/env node
// Static contract audit. The six modules are concatenated into one file, so a
// stray top-level binding in any of them would collide with its siblings, and
// a forbidden API would break determinism or the offline guarantee.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const dir = path.join(__dirname, 'minigames');
const BANNED = ['Math.random', 'setTimeout', 'setInterval', 'requestAnimationFrame',
                'document.', 'window.', 'localStorage', 'fetch('];
let bad = 0;
const fail = m => { console.error('  ✗ ' + m); bad++; };

for (const f of fs.readdirSync(dir).filter(x => x.endsWith('.js') && !x.startsWith('_'))) {
  const src = fs.readFileSync(path.join(dir, f), 'utf8');
  const decls = src.split('\n').filter(l => /^(const|let|var|function|class)\s/.test(l));
  if (decls.length) fail(f + ': top-level declaration would collide with sibling modules: ' + decls[0].trim());
  const stray = src.split('\n').filter(l =>
    /^\S/.test(l) && l.trim() && !/^MINIGAMES\.push/.test(l) && !/^\}\);?$/.test(l) && !/^\/\//.test(l));
  if (stray.length) fail(f + ': unexpected top-level line: ' + stray[0].trim());
  for (const b of BANNED) if (src.includes(b)) fail(f + ': uses forbidden ' + b);
  if (!/MINIGAMES\.push\(/.test(src)) fail(f + ': never registers');
}

const built = path.join(ROOT, 'teamtest_v1.0.html');
if (fs.existsSync(built)) {
  const s = fs.readFileSync(built, 'utf8');
  if (s.includes('__MINIGAMES__')) fail('assembled file still has the injection marker');
  if (/(src|href)\s*=\s*["'](https?:)?\/\//.test(s)) fail('assembled file references an external URL');
  if ((s.match(/<script/g) || []).length !== 1) fail('assembled file should carry exactly one script tag');
}

if (bad) { console.error('AUDIT FAILED (' + bad + ')'); process.exit(1); }
console.log('audit clean — no global collisions, no forbidden APIs, no external references');
