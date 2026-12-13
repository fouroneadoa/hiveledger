// HIVELEDGER main: input, screen flow, and the four screenshot scenes.
// ?shot=0..3 renders a fixed priced-decision moment from real card data.
import { BEE_CARDS, ROOMS } from './data.js';
import { newRun, enterRoom, mapRooms, sting, bank, endTurn, takeDraft, buyCharm, eventChoice, foeIntent, finishRun } from './engine.js';
import { shot0, shot1, shot2, shot3, drawLive, W, H } from './render.js';

const canvas = document.getElementById('game');
canvas.width = W; canvas.height = H;
const g = canvas.getContext('2d');
const byId = id => BEE_CARDS.find(c => c.id === id);
const params = new URLSearchParams(location.search);

// Screenshot states: hand-picked bees so every printed number adds up.
// Shot 0: 5 Workers kept, honey 1 each: 19 comb + 5 = 24, bank x2 = 48.
function shotState(n) {
  const base = { hiveHp: 52, hiveMax: 60, banked: 36, turn: 4, roomNo: 6, nectar: 3, nectarMax: 3 };
  if (n === 0) return { ...base, room: 'The Old Oak Comb · First Meadow', deck: 14, discard: 6,
    hand: ['amber-worker', 'clover-worker', 'poppy-worker', 'ivy-worker', 'marigold-worker'].map(byId) };
  if (n === 1) return { ...base, room: 'Sunflower Gate · rain coming', turn: 3, roomNo: 4, deck: 11, discard: 9,
    hand: ['nettle-lancer', 'dandelion-forager', 'amber-guard', 'quince-forager', 'lavender-guard'].map(byId) };
  if (n === 2) return { ...base, room: 'The Meadow Road', deck: 25, discard: 0, hand: [] };
  return { ...base, room: 'Last Flower Field · run complete', hiveHp: 44, banked: 412, turn: 31, roomNo: 21, deck: 26, discard: 0, hand: [] };
}

if (params.has('shot')) {
  const n = Number(params.get('shot')) || 0;
  const s = shotState(n);
  if (n === 0) shot0(g, s);
  else if (n === 1) shot1(g, s);
  else if (n === 2) shot2(g, s, ROOMS.slice(0, 12),
    ['goldenrod-lancer', 'lavender-forager', 'bramble-guard'].map(byId));
  else shot3(g, s);
  document.title = `HIVELEDGER shot ${n}`;
} else {
  let run = newRun(Number(params.get('seed')) || 7);
  const choices = () => {
    const rooms = mapRooms(run);
    const i = Math.min(run.roomIndex, rooms.length - 1);
    return [rooms[i], rooms[Math.min(i + 1, rooms.length - 1)],
      rooms[Math.min(i + 2, rooms.length - 1)], rooms[18]].filter((r, j, a) => a.indexOf(r) === j);
  };
  const draw = () => drawLive(g, run, {
    choices: choices(),
    intentAmount: run.foe ? foeIntent(run).amount : 0,
  });
  const pickRoom = i => {
    const room = choices()[i]; if (!room) return;
    run.roomIndex = Math.max(run.roomIndex, room.depth + 1);
    enterRoom(run, room); draw();
  };
  canvas.addEventListener('click', e => {
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height;
    if (run.screen === 'fight') {
      if (x > 1066 && y > 588 && y < 700) bank(run);
      else if (x > 1066 && y >= 700) endTurn(run);
      else {
        const i = Math.floor((x - 228) / 186);
        if (y > 588 && i >= 0 && i < run.hand.length) sting(run, i);
      }
    } else if (run.screen === 'map') pickRoom(Math.floor((x - 60) / 300));
    else if (run.screen === 'draft') takeDraft(run, Math.floor((x - 90) / 380));
    else if (run.screen === 'shop') buyCharm(run, 0);
    else if (run.screen === 'rest') run.screen = 'map';
    else if (run.screen === 'event') eventChoice(run, x < W / 2);
    draw();
  });
  addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    if (run.screen === 'fight') {
      if (k === 'b') bank(run);
      else if (k === ' ') { e.preventDefault(); endTurn(run); }
      else if (k >= '1' && k <= '9') sting(run, Number(k) - 1);
    } else if (run.screen === 'map' && k >= '1' && k <= '4') pickRoom(Number(k) - 1);
    else if (run.screen === 'draft' && k >= '1' && k <= '3') takeDraft(run, Number(k) - 1);
    else if (run.screen === 'shop') buyCharm(run, 0);
    else if (run.screen === 'rest' && k === ' ') run.screen = 'map';
    else if (run.screen === 'event') eventChoice(run, k === 'y');
    else if (run.screen === 'end' && k === 'r') run = newRun((Math.random() * 99999) | 0);
    draw();
  });
  draw();
}
