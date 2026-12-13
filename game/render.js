// HIVELEDGER render: four screenshot scenes and the playable screens share
// the same components. Frame 0 is the payoff climax, never a title screen:
// giant hive, giant bear, and the priced decision as the largest headline.
import { meadow, giantHive, bear, wasp, bee, honeyJar, panel, text, wrap, rr, grain, INK } from './art.js';
import { COUNTS } from './data.js';

export const W = 1280, H = 800;
const GOLD = '#b96a00', RED = '#b3271e', GREEN = '#2e6b22', CREAM = 'rgba(255,250,230,0.95)';

function topBar(g, s) {
  panel(g, 16, 14, 1248, 52, 'rgba(58,42,18,0.92)', '#ffb52e');
  text(g, 'HIVELEDGER', 34, 50, 30, '#ffd23e');
  text(g, s.room, 268, 50, 21, '#fff3c4');
  text(g, `HIVE ${s.hiveHp}/${s.hiveMax}`, 700, 50, 21, '#b8f0a0');
  text(g, `BANKED ${s.banked}`, 872, 50, 21, '#ffd23e');
  text(g, `TURN ${s.turn} · ROOM ${s.roomNo}/21`, 1036, 50, 21, '#fff3c4');
}
function resourceRail(g, s) {
  panel(g, 16, 588, 196, 196);
  text(g, 'NECTAR', 34, 622, 19, GOLD);
  for (let i = 0; i < s.nectarMax; i++) {
    g.fillStyle = i < s.nectar ? '#ffb52e' : 'rgba(160,130,80,0.35)';
    g.beginPath(); g.arc(52 + i * 44, 652, 17, 0, 7); g.fill();
    g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
  }
  text(g, `${s.nectar}/${s.nectarMax} energy`, 34, 694, 18);
  text(g, `DECK ${s.deck}`, 34, 726, 20, GREEN);
  text(g, `DISCARD ${s.discard}`, 34, 754, 20, '#7a5a20');
  text(g, `HAND ${s.hand.length} · TOTAL ${s.deck + s.discard + s.hand.length}`, 34, 780, 16);
}
function card(g, c, x, y, w, h, mode) {
  g.save(); g.shadowColor = 'rgba(60,40,5,0.4)'; g.shadowOffsetX = 4; g.shadowOffsetY = 6;
  rr(g, x, y, w, h, 14); g.fillStyle = '#fff8e2'; g.fill(); g.restore();
  rr(g, x, y, w, h, 14); g.strokeStyle = mode === 'sting' ? RED : GREEN; g.lineWidth = 4; g.stroke();
  rr(g, x, y, w, 44, 14); g.fillStyle = mode === 'sting' ? '#f6c9c4' : '#cdeeb8'; g.fill();
  g.fillStyle = '#ffb52e'; g.beginPath(); g.arc(x + 26, y + 22, 17, 0, 7); g.fill();
  g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
  text(g, String(c.cost), x + 26, y + 30, 22, INK, 'center');
  wrap(g, c.name.toUpperCase(), x + 48, y + 20, w - 54, 15, 17, INK, 'left', 900);
  bee(g, x + w / 2, y + 82, 1.15);
  text(g, `STING ${c.sting} · dies`, x + w / 2, y + 128, 19, RED, 'center', 900);
  text(g, `KEEP +${c.honey} honey`, x + w / 2, y + 152, 19, GREEN, 'center', 900);
  wrap(g, c.rider, x + w / 2, y + 174, w - 20, 15, 18, '#6a4d18', 'center', 700);
  const label = mode === 'sting' ? 'STING NOW' : 'KEEP THE BEE';
  rr(g, x + 12, y + h - 36, w - 24, 27, 9);
  g.fillStyle = mode === 'sting' ? RED : GREEN; g.fill();
  text(g, label, x + w / 2, y + h - 16, 16, '#fff', 'center', 900);
}
function handRow(g, s, modes) {
  const w = 152, h = 196, gap = 10, x0 = 228, y = 588;
  s.hand.forEach((c, i) => card(g, c, x0 + i * (w + gap), y, w, h, modes[i]));
}
function intentPanel(g, x, y, w, lines, title) {
  panel(g, x, y, w, 52 + lines.length * 34, 'rgba(255,238,224,0.96)', RED);
  text(g, title, x + 18, y + 36, 22, RED);
  lines.forEach((ln, i) => text(g, ln, x + 18, y + 72 + i * 34, 19));
}
function footer(g, s) {
  text(g, s, W / 2, 792, 15, 'rgba(255,250,230,0.95)', 'center', 700);
}

