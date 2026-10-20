/**
 * @file search.js
 * @version 1.0
 * @author Sam Cao
 * @created 2026-10-20
 * @lastUpdated 2026-10-20
 * @description Searches card plays and joker orders with the vendored engine; ranks plays and returns per-play detail.
 * @aiUpdate Update @lastUpdated and @version. Append changelog at bottom.
 */
'use strict';

// Runs wherever vendor/balatro-sim.js has already been loaded into the same scope
// (worker blob, or a Node vm context in the tests). Uses the engine's globals:
// Hand, normalizeBig, bigBigAdd, bigTimes, and the card field constants.
const BalatroSearch = (() => {
  function choose(arr, k) {
    if (k === 0) return [[]];
    const out = [];
    for (let i = 0; i < arr.length; i++) {
      for (const rest of choose(arr.slice(i + 1), k - 1)) out.push([arr[i], ...rest]);
    }
    return out;
  }

  function permutations(arr) {
    if (arr.length <= 1) return [arr.slice()];
    const out = [];
    arr.forEach((x, i) => {
      for (const rest of permutations([...arr.slice(0, i), ...arr.slice(i + 1)])) out.push([x, ...rest]);
    });
    return out;
  }

  const PERMS = [0, 1, 2, 3, 4, 5].map(n => permutations([...Array(n).keys()]));

  // Engine scores are [mantissa, exponent, ...]; compare exponent first, as upstream does.
  function cmpBig(a, b) {
    if (a[1] !== b[1]) return a[1] - b[1];
    return a[0] - b[0];
  }

  // Upstream's tie-break: prefer plays that keep better cards in hand.
  function keptCardScore(cardsInHand) {
    let s = 0;
    for (const c of cardsInHand) {
      s += (c[EDITION] * 200 + c[ENHANCEMENT] * 20 + c[RANK]) * (c[CARD_DISABLED] ? 0 : 1);
    }
    return s;
  }

  // Ranking used everywhere: guaranteed (worst-case) score, then kept-card quality, then best case.
  function cmpPlay(a, b) {
    return cmpBig(a.worst, b.worst) || (a.kept - b.kept) || cmpBig(a.best, b.best);
  }

  function newHand(enc) {
    return new Hand({
      hands: enc.hands,
      TheFlint: enc.TheFlint,
      TheEye: enc.TheEye,
      PlasmaDeck: enc.PlasmaDeck,
      Observatory: enc.Observatory
    });
  }

  // Every subset of 1..5 cards, each in its best play order, for one fixed joker order.
  // Mirrors the inner loop of upstream worker.js run() so results match it exactly.
  function evaluateSubsets(enc, jokers) {
    const hand = newHand(enc);
    hand.jokers = jokers.map(a => a.slice());
    hand.compileJokers();
    hand.compileJokerOrder();

    const cards = enc.cards;
    const idx = [...cards.keys()];
    const results = [];

    for (let size = 1; size <= Math.min(5, cards.length); size++) {
      for (const subset of choose(idx, size)) {
        const tmpCards = cards.map(a => a.slice());
        hand.cards = subset.map(i => cards[i]);
        hand.cardsInHand = tmpCards.slice();
        for (let j = subset.length - 1; j >= 0; j--) hand.cardsInHand.splice(subset[j], 1);

        const inHand = hand.cardsInHand.slice();
        const played = hand.cards.slice();
        hand.actualCardsInHand = inHand.slice();
        hand.compileCards();
        const handType = hand.typeOfHand;
        const kept = keptCardScore(inHand);

        let top = null;
        for (const perm of PERMS[played.length]) {
          hand.cards = perm.map(p => played[p]);
          hand.cardsInHand = inHand.slice();
          const worst = hand.simulateWorstHand();
          if (!top || cmpBig(worst, top.worst) > 0) {
            top = { worst, order: perm.map(p => subset[p]) };
          }
        }
        // Best case is only needed to break ties, so compute it once per subset.
        hand.cards = top.order.map(i => cards[i]);
        hand.cardsInHand = inHand.slice();
        const best = hand.simulateBestHand();
        results.push({ subset, order: top.order, handType, worst: top.worst, best, kept });
      }
    }
    return results;
  }

  // Full detail for one play: score range, expected values, chips x mult, hand type.
  function detailPlay(enc, jokers, order, { samples = 10001 } = {}) {
    const hand = newHand(enc);
    const cards = enc.cards;
    const playedSet = new Set(order);
    hand.jokers = jokers.map(a => a.slice());
    hand.cards = order.map(i => cards[i]);
    hand.cardsInHand = cards.filter((_, i) => !playedSet.has(i)).map(a => a.slice());
    hand.compileAll();

    const high = hand.simulateBestHand();
    const low = hand.simulateWorstHand();
    const highN = normalizeBig(high);
    const lowN = normalizeBig(low);
    let mean = highN;
    let median = highN;

    if (highN[0] !== lowN[0] || highN[1] !== lowN[1]) {
      const runs = [];
      let sum = [0, 0];
      for (let i = 0; i < samples; i++) {
        const s = hand.simulateRandomHand();
        runs.push(s);
        sum = bigBigAdd(s, sum);
      }
      mean = normalizeBig(bigTimes(1 / samples, sum));
      runs.sort(cmpBig);
      median = normalizeBig(runs[Math.floor(samples / 2)]);
    }

    return {
      order,
      handType: hand.typeOfHand,
      high: [highN[0], highN[1]],
      low: [lowN[0], lowN[1]],
      chips: high[2],
      mult: high[3],
      mean: [mean[0], mean[1]],
      median: [median[0], median[1]],
      compiledValues: hand.compiledValues
    };
  }

  // Ranked plays for the current joker order. byHandType keeps only the best play of each hand type,
  // which is what the "top plays" list shows (Flush vs Full House, not five versions of the same Pair).
  function bestPlays(enc, { topN = 5, byHandType = true, samples } = {}) {
    if (!enc.cards.length) return [];
    const ranked = evaluateSubsets(enc, enc.jokers).sort((a, b) => cmpPlay(b, a));
    const picked = [];
    const seen = new Set();
    for (const r of ranked) {
      if (byHandType && seen.has(r.handType)) continue;
      seen.add(r.handType);
      picked.push(r);
      if (picked.length >= topN) break;
    }
    return picked.map(r => ({ ...detailPlay(enc, enc.jokers, r.order, { samples }), worst: r.worst }));
  }

  // Best joker order among the given orders (arrays of indices into enc.jokers), scored by each
  // order's best play. Ties keep the earlier order, so pass the current order first.
  function bestJokerOrder(enc, orders) {
    let top = null;
    for (const order of orders) {
      const jokers = order.map(i => enc.jokers[i]);
      const plays = evaluateSubsets(enc, jokers);
      let best = plays[0];
      for (const p of plays) if (cmpPlay(p, best) > 0) best = p;
      if (!top || cmpPlay(best, top.play) > 0) top = { order, play: best };
    }
    return top;
  }

  return { choose, permutations, cmpBig, cmpPlay, evaluateSubsets, detailPlay, bestPlays, bestJokerOrder };
})();

if (typeof module !== 'undefined') module.exports = BalatroSearch;

/** CHANGELOG
 * v1.0 (2026-10-20): Initial search: subset and play-order search, ranked plays by hand type, joker-order search.
 */
