# The Wandering Keep

Your castle walks. Morrow, the six-legged stone giant carrying it, keeps moving while you decide what to build on its back.

**[Play the first chapter in your browser](https://keep.kirilpetrovski.com/)** · [Run both chapters locally](#run-both-chapters-locally) · [How Morrow walks](src/creature.ts)

![Morrow carries a single red-roofed keep past an aqueduct and waterfalls, with stone outcrops beside the road.](docs/media/10-the-wandering-keep.gif)

## Your first three building plots

1. **Gather 20 stone.** Click a marked outcrop as it passes, tap **Gather**, or press **E**. Open **Build**, choose a **Quarry Tower**, then pick a glowing pad. The crane takes over stone collection.
2. **Plant a Moss Garden.** The garden produces essence. You need it for the third plot.
3. **Add a Rune Forge.** Each runestone costs 4 stone and 3 essence. If the forge keeps stopping, check which resource is running out before upgrading it.

Spend runestones at the Central Keep to unfold Morrow’s wings. Your three plots grow to nine, enough room to build toward the **Crown Beacon** in the Moonlit Highlands.

## Beyond the beacon

The second chapter, **The Glass Shore**, is in this repo. Choose **Follow the answering light** after lighting the beacon. The Glass Kiln consumes the same stone your forge needs, plus one runestone per batch. Keep both running to make moonglass for the Wayfinder Lens.

<details>
<summary>See the finished lens at the Glass Shore</summary>

![A brass lens on Morrow’s back projects a beam across the sea, shown up close in daylight and from the road at night.](docs/media/chapter2-glass-shore.jpg)

</details>

## Camera and saves

Drag to orbit, scroll or pinch to zoom, and press **R** to reset. **C** brings you close to Morrow, **V** pulls back for a scenic view, and **H** hides the interface. Press **Space** to pause.

Progress saves in this browser. The hosted game and a local copy have separate saves. Production pauses while the tab is hidden or closed.

## Run both chapters locally

Use Node.js 22.12+ and npm. From the repository root:

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. The game runs entirely in the browser with TypeScript and Three.js. Run `npm test` for the simulation checks or `npm run build` to type-check and build the static site.

The [economy](src/game.ts) runs independently of the 3D scene. Start with [recipes and costs](src/balance.ts), [Morrow’s gait](src/creature.ts), or [the kiln and lens](src/wayfinder.ts). [Development notes](DEVELOPMENT.md) cover saves, verification and deployment.