// FRAME 0 — the bank-or-bear climax. Honey 24 = 19 in comb + 5 kept bees x1.
export function shot0(g, s) {
  meadow(g, W, H);
  giantHive(g, 408, 238, 1.12);
  bear(g, 758, 386, 0.98);
  bee(g, 640, 300, 1.3); bee(g, 700, 252, 1.1, -1); bee(g, 596, 372, 1.0);
  topBar(g, s);
  panel(g, 16, 78, 806, 138, CREAM, GOLD);
  text(g, 'BANK 24 HONEY ×2 = 48', 40, 146, 62, GOLD, 'left', 900);
  text(g, 'BEFORE THE BEAR TAKES 8', 40, 196, 36, RED, 'left', 900);
  panel(g, 838, 78, 426, 138, 'rgba(255,238,224,0.96)', RED);
  text(g, 'BRAMBLE BEAR', 862, 114, 26, RED, 'left', 900);
  text(g, 'INTENT: STEALS 8 HONEY', 862, 148, 23, INK, 'left', 900);
  text(g, 'in 1 turn · HP 64/90 · armour 0', 862, 180, 19);
  text(g, 'Unbanked loss = 8 ×2 = 16 gold', 862, 206, 19, RED);
  // honey ledger, every number adds up on the frame
  panel(g, 16, 300, 300, 272);
  text(g, 'THE HONEY LEDGER', 36, 338, 23, GOLD, 'left', 900);
  const rows = [
    ['In the comb', '19'], ['5 kept bees ×1', '+5'], ['Loose honey', '24'],
    ['Bank rate', '×2'], ['BANK pays', '48'], ['Already banked', '36'],
    ['Ledger after bank', '84'],
  ];
  rows.forEach(([k, v], i) => {
    const y = 374 + i * 28, hot = i === 2 || i === 4 || i === 6;
    if (hot) { rr(g, 28, y - 21, 276, 27, 7); g.fillStyle = '#ffe9a8'; g.fill(); }
    text(g, k, 36, y, 19, INK, 'left', hot ? 900 : 700);
    text(g, v, 292, y, 21, hot ? GOLD : INK, 'right', 900);
  });
  // three threat -> counter -> cost lines
  panel(g, 838, 300, 426, 272);
  text(g, 'THREAT → COUNTER → COST', 862, 338, 22, RED, 'left', 900);
  const threats = [
    ['Bear steals 8 honey', 'BANK now', '1 nectar'],
    ['Wasp kills 2 kept bees', 'Sting it for 9', '1 bee dies'],
    ['Rain washes 6 honey', 'Bank before rain', '1 nectar'],
  ];
  threats.forEach(([a, b, c], i) => {
    const y = 378 + i * 64;
    text(g, a, 862, y, 20, INK, 'left', 900);
    text(g, `→ ${b}`, 862, y + 28, 19, GREEN, 'left', 800);
    text(g, c, 1240, y + 28, 19, GOLD, 'right', 900);
  });
  panel(g, 1066, 588, 198, 196, '#fff3c4', GOLD);
  honeyJar(g, 1112, 664, 0.95);
  text(g, 'BANK', 1206, 650, 34, GOLD, 'center', 900);
  text(g, '24 ×2 = 48', 1165, 712, 25, INK, 'center', 900);
  text(g, 'cost 1 nectar · need 8+', 1165, 742, 16, INK, 'center');
  text(g, 'nectar 3 → 2 after', 1165, 768, 16, GREEN, 'center', 800);
  resourceRail(g, s);
  handRow(g, s, ['keep', 'keep', 'keep', 'keep', 'keep']);
  panel(g, 300, 548, 680, 34, 'rgba(58,42,18,0.92)', '#ffb52e');
  text(g, 'STING NOW or KEEP THE BEE — a sting kills the bee, a kept bee makes honey', W / 2, 572, 18, '#ffd23e', 'center', 900);
  grain(g, W, H);
}

