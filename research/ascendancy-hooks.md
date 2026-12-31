Built by Claude (Opus 5.5) agent

# Lord Ascendancy: hook guide for adding paths

Branch `ascendancy`. Design: `research/lord-ascendancy-proposal.md`. What the PoC built: `research/ascendancy-poc.md`.

This page is for agents that add the other 18 paths in parallel. Follow it and two agents working on different races should not touch the same lines.

## 1. Where a path lives

All path code sits in `core.js`, in one block per race:

```
/* === ASC: human === */   ...   /* === /ASC: human === */
/* === ASC: demon === */   ...
/* === ASC: beast === */   (Aliens)
/* === ASC: mage === */
/* === ASC: dino === */
/* === ASC: fish === */    (Leviathans)
/* === ASC: fairy === */
```

Each block has:

- one `Object.assign(CLS, { ... })` with that race's 3 paths
- the helper functions those paths use (examples: `standard` for human, `reap` and `soul` for demon, `sanctuary` for fairy)

To build a path:

1. Remove `soon: 1` from its entry.
2. Add its data fields, texts and an `on: { ... }` object of hooks.
3. Put any helpers inside the same block.

**Rules:**

- Do not edit the shared framework (from `const CLS = {}` down to `ascRound`) or the hook call sites. If you need a new hook, say so in your report. Do not add one yourself.
- Keep ids, `rc` and `role` as they are. `role` stays English, because the code reads it.

Thai strings go in `lang-th.js` under `data.CLS`. Each race has its own `/* race */` comment line there. Edit only your race's lines. If a text has numbers or names in it, add a regex to the `re` list, at the end of the "Lord Ascendancy" group.

Do not edit the index.html rules line "Ascension (Humans, Demons and Fairies in this build)..." or its Thai key. The integrator updates both once, at the final merge.

## 2. CLS entry fields

| Field | Meaning | Read by |
|---|---|---|
| `rc`, `n`, `tag`, `role` (`Siege` / `Assassin` / `Support`), `soon` | Identity. `soon: 1` shows the path locked | dialog, `pathsOf`, `needAsc` |
| `t1`, `un`, `ut`, `cn`, `t2`, `good`, `bad`, `hint` | Passive, ult variant name and text, capstone name and text, strengths, weaknesses, ult targeting hint | ui.js, `ultOf` |
| `hp` | Lord life multiplier | `lordMx` |
| `arm` | Flat armor added to the Lord | `armor` |
| `twIn` | Multiplier on tower and Nexus shots that hit the Lord | `shot` |
| `rng` | Damnation range (demon) | `ultSpots` |
| `reach` | Kingsfall line length (human) | `kfRays` |
| `lordPct` | Share of a Lord's remaining life that Damnation takes (demon) | `ultGo` |
| `bounty` | Extra gold for each kill the Lord makes | `kill` |
| `dodge` | Dodge chance for fairy warriors within 2 tiles of the Lord | `dodgeOf` |
| `ult` | Short tag for the ult variant (free text, used by bots and tests) | path code |
| `score(me)` | Optional. Added to the bot's role score when it picks a path | `botPickCls` |

If a `un` (ult variant name) is set, the ult event carries `path` (section 4).

## 3. Hooks: `CLS[id].on`

Every hook is called through `clsHook(x, name, ...args)`:

- `x` is a seat number or that seat's Lord.
- The hook receives `(l, ...args)`, where `l` is the seat's Lord.
- `l` may be off the board, dead or carried. Check `G.U.includes(l)` where it matters.
- `clsHook` returns `undefined` when Ascendancy is off (old saves), when the seat has no path, or when the path does not define the hook.
- A hook that returns `undefined` changes nothing.

