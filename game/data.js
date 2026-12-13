// HIVELEDGER data: every named bee card, foe, boss, room and charm in the game.
// Counts shown in the title are audited from these tables, never typed by hand.

// 18 bee lines x 4 castes = 72 distinct named bee cards. A caste is a real
// evolution form: same line, different cost, sting, honey yield and rider.
const BEE_LINES = [
  ['Amber', 'gold'], ['Bramble', 'thorn'], ['Clover', 'green'], ['Dandelion', 'sun'],
  ['Emberwing', 'fire'], ['Fennel', 'herb'], ['Goldenrod', 'gold'], ['Honeydew', 'dew'],
  ['Ivy', 'vine'], ['Juniper', 'pine'], ['Knapweed', 'purple'], ['Lavender', 'purple'],
  ['Marigold', 'sun'], ['Nettle', 'thorn'], ['Oxlip', 'meadow'], ['Poppy', 'red'],
  ['Quince', 'orchard'], ['Rosemary', 'herb'],
];
const CASTES = [
  { caste: 'Worker', cost: 1, sting: 5, honey: 1, rider: 'draw 1 if kept' },
  { caste: 'Guard', cost: 1, sting: 8, honey: 1, rider: 'block 4 hive' },
  { caste: 'Forager', cost: 2, sting: 7, honey: 3, rider: '+1 nectar if kept' },
  { caste: 'Lancer', cost: 2, sting: 13, honey: 2, rider: 'pierce armour' },
];
export const BEE_CARDS = [];
BEE_LINES.forEach(([line, hue], li) => {
  CASTES.forEach((c, ci) => {
    BEE_CARDS.push({
      id: `${line.toLowerCase()}-${c.caste.toLowerCase()}`,
      name: `${line} ${c.caste}`, line, caste: c.caste, hue,
      cost: c.cost, sting: c.sting + ((li + ci) % 3), honey: c.honey,
      rider: c.rider, rarity: ci === 3 ? 'rare' : ci === 2 ? 'uncommon' : 'common',
      text: `STING ${c.sting + ((li + ci) % 3)} then dies · KEEP +${c.honey} honey · ${c.rider}`,
    });
  });
});

// 12 foe kinds x 3 named variants = 36 foes. Intent kinds drive the plan:
// steal honey, kill kept bees, wash honey away, bite the hive, armour up.
const FOE_KINDS = [
  ['Bramble Bear', 'steal', 'steals honey from the comb'],
  ['Paper Wasp', 'hunt', 'kills bees you keep'],
  ['Rain Squall', 'wash', 'washes loose honey away'],
  ['Honey Badger', 'bite', 'bites the hive itself'],
  ['Hornet Scout', 'hunt', 'kills bees you keep'],
  ['Wax Moth', 'steal', 'eats comb and honey'],
  ['Crab Spider', 'bite', 'ambushes from a flower'],
  ['Ant Column', 'steal', 'carries honey off in a line'],
  ['Frost Snap', 'wash', 'freezes loose honey solid'],
  ['Bee Wolf', 'hunt', 'hunts kept bees one by one'],
  ['Smoke Drift', 'daze', 'dazes bees: kept bees make no honey'],
  ['Hive Beetle', 'armour', 'armours up, then bites'],
];
const FOE_VARIANTS = [['Young', 0.8], ['', 1], ['Old', 1.35]];
export const FOES = [];
FOE_KINDS.forEach(([kind, intent, blurb], ki) => {
  FOE_VARIANTS.forEach(([pre, mul], vi) => {
    FOES.push({
      id: `${pre}${kind}`.toLowerCase().replace(/[^a-z]+/g, '-'),
      name: pre ? `${pre} ${kind}` : kind, kind, intent, blurb,
      hp: Math.round((26 + ki * 3) * mul), power: Math.round((5 + (ki % 5)) * mul),
      tier: vi + 1,
    });
  });
});

// 12 named bosses, one waits at the end of each meadow road.
export const BOSSES = [
  ['Bramble Bear, King of the Hollow', 'steal', 150, 12],
  ['The Paper Wasp Matriarch', 'hunt', 128, 4],
  ['Mother Rain over Sunflower Gate', 'wash', 140, 10],
  ['Old Honey Badger of the Quarry', 'bite', 168, 14],
  ['The Hornet Parliament', 'hunt', 136, 5],
  ['Wax Moth Empress', 'steal', 124, 11],
  ['Crab Spider of the White Poppy', 'bite', 132, 13],
  ['The Ant Column That Never Ends', 'steal', 146, 9],
  ['First Frost, Last Flower', 'wash', 138, 10],
  ['Bee Wolf of the Ditch', 'hunt', 144, 5],
  ['The Smoke That Remembers Fire', 'daze', 130, 6],
  ['Hive Beetle, Keeper of Wax', 'armour', 172, 12],
].map(([name, intent, hp, power], i) => ({ id: `boss-${i}`, name, intent, hp, power, boss: true }));