// FRAME 1 — wasp + rain: sting the hunter, keep the foragers, bank the rest.
// Honey 11 + kept 7 = 18, rain washes 6 -> 12, or bank 11 x2 = 22 first.
export function shot1(g, s) {
  meadow(g, W, H, { rain: true });
  giantHive(g, 372, 252, 0.92);
  wasp(g, 880, 330, 1.55);
  bee(g, 560, 300, 1.2); bee(g, 640, 380, 1.0, -1);
  topBar(g, s);
  panel(g, 16, 78, 820, 128, CREAM, GOLD);
  text(g, 'STING THE WASP. KEEP THE GOLD.', 40, 140, 41, GOLD, 'left', 900);
  text(g, 'Bank 11 ×2 = 22 before the rain washes 6', 40, 186, 28, RED, 'left', 900);
  intentPanel(g, 852, 78, 412, [
    'PAPER WASP kills 2 kept bees',
    'RAIN SQUALL washes 6 honey',
    'Wasp HP 38/52 · armour 2',
  ], 'TWO INTENTS, ONE TURN');
  panel(g, 16, 300, 330, 272);
  text(g, 'THIS TURN, PRICED', 36, 338, 23, GOLD, 'left', 900);
  const rows = [
    ['Sting Lancer 14 + Guard 9', '23 dmg'],
    ['Nectar spent', '2 + 1 = 3'],
    ['3 kept bees make', '+7 honey'],
    ['Honey 11 + 7', '18'],
    ['Rain washes', '−6 → 12'],
    ['Or BANK first: 11 ×2', '22 gold'],
    ['Wasp then kills', '2 kept bees'],
  ];
  rows.forEach(([k, v], i) => {
    const y = 374 + i * 28;
    text(g, k, 36, y, 18, INK, 'left', 700);
    text(g, v, 326, y, 19, i === 5 ? GOLD : INK, 'right', 900);
  });
  panel(g, 1006, 300, 258, 272, 'rgba(255,238,224,0.96)', RED);
  text(g, 'WHY NOT STING ALL?', 1026, 338, 21, RED, 'left', 900);
  wrap(g, 'Five stings cost 8 nectar. You have 3. Every bee you spend is honey you never make — and a card gone for the run.', 1026, 374, 220, 19, 26);
  text(g, 'Sting sum 47 · keep sum +10', 1026, 540, 17, GOLD, 'left', 900);
  panel(g, 1066, 588, 198, 196, '#fff3c4', GOLD);
  honeyJar(g, 1112, 664, 0.95);
  text(g, 'BANK', 1206, 650, 34, GOLD, 'center', 900);
  text(g, '11 ×2 = 22', 1165, 712, 25, INK, 'center', 900);
  text(g, 'cost 1 nectar · need 8+', 1165, 742, 16, INK, 'center');
  text(g, 'rain then washes 0', 1165, 768, 16, GREEN, 'center', 800);
  resourceRail(g, s);
  handRow(g, s, ['sting', 'keep', 'sting', 'keep', 'keep']);
  panel(g, 330, 548, 620, 34, 'rgba(58,42,18,0.92)', '#ffb52e');
  text(g, 'Red = sting now and die · Green = keep the bee and make honey', W / 2, 572, 18, '#ffd23e', 'center', 900);
  grain(g, W, H);
}

