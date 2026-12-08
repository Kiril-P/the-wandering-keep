# Terrain and riverbank pass

Scope: the terrain/riverbank priority from the audit. Preserve the level creature corridor, economy, saved progress, and existing scenery controls.

1. Give water and terrain one continuous river profile in global route coordinates: center, unequal bank widths, broad pools, constricted stretches, beach widths, and bed depth.
2. Sculpt terrain from that profile. Add wet margins and beach shelves, vary valley shoulders and cliff outlines, cut shallow erosion channels, and break up the road's uniform color. Increase sampling where the shore needs it.
3. Generate water with matching section endpoints and enough overlap beneath the banks to prevent visible strip edges. Shade the channel using sampled depth; retain waterfall mouths at the receiving river level.
4. Place reeds, shrubs, and stones on sampled bank surfaces, with clustered rather than uniform distribution.
5. Verify shared terrain/water seams, shoreline depth, dry walking corridor, deterministic reload, populated-scene performance, all three regions, orbit views, and portrait. Refine the actual renders before delivery.

Status: implemented and verified. Terrain and water seams, dry banks/submerged beds, rendered-surface raycasts, waterfall runoff clearance, and the existing simulation/rig checks pass. Inspected all three regions, oblique and portrait views, and an accelerated traversal beyond 3,000 metres. See VERIFICATION.md for measurements and the outlet regression found during visual QA.

## Revisited 8 December 2026

Reviewed from the normal gameplay camera in all three regions. The shared profile, banks and seams held, but four things read poorly as a player: the water was the same saturated cyan in every region (it fought the highland palette), the shoreline had no visible waterline, reeds stood as scattered single stalks, and the road was one flat band of colour. Changes:

- Water takes a per-vertex region value: jade in the Green March, silt-green in Amber Canyon, slate-silver in the Moonlit Highlands. Waterfalls and pools pick up the same tint.
- The river cross-section is finer (25 columns instead of 17), and a thin lapping line marks where water meets the bank.
- Reeds grow in clumps of three to five.
- Grass reclaims patches of the road, the edges are ragged, and two trodden lanes are slightly darker.

Before/after: `docs/media/riverbank-before-after.jpg`.
