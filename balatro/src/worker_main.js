/**
 * @file worker_main.js
 * @version 1.0
 * @author Sam Cao
 * @created 2026-10-21
 * @lastUpdated 2026-10-21
 * @description Web worker entry: answers ranked-plays requests from the page using BalatroSearch.
 * @aiUpdate Update @lastUpdated and @version. Append changelog at bottom.
 */
'use strict';

// The build concatenates vendor/balatro-sim.js, adapter.js, and search.js ahead of this file.
self.onmessage = e => {
  const { type, reqId, enc } = e.data;
  try {
    if (type === 'plays') {
      const plays = BalatroSearch.bestPlays(enc, { topN: 5, samples: 2001 });
      postMessage({ type, reqId, plays });
    }
  } catch (err) {
    postMessage({ type, reqId, plays: [], error: err.message });
  }
};

/** CHANGELOG
 * v1.0 (2026-10-21): Ranked plays request.
 */