// FRAME 2 — the meadow map: named rooms, bee trail, giant hive, boss den,
// plus the draft of 3 bees and the charms already kept.
export function shot2(g, s, rooms, draft) {
  meadow(g, W, H);
  topBar(g, s);
  panel(g, 16, 78, 850, 104, CREAM, GOLD);
  text(g, 'THE MEADOW ROAD — 21 ROOMS, ONE BEAR DEN', 40, 130, 32, GOLD, 'left', 900);
  text(g, `${COUNTS.rooms} rooms · ${COUNTS.bosses} bosses · the hive travels with you`, 40, 164, 21);
  panel(g, 882, 78, 382, 104);
  text(g, 'CHARMS KEPT', 906, 112, 20, GOLD, 'left', 900);
  text(g, 'Wax Seal · Bear Bell', 906, 142, 20, INK, 'left', 800);
  text(g, 'Double Cell · Dew Cup', 906, 168, 20, INK, 'left', 800);
  // winding road of named rooms
  const nodes = rooms.slice(0, 12);
  const pos = nodes.map((r, i) => [90 + i * 68, 356 + Math.sin(i * 1.15) * 48 + (i % 2) * 22]);
  g.strokeStyle = 'rgba(255,248,220,0.95)'; g.lineWidth = 13; g.lineCap = 'round';
  g.setLineDash([2, 20]); g.beginPath();
  pos.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
  g.setLineDash([]);
  nodes.forEach((r, i) => {
    const [x, y] = pos[i], done = i < 5, here = i === 5;
    g.fillStyle = 'rgba(60,40,10,0.3)';
    g.beginPath(); g.ellipse(x - 4, y + 26, 34, 9, 0, 0, 7); g.fill();
    g.fillStyle = done ? '#8fce6a' : here ? '#ffd23e' : '#fff8e2';
    g.beginPath(); g.arc(x, y, here ? 34 : 27, 0, 7); g.fill();
    g.strokeStyle = INK; g.lineWidth = 3.5; g.stroke();
    text(g, r.kind === 'boss' ? 'BOSS' : r.kind.toUpperCase().slice(0, 5), x, y + 6, 14, INK, 'center', 900);
    wrap(g, r.name, x, y + (i % 2 ? 58 : -44), 118, 15, 17, '#274d16', 'center', 900);
  });
  giantHive(g, pos[5][0] + 6, pos[5][1] - 112, 0.26);
  bear(g, 1168, 356, 0.72);
  panel(g, 1006, 470, 258, 104, 'rgba(255,238,224,0.96)', RED);
  text(g, 'BEAR DEN — BOSS', 1026, 506, 21, RED, 'left', 900);
  text(g, 'Bramble Bear, King of', 1026, 534, 18);
  text(g, 'the Hollow · steals 12', 1026, 558, 18);
  panel(g, 16, 492, 560, 36, 'rgba(58,42,18,0.92)', '#ffb52e');
  text(g, 'DRAFT: CHOOSE 1 BEE FOR THE DECK (25 → 26)', 34, 518, 21, '#ffd23e', 'left', 900);
  draft.forEach((c, i) => card(g, c, 40 + i * 300, 536, 272, 240, i === 1 ? 'keep' : 'sting'));
  panel(g, 940, 588, 324, 196);
  text(g, 'RUN LEDGER', 964, 626, 22, GOLD, 'left', 900);
  [['Banked gold', '36'], ['Loose honey', '24'], ['Deck of bees', '25'],
   ['Rooms cleared', '5 / 21'], ['Hive', '52/60']].forEach(([k, v], i) => {
    text(g, k, 964, 660 + i * 26, 19);
    text(g, v, 1240, 660 + i * 26, 20, GOLD, 'right', 900);
  });
  grain(g, W, H);
}

