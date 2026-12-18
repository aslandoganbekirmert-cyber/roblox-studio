---
name: characters
description: Build a new character that reads like a popular Roblox avatar without catalog items - sculpted hair, classic Roblox-style face Decals with 8 expressions, Roblox-shaded Shirt/Pants, hats, relaxed stance. Use whenever a story needs a new kid, adult or monster, or a character looks cheap next to real Roblox shorts; check with a lineup and a face close-up before any shot uses it.
---

# Characters: as close to Roblox as code gets

Real Roblox story shorts use catalog hair, catalog faces and shaded clothing. Without catalog items (no sign-in,
no asset files) we draw all three in code. The kit lives in `src/cast/robloxLook.ts` (faces, shading, hats,
`buildCharacter`) and `src/cast/hair2.ts` (`sculptedHair`). Everything is original: never copy a Roblox face,
logo or catalog item by eye.

## Recipe for one new character

```ts
import { buildCharacter, faceSet, beanie, pyjamas } from "./robloxLook";
import { sculptedHair } from "./hair2";
import { hoodie, jeans } from "./wardrobe";
import { baseballCap } from "./props";

const leo = buildCharacter("Leo", {
  skin: "#f0cdb0",                                   // one skin colour for all six BodyColors
  scale: { height: 0.9, head: 1.05 },               // kid; adult = default; toddler = height .78, head 1.1
  shirt: hoodie("#22a35a", "#ffffff", "⚡", 3),     // any wardrobe canvas: shading is added automatically
  pants: jeans("#33405e", "#ffffff", "#ff4b3e"),
  hair: sculptedHair("underBeanie", "#6b3f22", { seed: 4 }),
  hat: beanie("#8b3fd9"),                            // or baseballCap(...), chefHat(...), none
  faces: faceSet(),                                  // classic style, 8 expressions
  seed: 4,
});
```

Pose them with `act(p, [{ clip: C.stand }], t, "neutral")`, not an empty layer list: with no clip the arms
stay in the bind pose and stick out. `C.crowdIdle` is for background crowds.

## Rules that make it read as Roblox

1. **Face = classic by default** (the user's choice). Plain black oval eyes (no irises, no catch lights) and a
   thin curved smile, like Roblox's default smile face. Proportions in a 512² decal: eyes at y≈236, ±62 apart,
   20×38 half-size; mouth at y≈312, no brows at rest (brows appear only in reactions). `style: "glossy"`
   (dark oval eyes with catch lights, like popular UGC faces) only when the user asks for it; `style: "anime"`
   (coloured irises) looks foreign on a blocky head.
2. **Eyes stay below the fringe.** If hair covers the eyes in the close-up, shorten the fringe
   (`fringe(..., { len })` in hair2) or lower the cap, never move the face up.
3. **Expressions:** `neutral, happy, worry, terror, gasp, sleep, hum, eerie`. Terror = white rings + small
   pupils + open mouth; eerie = small eyes + wide stitched grin (the twist face). Swap per beat with
   `showExpression` / `act(..., face)`; the change is instant like a Roblox Decal swap.
4. **Girls:** `lashes: true, blush: true`. Boys: no blush unless the story needs it.
5. **Hair styles** (`sculptedHair`): `underBeanie` (under any hat), `fluffy`, `long`, `bob`, `twintails`
   (`tie` colour), `curly`. Hair only casts shadows; `buildCharacter` turns off receiving, otherwise a pixel
   checker (shadow acne) appears on the crown. Do not lay low tufts on the hair mass: they z-fight.
6. **Clothing is never flat.** `buildCharacter` runs `robloxShade` over every Shirt/Pants canvas: side shadows,
   collar or waistband shade, elbow/knee folds. Give every outfit one print or accent (logo, stripe, pattern).
   Pattern clothing: `pyjamas(base, print, seed)` is the example to copy for new patterns.
7. **Silhouettes differ.** In a lineup, every character must be recognisable from hair + hat + main colour
   alone at phone size. No two leads share a main colour.
8. **Monsters:** `shape: "slender"`, `scale: { height: 2.1, width: .72, depth: .7 }`, black body colours and
   `faces: { neutral: maskFace() }`. Taller than the kids by about 2×.

## Check before a shot uses the character

1. Add the character to a lineup composition (see `src/debug/IceCast.tsx` in ../ice-cream for the pattern:
   full-body row + a three-head close-up whose frame number walks through styles × expressions).
2. `npx blockrig stills --comp <Lineup> 0` and `--comp <Faces> 0 1 3` (neutral, happy, terror).
3. Look for: eyes hidden by hair, arms sticking out, a checker on hair, flat clothing, two leads alike.
4. Send the close-up to the user before building sets around a new lead.

## When Roblox catalog items are allowed

If the user signs in and approves catalog items, the `roblox-items` skill replaces hair and faces with real
items; keep this kit for anyone the catalog can't cover (monsters, custom outfits). Licence note: the claim
that monetized videos may use catalog items is from a 2022 devforum post and has not been re-verified.