// 21 named places x 3 meadows = 63 rooms on the run map.
const PLACES = [
  'Clover Hollow', 'Sunflower Gate', 'Poppy Steps', 'The Old Oak Comb', 'Lavender Rows',
  'Quince Orchard', 'Ditch of Bee Wolves', 'Marigold Market', 'The Rain Barrel',
  'Nettle Corner', 'Goldenrod Ridge', 'Ivy Arch', 'The Hollow Log', 'Fennel Beds',
  'Knapweed Crossing', 'The Stone Apiary', 'Rosemary Wall', 'Dandelion Clock',
  'The Bear Den', 'Queen\'s Rest', 'Last Flower Field',
];
const MEADOWS = ['First Meadow', 'Second Meadow', 'Third Meadow'];
export const ROOMS = [];
MEADOWS.forEach((meadow, mi) => {
  PLACES.forEach((place, pi) => {
    const kind = pi === 18 ? 'boss' : pi === 19 ? 'rest' : pi === 7 ? 'shop'
      : pi % 5 === 3 ? 'event' : pi % 4 === 2 ? 'elite' : 'fight';
    ROOMS.push({ id: `room-${mi}-${pi}`, name: place, meadow, kind, depth: pi });
  });
});

// 30 charms: passive relics that bend the sting/keep/bank decision.
export const CHARMS = [
  ['Wax Seal', 'Banking pays x2 and costs no nectar once per fight'],
  ['Queen\'s Ledger', 'Kept bees make +1 honey every third turn'],
  ['Amber Comb', 'Loose honey cannot be washed below 4'],
  ['Thorn Crown', 'Stings deal +3 to bears'],
  ['Paper Shield', 'The first kept bee each turn cannot be hunted'],
  ['Rain Gutter', 'Rain washes half as much honey'],
  ['Double Cell', 'Bank threshold is 6 instead of 8'],
  ['Forager\'s Map', 'Draw 1 extra bee on turn 1'],
  ['Smoker\'s Glove', 'Smoke never dazes your bees'],
  ['Golden Stinger', 'Lancers sting twice, then die'],
  ['Clover Charm', 'Workers kept make 2 honey'],
  ['Bear Bell', 'Bears steal 3 less honey'],
  ['Wasp Mirror', 'Hunters kill one fewer bee'],
  ['Sun Jar', '+1 nectar on sunny turns'],
  ['Hive Heart', 'Hive heals 2 when you bank 16+'],
  ['Pollen Boots', 'Elite rooms offer 4 draft choices'],
  ['Honeycomb Vault', 'Banked honey scores +10% at run end'],
  ['Queen Cell', 'Once per run, a dead bee returns to hand'],
  ['Propolis Wall', 'Hive takes 2 less damage from bites'],
  ['Meadow Compass', 'See one room further on the map'],
  ['Dew Cup', 'Start each fight with 4 honey'],
  ['Sting Insurance', 'First sting each fight does not kill the bee'],
  ['Ledger Ink', 'Every 10 banked honey: draw a bee'],
  ['Wildflower Crown', 'Foragers kept also heal the hive 1'],
  ['Ant Fence', 'Ants steal nothing while you hold 3+ bees'],
  ['Frost Blanket', 'Frost washes nothing the turn you bank'],
  ['Bee Wolf Bane', 'Bee wolves hunt your weakest bee only'],
  ['Comb Ladder', 'Banking also draws 1 bee'],
  ['Last Flower', 'Boss fights: kept bees make double honey'],
  ['The Whole Ledger', 'Bank x3 when banking 24 or more'],
].map(([name, text], i) => ({ id: `charm-${i}`, name, text }));

export const STATUSES = ['Kept', 'Dazed', 'Armoured', 'Marked', 'Pollen-Drunk', 'Guarded'];
export const INTENTS = {
  steal: 'STEALS honey', hunt: 'KILLS kept bees', wash: 'WASHES honey away',
  bite: 'BITES the hive', daze: 'DAZES kept bees', armour: 'ARMS then bites',
};
export const COUNTS = {
  bees: BEE_CARDS.length, foes: FOES.length, bosses: BOSSES.length,
  rooms: ROOMS.length, charms: CHARMS.length, statuses: STATUSES.length,
};
export const TITLE = `HIVELEDGER — STING NOW or KEEP THE BEE: ${COUNTS.bees} bee cards, ${COUNTS.foes} foes, ${COUNTS.bosses} bosses, ${COUNTS.rooms} rooms, ${COUNTS.charms} charms. Bank honey at double before the bear takes it.`;