// FRAME 3 — trophy ledger. Lines: 412+18+350+210+88+75+200 = 1353.
export function shot3(g, s) {
  meadow(g, W, H);
  giantHive(g, 330, 210, 1.18);
  honeyJar(g, 620, 520, 1.7); honeyJar(g, 720, 556, 1.25);
  bee(g, 560, 300, 1.4); bee(g, 660, 240, 1.15, -1); bee(g, 500, 420, 1.1);
  topBar(g, s);
  panel(g, 16, 78, 900, 128, CREAM, GOLD);
  text(g, 'THE HIVE KEEPS ITS GOLD', 40, 146, 54, GOLD, 'left', 900);
  text(g, 'The bear goes home hungry. Every line below is earned.', 40, 188, 23);
  panel(g, 782, 228, 482, 380);
  text(g, 'FINAL LEDGER', 812, 272, 27, GOLD, 'left', 900);
  const lines = [
    ['Banked honey (ledger gold)', '412'], ['Loose honey in comb', '18'],
    ['14 foes driven off ×25', '350'], ['21 rooms cleared ×10', '210'],
    ['Hive standing 44 ×2', '88'], ['5 charms kept ×15', '75'],
    ['Boss road complete', '200'],
  ];
  lines.forEach(([k, v], i) => {
    const y = 314 + i * 34;
    text(g, k, 812, y, 20);
    text(g, v, 1234, y, 22, INK, 'right', 900);
  });
  g.strokeStyle = GOLD; g.lineWidth = 4;
  g.beginPath(); g.moveTo(812, 556); g.lineTo(1234, 556); g.stroke();
  text(g, 'SCORE', 812, 598, 30, GOLD, 'left', 900);
  text(g, '1,353', 1234, 602, 48, GOLD, 'right', 900);
  panel(g, 16, 620, 806, 164, 'rgba(58,42,18,0.92)', '#ffb52e');
  text(g, `${COUNTS.bees} bee cards · ${COUNTS.foes} foes · ${COUNTS.bosses} bosses · ${COUNTS.rooms} rooms · ${COUNTS.charms} charms`, 40, 668, 24, '#ffd23e', 'left', 900);
  text(g, 'STING NOW or KEEP THE BEE — bank honey at double before the bear takes it.', 40, 708, 22, '#fff3c4');
  text(g, 'Keyboard + mouse · click a bee to sting · B banks · Space ends the turn', 40, 744, 19, '#b8f0a0');
  grain(g, W, H);
}

