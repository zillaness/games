#!/bin/bash
# file: build.sh | author: Sam Cao | Joins src/ into the single playable HTML file and syntax-checks it.
# The version comes from the metadata block in src/a_head.html.
set -e
cd "$(dirname "$0")"
V=$(grep -m1 -oP '^  version: \K.*' src/a_head.html)
OUT=superb_owl_v$V.html
cat src/a_head.html src/b_league.js src/b_saves.js src/b_hof.js src/b_perf.js src/b_return.js src/b_draft.js src/b_bye.js src/c_match.js src/c2_presnap.js src/c3_punt.js src/c4_fake.js src/c5_kickoff.js src/d_draw.js src/d_anim.js src/e_ui.js src/e_shop.js src/e_draft.js src/f_kick.js src/f_duo.js src/f_play.js > "$OUT"
sed -n '/^<script>$/,/^<\/script>$/p' "$OUT" | sed '1d;$d' > /tmp/g.js
node --check /tmp/g.js
cp "$OUT" /tmp/superb_owl_test.html
wc -c "$OUT"
