# Chapter 2: The Glass Shore — layout

**Status (8 December 2026):** built and playable. Lighting the Crown Beacon offers chapter 2; the economy, kiln, lens, shore art and completion are in the game. The blockout and its critique below are kept as the design record.

**Source note:** the Walking Castle PRD that chapter 1 follows is not in this repository, and it could not be found from the machine this was written on. This layout is derived from chapter 1's systems, the landscape direction in BACKGROUND-ART-PLAN.md, and the existing ending ("There is more road ahead"). Where the PRD says otherwise, the PRD wins: this document should be corrected against it.

## The chapter in one paragraph

When the Crown Beacon is lit, a pale light answers from far beyond the highlands: the last working lighthouse on a shore of glass sand. Morrow turns toward it. The player fits a **Glass Kiln** to the settlement, starts making a fourth resource, **moonglass**, and builds the **Wayfinder Lens** on top of the beacon in three stages. The last stage can only be completed on the Glass Shore, where the player turns the lens toward the sea and the far lighthouse answers. About 20 minutes at normal pace after chapter 1, like chapter 1 itself.

## Beats

| # | Objective (the Next link) | What the player does | Where |
|---|---|---|---|
| 0 | — | Chapter 1 summary ends with **Follow the answering light** instead of "Keep wandering". A short chapter 2 card explains kiln, moonglass, lens. | Highlands, wherever the beacon was lit (typically 600–800 m) |
| 1 | Fire the Glass Kiln | Keep panel → Glass Kiln (level 1). Moonglass appears in the resource bar. | Highlands |
| 2 | Frame the Wayfinder | Keep panel → Lens stage 1: a brass frame rises around the beacon crystal. | Anywhere |
| 3 | Grind the lens | Upgrade the kiln as needed; Lens stage 2 adds the glass disc. | Anywhere |
| 4 | Reach the Glass Shore | The sea has been visible on the horizon since ~950 m. Shore begins at 1,050 m (+25% production). Roadside outcrops become sea-glass: each strike also gives moonglass. | Shore |
| 5 | Turn the lens toward the sea | Lens stage 3. A beam sweeps out to sea; the lighthouse answers. Chapter 2 summary. | Shore only |

## Economy

| Thing | Rule |
|---|---|
| Moonglass ◈ | Fourth resource. Hidden in the bar until chapter 2 starts. |
| Glass Kiln | A Keep-panel fitting, not a pad building, so no chapter 1 building has to be demolished. Three levels. Fuses 3 stone + 1 runestone into moonglass at 0.10 / 0.20 / 0.34 per second, after forges take their inputs. |
| Kiln costs | L1 400 stone · 120 essence · 40 runes. L2 600 stone · 180 essence · 70 runes. L3 900 stone · 260 essence · 110 runes · 30 moonglass. |
| Wayfinder Lens | Stage 1: 500 stone · 80 runes. Stage 2: 60 moonglass · 200 essence. Stage 3: 120 moonglass · 200 runes, on the Glass Shore. |
| Sea-glass outcrops | On the shore, every strike also yields 1 moonglass (2 on a seam). Keeps manual gathering useful. |
| Region bonus | Glass Shore +25% (chapter 1: +10%, +20%). |

All of this goes in `src/balance.ts`, and a simulation test must show a typical chapter-1 ending state reaching the end of chapter 2 in roughly 15–25 minutes at 1×.

## Space

**Route.** The ridge road continues. The highlands blend into the shore between 1,050 and 1,170 m of the route. The valley the default camera faces drops to the waterline and opens into a sea that runs to the horizon; the far valley keeps its river, cliffs and waterfalls. That asymmetry is the region's signature: one side is still land, the other is open water.

**Landmarks (seeded, in route coordinates).**
- Sea stacks offshore, in clusters, at different distances, so the sea has depth.
- A ruined lighthouse on a headland every other section, on the sea side.
- The Answering Light: one tall, intact lighthouse at about 1,250 m, visible from ~1,050 m. It glows faintly before the chapter ends and fully afterwards.

**Palette.** Pale glass sand, silver-green dune grass, violet-grey stone, teal-glass water. It must be recognisable without its lighting tint (the art plan's gate).

**Settlement.** The kiln sits at the rear of the platform, opposite the beacon, so the two new things frame the Keep. The lens grows on the beacon itself.

## Out of scope

New pads or pad buildings, prestige, offline earnings, combat, a second creature, chapter 3. The road after the chapter 2 summary stays on the Glass Shore.

## Save compatibility

Saves gain optional fields (`chapter`, `resources.moonglass`, `kilnLevel`, `lensStage`). Missing fields default to chapter 1 values, so every existing save loads unchanged. The save version stays 1.

## Blockout (pass 3)

`?sandbox=1&scenario=shore` (dev only) jumps to 1,140 m with a finished chapter 1 settlement. It shows the shore palette, the sea plane, grey primitive stacks and lighthouses, and grey stand-ins for the kiln and the lens stages. Nothing here is visible in production builds.

![Chapter 2 blockout](docs/media/chapter2-blockout.jpg)

## Blockout critique (8 December 2026)

Judged from the normal gameplay camera, two orbit views and the Meet Morrow camera.

1. **Fixed during the blockout: the sea was behind the camera.** The first version flooded the right-hand valley, but the default camera faces the left one, so a player would have crossed the whole region without seeing the sea. The sea now fills the camera-side valley; the waterfalls and cliffs stay on the far side. This is the most important layout decision in the chapter.
2. **Works:** the Answering Light reads at the right scale from 1,250 m and sits in the default frame. Offshore stacks give the sea depth. The transition from the highlands is spatial, as the art plan asks.
3. **The palette does not yet say "glass sand".** At 1,140 m the shore reads as pale sage hills, too close to the highlands under fog. The road verge and the coast need a bright sand band and dune grass.
4. **The trees are wrong for a coast.** Highland canopy trees tinted khaki look dead. The shore needs sparse wind-bent pines and low dune shrubs, at lower density.
5. **Leftover cliff formations on the flooded side** sit half-submerged or appear to float in fog. The sea side needs its own rocks (low shelves and the stacks), not the valley cliff bands.
6. **The kiln is easy to miss.** At the rear of the platform it is hidden by the Keep from the default camera. Its glow and smoke must carry it; a warm light on the platform edge will help.
7. **The lens works from the front:** the frame rings above Morrow's head. The beam cone is too faint to read and needs a stronger, animated treatment.
8. **Not tested yet:** portrait framing, night, rain, and performance with the sea plane. These belong to the build pass.

## Build (pass 4, 8 December 2026)

![The Glass Shore, built](docs/media/chapter2-glass-shore.jpg)

What the build did with the critique:

3. Glass-sand beach and verge colours on the flooded side, a pale sand earth tone and dune-grass tint.
4. Coastal pines only, about half the tree density past the highlands.
5. Valley cliffs, mountains, waterfalls and their pools are skipped on the flooded side; the sea side has its own fractured stacks and ruined lighthouses.
6. The kiln has an ember mouth facing the camera, a flickering point light and smoke while it fires.
7. The lens beam is a sweeping additive cone that fades along its length and at its edges, brighter at night.
8. Checked at 390×844 portrait, at rainy night, and through the full UI flow by an automated bot (start → kiln 1–3 → lens 1–3 → completion, no console errors).

Simulated pacing (`npm test`): about 32 minutes for chapter 1 and 17 minutes for chapter 2 without manual gathering. Sea-glass outcrops on the shore add moonglass to each gather.

Still open: the beam reads best from the Meet Morrow camera; from the default camera it is a thin streak. Phone GPU cost of the sea has not been measured on a device.