// Playable screens (live game): same world, state-driven.
export function drawLive(g, run, ui) {
  meadow(g, W, H, { rain: run.foe && run.foe.intent === 'wash' });
  const s = {
    room: run.currentRoom ? run.currentRoom.name : 'The Meadow Road',
    hiveHp: run.hiveHp, hiveMax: run.hiveMax, banked: run.banked,
    turn: run.turn, roomNo: Math.min(21, run.roomIndex + 1),
    nectar: run.nectar, nectarMax: run.nectarMax,
    deck: run.draw.length, discard: run.discard.length, hand: run.hand,
  };
  topBar(g, s);
  if (run.screen === 'fight' && run.foe) {
    giantHive(g, 330, 240, 0.98);
    if (run.foe.intent === 'hunt') wasp(g, 920, 340, 1.4); else bear(g, 980, 356, 1.05);
    panel(g, 16, 78, 700, 104, CREAM, GOLD);
    text(g, run.honey >= 8 ? `BANK ${run.honey} HONEY ×2 = ${run.honey * 2}` : `HONEY ${run.honey} — KEEP BEES TO REACH 8`, 40, 140, 40, GOLD, 'left', 900);
    text(g, 'Click a bee to STING (it dies) · kept bees make honey', 40, 172, 20);
    intentPanel(g, 852, 78, 412, [
      `${run.foe.name}`, `INTENT: ${run.foe.intent.toUpperCase()} ${ui.intentAmount}`,
      `HP ${Math.max(0, run.foe.hp)}/${run.foe.maxHp} · armour ${run.foe.armour}`,
    ], 'FOE INTENT');
    panel(g, 1066, 588, 198, 196, '#fff3c4', GOLD);
    text(g, 'BANK [B]', 1165, 650, 30, GOLD, 'center', 900);
    text(g, run.honey >= 8 ? `${run.honey} ×2 = ${run.honey * 2}` : `need 8, have ${run.honey}`, 1165, 700, 22, INK, 'center', 900);
    text(g, 'END TURN [Space]', 1165, 752, 19, RED, 'center', 900);
    resourceRail(g, s);
    handRow(g, s, run.hand.map(() => 'keep'));
  } else if (run.screen === 'map') {
    panel(g, 16, 78, 900, 104, CREAM, GOLD);
    text(g, 'CHOOSE THE NEXT ROOM', 40, 140, 44, GOLD, 'left', 900);
    text(g, 'Click a room, or press 1-4. The Bear Den ends the meadow.', 40, 172, 20);
    ui.choices.forEach((r, i) => {
      const x = 60 + i * 300;
      panel(g, x, 300, 268, 220, i === 0 ? '#fff3c4' : CREAM, GOLD);
      text(g, `${i + 1}`, x + 30, 352, 34, GOLD, 'left', 900);
      wrap(g, r.name, x + 30, 404, 210, 27, 32, INK, 'left', 900);
      text(g, r.kind.toUpperCase(), x + 30, 478, 22, RED, 'left', 900);
    });
    giantHive(g, 640, 560, 0.5);
  } else if (run.screen === 'draft' || run.screen === 'shop') {
    panel(g, 16, 78, 900, 104, CREAM, GOLD);
    text(g, run.screen === 'draft' ? 'DRAFT: CHOOSE 1 BEE' : 'MARIGOLD MARKET: CHARM FOR 20', 40, 140, 42, GOLD, 'left', 900);
    text(g, `Deck ${run.deck.length} bees · banked ${run.banked} gold · click or press 1-3`, 40, 172, 20);
    run.draft.forEach((c, i) => card(g, c, 90 + i * 380, 260, 320, 330, 'keep'));
  } else if (run.screen === 'rest' || run.screen === 'event') {
    giantHive(g, 640, 220, 1.1);
    panel(g, 290, 560, 700, 170, CREAM, GOLD);
    text(g, run.screen === 'rest' ? "QUEEN'S REST — HIVE +18" : 'WILD COMB: +10 HONEY, HIVE −6?', 640, 626, 34, GOLD, 'center', 900);
    text(g, run.screen === 'rest' ? 'Press Space to walk on.' : 'Press Y to raid, N to tend the queen (+8 hive).', 640, 676, 22, INK, 'center');
  } else if (run.screen === 'end') {
    giantHive(g, 360, 220, 1.1);
    panel(g, 700, 200, 520, 420, CREAM, GOLD);
    text(g, run.won ? 'THE HIVE KEEPS ITS GOLD' : 'THE COMB FALLS SILENT', 740, 262, 34, GOLD, 'left', 900);
    if (run.score) {
      run.score.lines.forEach(([k, v], i) => {
        text(g, k, 740, 314 + i * 34, 20);
        text(g, String(v), 1180, 314 + i * 34, 22, INK, 'right', 900);
      });
      text(g, `SCORE ${run.score.total}`, 740, 590, 40, GOLD, 'left', 900);
    }
    text(g, 'Press R for a new run.', 740, 640, 20);
  }
  const last = run.log[run.log.length - 1] || '';
  panel(g, 16, 752, 1248, 36, 'rgba(58,42,18,0.88)', '#ffb52e');
  text(g, last, 34, 777, 18, '#fff3c4');
  grain(g, W, H, 500);
}
