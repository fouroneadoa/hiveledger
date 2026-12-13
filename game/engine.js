// HIVELEDGER engine: the sting / keep / bank decision and everything around it.
// Pure state transitions, no rendering: the bot and the audit drive this file.
import { BEE_CARDS, FOES, BOSSES, ROOMS, CHARMS } from './data.js';

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
const shuffle = (a, rng) => { for (let i = a.length - 1; i > 0; i--) { const j = (rng() * (i + 1)) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };

export function newRun(seed = 7) {
  const rng = makeRng(seed);
  const starter = ['amber-worker', 'clover-worker', 'poppy-guard', 'ivy-guard',
    'dandelion-forager', 'marigold-worker', 'fennel-worker', 'lavender-guard',
    'quince-forager', 'nettle-lancer'];
  const deck = starter.map(id => BEE_CARDS.find(c => c.id === id));
  return {
    seed, rng, screen: 'map', roomIndex: 0, meadow: 0,
    hiveHp: 60, hiveMax: 60, honey: 0, banked: 0, nectar: 3, nectarMax: 3,
    deck, draw: [], hand: [], discard: [], dead: [], charms: [],
    foe: null, turn: 1, log: ['The meadow is bright. The ledger is open.'],
    draft: [], kills: 0, bankedTotal: 0, stings: 0, kept: 0, roomsCleared: 0,
    over: false, won: false, score: null,
  };
}

export function mapRooms(run) {
  // One meadow road: 21 named rooms, branching choices, boss at the Bear Den.
  return ROOMS.filter(r => r.meadow === ['First Meadow', 'Second Meadow', 'Third Meadow'][run.meadow]);
}

export function enterRoom(run, room) {
  run.currentRoom = room;
  if (room.kind === 'rest') { run.hiveHp = Math.min(run.hiveMax, run.hiveHp + 18); run.screen = 'rest'; return run; }
  if (room.kind === 'shop') { run.screen = 'shop'; run.draft = draftChoices(run, 3); return run; }
  if (room.kind === 'event') { run.screen = 'event'; return run; }
  const pool = room.kind === 'boss' ? BOSSES : FOES.filter(f => f.tier <= run.meadow + 1);
  const base = pool[(run.rng() * pool.length) | 0];
  const scale = room.kind === 'elite' ? 1.5 : 1;
  run.foe = { ...base, hp: Math.round(base.hp * scale), maxHp: Math.round(base.hp * scale), armour: 0 };
  startFight(run);
  return run;
}

export function startFight(run) {
  run.screen = 'fight'; run.turn = 1; run.honey = run.charms.includes('Dew Cup') ? 4 : run.honey;
  run.draw = shuffle([...run.deck], run.rng); run.hand = []; run.discard = []; run.dead = [];
  run.nectar = run.nectarMax;
  drawBees(run, 5);
  run.log.push(`${run.foe.name} appears. Intent: ${run.foe.intent}.`);
  return run;
}

export function drawBees(run, n) {
  for (let i = 0; i < n; i++) {
    if (!run.draw.length) { run.draw = shuffle(run.discard, run.rng); run.discard = []; }
    if (run.draw.length) run.hand.push(run.draw.pop());
  }
  return run;
}

// STING: play a bee, it deals its sting, then it dies and leaves the deck cycle.
export function sting(run, handIndex) {
  const card = run.hand[handIndex];
  if (!card || !run.foe || run.nectar < card.cost) return false;
  run.nectar -= card.cost;
  run.hand.splice(handIndex, 1);
  const dmg = Math.max(0, card.sting - (card.rider === 'pierce armour' ? 0 : run.foe.armour));
  run.foe.hp -= dmg; run.stings++;
  run.dead.push(card);
  run.log.push(`${card.name} stings for ${dmg} and dies. A bee spent, a line closed.`);
  if (run.foe.hp <= 0) winFight(run);
  return true;
}

// KEEP is implicit: bees still in hand at end of turn fly home and make honey.
export function keptHoney(run) { return run.hand.reduce((s, c) => s + c.honey, 0); }

// BANK: 1 nectar, needs 8+ loose honey, pays double into the ledger (x3 with
// The Whole Ledger at 24+). Banked honey can never be stolen or washed.
export function bankRate(run) {
  return run.charms.includes('The Whole Ledger') && run.honey >= 24 ? 3 : 2;
}
export function canBank(run) {
  const threshold = run.charms.includes('Double Cell') ? 6 : 8;
  return run.honey >= threshold && run.nectar >= 1 && !run.over;
}
export function bank(run) {
  if (!canBank(run)) return 0;
  const paid = run.honey * bankRate(run);
  run.nectar -= 1; run.banked += paid; run.bankedTotal += paid;
  run.log.push(`BANKED ${run.honey} honey x${bankRate(run)} = ${paid}. The ledger keeps its gold.`);
  run.honey = 0;
  return paid;
}

export function foeIntent(run) {
  const f = run.foe; if (!f) return null;
  const amount = f.intent === 'hunt' ? Math.min(2, Math.max(1, Math.round(f.power / 3)))
    : f.intent === 'daze' ? run.hand.length : f.power;
  return { kind: f.intent, amount, name: f.name };
}

export function endTurn(run) {
  if (!run.foe || run.over) return run;
  const made = keptHoney(run);
  run.honey += made; run.kept += run.hand.length;
  run.log.push(`${run.hand.length} kept bees fly home: +${made} honey (now ${run.honey}).`);
  const intent = foeIntent(run);
  if (intent.kind === 'steal') {
    const took = Math.min(run.honey, intent.amount);
    run.honey -= took; run.log.push(`${run.foe.name} steals ${took} honey. Bank sooner.`);
  } else if (intent.kind === 'wash') {
    const washed = Math.min(run.honey, intent.amount);
    run.honey -= washed; run.log.push(`${run.foe.name} washes away ${washed} honey.`);
  } else if (intent.kind === 'hunt') {
    const killed = run.hand.splice(0, intent.amount);
    run.dead.push(...killed);
    run.log.push(`${run.foe.name} kills ${killed.length} kept bees: ${killed.map(c => c.name).join(', ') || 'none'}.`);
  } else if (intent.kind === 'bite') {
    run.hiveHp -= intent.amount;
    run.log.push(`${run.foe.name} bites the hive for ${intent.amount}. Hive ${run.hiveHp}/${run.hiveMax}.`);
  } else if (intent.kind === 'daze') {
    run.honey -= made; run.log.push(`Smoke dazes the kept bees: the ${made} honey never lands.`);
  } else if (intent.kind === 'armour') {
    run.foe.armour += 3; run.hiveHp -= Math.max(1, intent.amount - 4);
    run.log.push(`${run.foe.name} armours to ${run.foe.armour} and bites the hive.`);
  }
  run.discard.push(...run.hand); run.hand = [];
  if (run.hiveHp <= 0) { run.over = true; run.won = false; run.screen = 'end'; return run; }
  run.turn++; run.nectar = run.nectarMax; drawBees(run, 5);
  if (!run.hand.length && !run.draw.length) { run.over = true; run.won = false; run.screen = 'end'; }
  return run;
}

export function winFight(run) {
  run.kills++; run.roomsCleared++;
  run.log.push(`${run.foe.name} flees the meadow. Draft a new bee.`);
  const wasBoss = !!run.foe.boss;
  run.foe = null;
  if (wasBoss && run.meadow >= 2) { finishRun(run, true); return run; }
  if (wasBoss) run.meadow++;
  run.draft = draftChoices(run, 3);
  run.screen = 'draft';
  return run;
}

export function draftChoices(run, n) {
  const pool = shuffle([...BEE_CARDS], run.rng);
  return pool.slice(0, n);
}
export function takeDraft(run, i) {
  const card = run.draft[i]; if (!card) return run;
  run.deck.push(card); run.draft = []; run.screen = 'map';
  run.log.push(`${card.name} joins the hive. Deck is now ${run.deck.length} bees.`);
  return run;
}
export function buyCharm(run, i) {
  const charm = CHARMS[(run.rng() * CHARMS.length) | 0];
  if (run.banked >= 20 && !run.charms.includes(charm.name)) {
    run.banked -= 20; run.charms.push(charm.name);
    run.log.push(`Bought ${charm.name} for 20 banked honey.`);
  }
  run.screen = 'map'; return run;
}
export function eventChoice(run, take) {
  if (take) { run.honey += 10; run.hiveHp -= 6; run.log.push('You raid the wild comb: +10 honey, hive -6.'); }
  else { run.hiveHp = Math.min(run.hiveMax, run.hiveHp + 8); run.log.push('You tend the queen: hive +8.'); }
  run.screen = 'map'; return run;
}

export function finishRun(run, won) {
  run.over = true; run.won = won; run.screen = 'end';
  const lines = [
    ['Banked honey (ledger gold)', run.bankedTotal],
    ['Loose honey left in comb', run.honey],
    ['Foes driven off x25', run.kills * 25],
    ['Rooms cleared x10', run.roomsCleared * 10],
    ['Hive standing (HP x2)', Math.max(0, run.hiveHp) * 2],
    ['Charms kept x15', run.charms.length * 15],
    [won ? 'Boss road complete bonus' : 'Run ended early', won ? 200 : 0],
  ];
  run.score = { lines, total: lines.reduce((s, [, v]) => s + v, 0) };
  return run;
}

// Greedy bot: bank when the bear threatens, sting hunters, keep the rest.
// Proves a full run is playable end to end without a human.
export function botPlayRun(seed = 7) {
  const run = newRun(seed);
  let guard = 0;
  while (!run.over && guard++ < 4000) {
    if (run.screen === 'map') {
      const rooms = mapRooms(run);
      const next = rooms[Math.min(run.roomIndex, rooms.length - 1)];
      run.roomIndex++;
      if (run.roomIndex > rooms.length) {
        if (run.meadow < 2) { run.roomIndex = 0; continue; }
        finishRun(run, true); break;
      }
      enterRoom(run, next);
    } else if (run.screen === 'fight') {
      let acted = true;
      while (acted && run.foe && !run.over) {
        acted = false;
        const intent = foeIntent(run);
        if (canBank(run) && (intent.kind === 'steal' || intent.kind === 'wash' || run.honey >= 16)) { bank(run); acted = true; continue; }
        const threat = intent.kind === 'hunt' || intent.kind === 'bite' || run.foe.hp <= 20
          || run.hand.length >= 5 || run.turn > 8;
        if (threat) {
          let best = -1, bestSting = 6;
          run.hand.forEach((c, i) => { if (c.cost <= run.nectar && c.sting > bestSting) { best = i; bestSting = c.sting; } });
          if (best >= 0) { sting(run, best); acted = true; }
        }
      }
      if (run.foe && !run.over) endTurn(run);
    } else if (run.screen === 'draft') takeDraft(run, 0);
    else if (run.screen === 'shop') buyCharm(run, 0);
    else if (run.screen === 'event') eventChoice(run, run.hiveHp > 25);
    else if (run.screen === 'rest') run.screen = 'map';
    else break;
  }
  if (!run.score) finishRun(run, run.won);
  return run;
}
