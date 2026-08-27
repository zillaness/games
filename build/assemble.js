#!/usr/bin/env node
// Concatenate the shell template and every minigame module into one
// self-contained HTML file. Files whose name starts with "_" are test
// scaffolding and never ship.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const ORDER = ['mirror_drag','num_memory','shape_memory','signal_count','dual_track','path_trace'];

const dir = path.join(__dirname, 'minigames');
const present = fs.readdirSync(dir).filter(f => f.endsWith('.js') && !f.startsWith('_')).map(f => f.slice(0, -3));
const missing = ORDER.filter(id => present.indexOf(id) < 0);
const extra = present.filter(id => ORDER.indexOf(id) < 0);
if (missing.length) { console.error('missing modules: ' + missing.join(', ')); process.exit(1); }
if (extra.length) { console.error('unlisted modules: ' + extra.join(', ')); process.exit(1); }

const parts = ORDER.map(id => {
  const src = fs.readFileSync(path.join(dir, id + '.js'), 'utf8').trimEnd();
  return '/* ---- ' + id + ' ' + '-'.repeat(Math.max(0, 62 - id.length)) + ' */\n' + src;
});

const tpl = fs.readFileSync(path.join(__dirname, 'shell.template.html'), 'utf8');
if (tpl.indexOf('/*__MINIGAMES__*/') < 0) { console.error('template lost its /*__MINIGAMES__*/ marker'); process.exit(1); }
const out = tpl.replace('/*__MINIGAMES__*/', parts.join('\n\n'));

const dest = path.join(ROOT, process.argv[2] || 'teamtest_v1.0.html');
fs.writeFileSync(dest, out);
const kb = (Buffer.byteLength(out) / 1024).toFixed(1);
console.log('built ' + path.relative(ROOT, dest) + '  ' + kb + ' KB  (' + ORDER.length + ' modules)');