| Hook | Called from | Args after `l` | Return | Used by |
|---|---|---|---|---|
| `pick` | `ascend()`, right after the path is set | none | ignored | none |
| `round` | `seaPhase()` via `ascRound()`, once a round for each living seat with a path | none | ignored | none |
| `top` | `ascRound()` at round `ASC_TOP` (16), once | none | ignored | none |
| `begin` | `auras(me)`, as the owner's turn opens, after unit auras | `L` (the owner's army) | ignored | Glade Queen heal |
| `life` | `lordMx(u, ph)`, flat extra max life (called in `add`, `phaseTurn`, `ascend` and the Feather revive) | none | number | Soul Reaper Souls |
| `dmg` | `weapons(u)`, for every unit of the seat | `u` | damage multiplier | Soul Reaper Souls (Lord only) |
| `hitMul` | `attack(u, v)`, normal attacks by the seat's units | `u`, `v` | multiplier | Bastion Siege Standard |
| `takeMul` | `hurt()`, damage to a unit of the seat, after the tower cut and before armor. Skipped for the Curse, doom kills and own damage | `v`, `by` | multiplier | none |
| `dealMul` | `hurt()`, same point, for damage dealt by the seat | `v` | multiplier | none |
| `kill` | `kill()`, when the seat kills an enemy's unit | `v` | ignored | none |
| `spots` | `ultSpots(u)`. Replaces the ult's legal target tiles | none | array of tiles, or `undefined` for the default | Glade Queen |
| `ultCast` | `ultGo()`, right after the `ult` event | `k` (tile), `hits`, `id` (skin, for example `'ylord'`) | `true` replaces the rest of the ult | Glade Queen Sanctuary |
| `ultHit` | `ultGo()`, before each hit of the generic damage branch (Kingsfall `hlord`, Orbital Ray `alord`) | `v`, `id` | `{ nocut, add }`: `nocut: 1` skips the 70% untanked cut (a Nexus still keeps only `NEX_NOCUT` = 50%); `add` is flat damage | Bastion Ram Line |
| `ultAfter` | `ultGo()`, after each hit, every branch that loops over hits (`dlord`, `hlord`, `alord`) | `v`, `from` (tile v stood on), `id` | ignored | Soul Reaper chain |
| `bot` | `botStep()`, when the bot Lord can cast | `S1` (legal tiles), `foes` | a tile to cast on, `null` to hold, `undefined` for the race default | all 3 |
| `march` | `botStep()`, bot Lord movement when no enemy raids its base | `foes` | an array of target units to march on (truthy), or `undefined` | Bastion |

Path heals on a Lord must go through `healCls(l, h)`. It caps them at `CLS_HEAL` (4,000) a round.

Patch 3.2 rules every path must keep:

- Tower and Nexus shots stay true damage.
- Every siege ult keeps `NEX_NOCUT`.
- The Curse is never reduced or dodged (`takeMul` and `dealMul` already skip it).
- Summons never tank.
- Scale numbers with `tierOf` / `tierU`.

Bot movement also reads `role` without any hook:

| Role | Effect |
|---|---|
| Assassin | Raid radius 7 |
| Siege, with 4 or more units | Counts as a tank |
| Support | Aura positioning weight |

## 4. VFX contract (scene.js)

core.js emits:

| Event | When | Payload |
|---|---|---|
| `ev('fx', { k: 'asc_pick', path, u, at, p, own: 1 })` | A human seat chooses its path (bots do not, so the pick stays hidden) | `u` Lord id, `at` Lord tile, `p` seat |
| `ev('fx', { k: 'asc_pick', path, u, at, p, reveal: 1 })` | Start of round `ASC_PICK + 1` (9), for every path revealed | same |
| `ev('fx', { k: 'asc_top', path, u, at, p })` | Round `ASC_TOP` (16), every living seat with a path | same |
| `ev('ult', { ..., path })` | Any ult cast by a Lord whose path has an ult variant (`un`) | the usual ult payload plus `path` |

A human's own pick therefore fires `pick` twice: once with `own`, once with `reveal`. The Lord must stand on the board. A carried or dead Lord emits no fx.

VFX files (`ascfx-a.js`, `ascfx-b.js`) register handlers keyed by path id:

```js
V3.ascFx = Object.assign(V3.ascFx || {}, {
  h_bastion: { pick(e, v) {}, top(e, v) {}, ult(e, v) {}, abort(e) {} },
});
```

- `v` is the Lord's view node (`VU.get(e.u)`, may be undefined). Every handler is optional and may be async. scene.js awaits it.
- `pick`, `top`: called for fx `asc_pick` and `asc_top`. Unknown fx kinds and paths with no handler do nothing.
- `ult`: on an `ult` event with `e.path`, the cinematic cut (`V3.cut`) runs first. Then `ult(e, v)` replaces the normal `ultFx(e, v)`. Without a handler the normal ult animation plays.
- Every call is wrapped in try/catch. On an error, scene.js logs it and calls `abort(e)` if present. For `ult` it also calls `release()` (undims) and plays the normal ult animation, so a turn never breaks.
- Load order: add `<script src="ascfx-a.js"></script>` after `ultfx.js` in index.html. The integrator does this at merge time.

## 5. Tests

| Command | Checks |
|---|---|
| `jsc core.js research/ascendancy-poc-tests/asc.js` | PoC numbers, 75 checks |
| `jsc core.js research/ascendancy-poc-tests/fx.js` | Hook dispatch and VFX events, 10 checks |
| `jsc th.js core.js lang.js lang-th.js th2.js` (from the tests folder) | Thai coverage for every CLS text |

`jsc` is `/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc`. Test files must not reuse core.js global names such as `snap`.
