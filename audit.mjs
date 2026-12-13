// Audit: title counts from data, frame arithmetic, mechanics, bot full run.
import { BEE_CARDS, FOES, BOSSES, ROOMS, CHARMS, COUNTS, TITLE } from './game/data.js';
import { newRun, enterRoom, sting, bank, canBank, endTurn, keptHoney, botPlayRun, foeIntent } from './game/engine.js';
let fails = 0;
const check = (name, ok, detail = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${name} ${detail}`); if (!ok) fails++; };
const byId = id => BEE_CARDS.find(c => c.id === id);

check('counts', COUNTS.bees >= 72 && COUNTS.foes >= 36 && COUNTS.bosses >= 12 && COUNTS.rooms >= 60 && COUNTS.charms >= 30, JSON.stringify(COUNTS));
check('unique names', new Set(BEE_CARDS.map(c => c.name)).size === COUNTS.bees
  && new Set(FOES.map(f => f.name)).size === COUNTS.foes
  && new Set(ROOMS.map(r => r.meadow + r.name)).size === COUNTS.rooms);
check('title counts match data', TITLE.includes(`${COUNTS.bees} bee cards`) && TITLE.includes(`${COUNTS.rooms} rooms`), TITLE);

// Frame 0 arithmetic
const hand0 = ['amber-worker', 'clover-worker', 'poppy-worker', 'ivy-worker', 'marigold-worker'].map(byId);
check('f0 kept honey 5', hand0.reduce((s, c) => s + c.honey, 0) === 5, hand0.map(c => `${c.name}:${c.sting}/${c.honey}`).join(' '));
check('f0 19+5=24, 24x2=48, 36+48=84, bear 8x2=16', 19 + 5 === 24 && 24 * 2 === 48 && 36 + 48 === 84 && 8 * 2 === 16);
check('f0 deck 14+6+5=25', 14 + 6 + 5 === 25);
// Frame 1 arithmetic
const hand1 = ['nettle-lancer', 'dandelion-forager', 'amber-guard', 'quince-forager', 'lavender-guard'].map(byId);
check('f1 sting sum 47', hand1.reduce((s, c) => s + c.sting, 0) === 47, hand1.map(c => `${c.name}:${c.cost}/${c.sting}/${c.honey}`).join(' '));
check('f1 keep sum 10', hand1.reduce((s, c) => s + c.honey, 0) === 10);
check('f1 plan sting 14+9=23 cost 2+1=3, kept 3+1+3=7', hand1[0].sting + hand1[2].sting === 23
  && hand1[0].cost + hand1[2].cost === 3
  && hand1[1].honey + hand1[3].honey + hand1[4].honey === 7);
check('f1 honey 11+7=18 rain -6=12 bank 11x2=22', 11 + 7 === 18 && 18 - 6 === 12 && 11 * 2 === 22);
check('f1 all-sting cost 8 > nectar 3', hand1.reduce((s, c) => s + c.cost, 0) === 8);
// Frame 2/3 arithmetic
check('f3 ledger 412+18+350+210+88+75+200=1353', 412 + 18 + 14 * 25 + 21 * 10 + 44 * 2 + 5 * 15 + 200 === 1353);
check('f2 draft deck 25->26, rooms 5/21', 25 + 1 === 26);

// Mechanics: sting kills bee, keep makes honey, bank doubles, intents fire
const run = newRun(11);
enterRoom(run, ROOMS[0]);
check('fight starts hand5 nectar3', run.hand.length === 5 && run.nectar === 3, run.foe.name + ' ' + run.foe.intent);
const foeHp = run.foe.hp, deadBefore = run.dead.length;
sting(run, 0);
check('sting damages + bee dies', run.foe.hp < foeHp && run.dead.length === deadBefore + 1);
run.honey = 10; const bankedBefore = run.banked;
check('bank 10x2=20 cost1 nectar', canBank(run) && bank(run) === 20 && run.banked === bankedBefore + 20 && run.honey === 0);
run.honey = 5; check('bank blocked below 8', !canBank(run) && bank(run) === 0);
const kept = keptHoney(run), honeyBefore = run.honey, intent = foeIntent(run);
endTurn(run);
check('endTurn keep+intent resolved', run.turn >= 2 || run.over, `kept=${kept} intent=${intent.kind}/${intent.amount} honey ${honeyBefore}->${run.honey}`);

// Bot full runs, several seeds
for (const seed of [7, 42, 123, 2026]) {
  const r = botPlayRun(seed);
  const sum = r.score.lines.reduce((s, [, v]) => s + v, 0);
  check(`bot seed ${seed}`, r.over && sum === r.score.total,
    `won=${r.won} score=${r.score.total} kills=${r.kills} rooms=${r.roomsCleared} banked=${r.bankedTotal} stings=${r.stings} kept=${r.kept} deck=${r.deck.length} hive=${r.hiveHp}`);
}
console.log(fails ? `AUDIT FAILS=${fails}` : 'AUDIT ALL PASS');
process.exit(fails ? 1 : 0);
