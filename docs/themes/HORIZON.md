# HORIZON - THE HOURS BETWEEN

The Hero and `HorizonScene` use `src/lib/day.ts`. The clock is local to the
visitor, independent of server time. Each interval includes its start.

| Start | Setting                         | Moving details                                  |
| ----- | ------------------------------- | ----------------------------------------------- |
| 00:00 | Railway platform                | Clock hands, headlights, rain and puddles       |
| 04:00 | Riverside town, medieval bridge | Mill wheel, rising sun, mist, reflected arches  |
| 08:00 | Riverside town, bakery          | Café diners, waiter, awning, cat and petals     |
| 12:00 | Coastal railway                 | Arrivals, sliding doors, passengers and grass   |
| 16:00 | Beach                           | Setting sun, reflected light, breaking foam     |
| 20:00 | Sea cliff                       | Moonbeams, moving lighthouse beam, silver waves |

Daylight and celestial positions follow phase progress. At the boundary the
greeting switches and an illustrated foreground object crosses the view in
3.5–4.8 seconds. `journey.ts` clips the incoming location behind the
tram doors, stonework, timber shelter or coastal trees. The foreground
travels faster than the distant scenery.
The two landscapes never share a translucent frame. Loading or resuming a
tab goes directly to a complete view.

Hover or focus the scene button to reveal the current location. Its icon
indicates the next scene. Escape collapses the pill with keyboard focus.
The button previews 01:40, 06:32, 09:45, 14:15, 18:52 and 22:20. The clock
icon returns to live time. The preview belongs to the mounted player: reload
or switch themes to reset it. It never changes the Hero greeting. Changing
motion preferences keeps the chosen scene and finishes an active journey.

`src/components/theme/scenes/horizon/player.ts` manages image lifetimes and
scheduling. The next pair warms two minutes before a live boundary; the
outgoing pair is released afterwards. Animation targets 24 fps (32 for
the railway and foreground passages), pauses when
hidden and drops to minute updates for reduced motion. No WebGL is needed.

## Editing the artwork

With Python and Pillow installed, run `python scripts/horizon/bakery.py`,
`python scripts/horizon/river.py`, `python scripts/horizon/railway.py` and
`python scripts/horizon/coast.py` from the repository root. Shared changes
in `art.py`, `frames.py`, `light.py` or `people.py` require rebuilding all
affected pairs. Finish exporting before starting either build, which copies
the public directory.

The 32-bit-era illustrations use a 640 × 360 pixel grid independent of DPR.
Each lossless WebP sky atlas packs portrait extensions under the sky and
a 256 × 648 passage to its right. The 320 × 648 portrait view normally uses
two 320 × 180 extensions with 36 pixels of overlap. The bakery projects the
upper storey behind the sign and covers the first 48 rows of the canopy.
The street and evening beach each store two 320 × 144 ground exposures at
x=320, rows 360 and 504. Paint these before the walkers and footprints.
The river adds 30
wheel poses at row 424. Its lanterns at row 360 occlude the walker along
the curved parapet. The lane turns over the second pier and rises into the
gate at x=297. Columns 366–626 beside the lanterns hold the projected
reflection at half vertical resolution, displaced in strips at runtime.
The railway draws its seat before the passenger and the 72 × 62 backrest
at (0, 360) afterwards. The bakery keeps chairs, tabletops, the baker and
small animals below the scenery. Rows 3 and 7 carry the downhill and uphill
walks on a 48-second loop, with a side view on row 8 for the quay. Scale
eases from 0.46 to 1.25 over nine seconds and stays at 1.25 from y=275
through the foreground. The waiter crosses the
door at x=178, alternating delivery and collection every 18 seconds.
The rear carriage uses a projected 36-pixel bay at (550, 720) in place
of the first passenger window. Evening renders water and reflections behind
the transparent sea in the landscape. The sea, swash and highlights share
five hourly color stops. Evening stores two transparent strips at
rows 360 and 504. They restore the promenade, palms and furniture in front
of the animated water at y=175–318. The final 360 rows of every landscape
hold an alternate exposure. Actor rows count upwards from that exposure.
`people.py` checks the gutters of each 44 × 66 cell. Walking uses twelve
poses per 36 native pixels, followed by a rest and a turn pose; seated
gestures use eight poses. Keep the foot pivot at (19, 63).
`light.py` maps surfaces along a scene-specific color ramp and preserves
selected lamps. Five hourly stops in `paint.ts` control the sky, exposure
and final atmosphere independently. The transparent dawn and evening
clouds sit over separate sky gradients. Sunrise crosses the river horizon
from 06:00 to 06:30 and sunset crosses the sea from 19:05 to 19:25.
`horizon.test.ts` checks both discs against the exported land alpha.

Both stations use an oblique projection. The near rail follows
`y = 224 + round(x / 8)`; the far rail is 9 pixels higher at equal x. The cab
spans (64, −10), twice the gauge vector (32, −5). The 14-pixel sleeper
spacing and 264-pixel coach pitch are shared by both periods. `railway.py` bakes this angle
into the coach at row 720. Each coach advances by the same integer
translation, 264 pixels apart. The suspended clock follows the scene minute
in both periods. Only moving door leaves need separate
column offsets. The doors stay fully open from animation seconds 3 to 23.
Rows 3 and 4 contain the stair poses; each tread takes 0.7 seconds. In portrait
the passengers cross the safety strip and follow the platform's 1:8 slope
through the right edge. Boarding reverses both route and stride. Inspect
the threshold at 4.5 and 21.5, departure at 25–49 and approach at 80–92.

The Vista removes the readability scrim. Inspect the [Storybook](../STORYBOOK.md)
minute slider, then run `bun run test:e2e:horizon` against production.
