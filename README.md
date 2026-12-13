# HIVELEDGER — STING NOW or KEEP THE BEE: 72 bee cards, 36 foes, 12 bosses, 63 rooms, 30 charms. Bank honey at double before the bear takes it.

![competition](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)
![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/fouroneadoa/hiveledger/rank.svg)
![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/fouroneadoa/hiveledger/reward.svg)

A roguelike deckbuilder about bees, in one bright meadow. Your cards are bees.
**Sting** and the bee deals its damage, then dies — gone from the deck cycle.
**Keep** a bee in hand at end of turn and it flies home and makes honey.
**Bank** loose honey (1 nectar, needs 8+) and the ledger pays it at **double** —
banked gold can never be stolen by the bear, washed away by rain, or eaten by
moths. Every turn is the same priced question: spend the bee, or keep the bee?

- 72 named bee cards (18 lines × 4 castes: Worker, Guard, Forager, Lancer)
- 36 foes whose intents attack your economy: steal honey, kill kept bees,
  wash honey away, bite the hive, daze, armour up
- 12 named bosses, 63 named rooms across three meadows, 30 charms
- Map with fight / elite / shop / rest / event rooms and a boss Bear Den,
  draft a new bee after every fight, trophy ledger at run end

## Play

Open `game/index.html` in a desktop browser (static files, no network), or serve
the `game/` folder with any static server. Keyboard + mouse: click a bee (or
press 1–9) to sting, **B** to bank, **Space** to end the turn, 1–4 to choose a
room, 1–3 to draft.

## Build / hand in

`MAKEFUN_OUTPUT_DIR=out node main.ts` (Node 22) copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` with
`vendor/makefun-game.ts`. `node audit.mjs` checks every count in the title
against the data tables, the arithmetic printed on each screenshot, the
sting/keep/bank mechanics, and plays full bot runs end to end.

MIT licensed. Original art, names and code, drawn in canvas.
