# Model review: gloss, glare and matte

**Date:** 2026-12-25 · **Reviewing:** `86088ac` (main) · **Reviewer:** Claude Code

> **Bottom line:** the materials on the bodies were well chosen, but two faults kept them
> from showing. None of the reflection levels set on them reached the picture, and the
> screens and printed faces, which are most of what a visitor looks at, took no light at
> all. Both are fixed for every model. Displays now reflect the studio along with the glass
> around them, prints are shaded by the way they face, and `surfaceFinish` sets the finish
> or turns it off.

## Method

Every model was rendered through the docs harness from the front and the back, then close
up, then with its reference page's real artwork on every face: about 60 frames of the
unchanged code, and again after. Artwork matters here. On the harness's flat test colours a
box whose front, side and lid are equally bright still looks passable. With a design on
it, it looks like a cut-out.

Where a surface looked wrong, the cause was measured rather than guessed. The studio's
light was read off a white face turned in twelve directions, and `envMapIntensity` was
tested on a bare sphere.

## What was wrong

### 1. No reflection level did anything

Ninety-odd places in the models set `envMapIntensity`: down for keycaps, tyres and lens
bores, up for chrome and paint. three.js applies it only to a material's *own* `envMap`.
Light from `scene.environment`, which is how the studio works, uses
`scene.environmentIntensity` instead and ignores the material's number without a warning.

| `envMapIntensity` | Rendered, lit by `scene.environment` | Rendered, with its own `envMap` |
| --- | --- | --- |
| 0.2 | 98 | 43 |
| 1 | 98 | 98 |
| 1.8 | 98 | 129 |

So a keycap, a tyre and a chrome bumper all took the studio at full strength. That is why
the MacBook's keys were grey.

### 2. Light stopped at the edge of the content

A live surface is DOM under a transparent canvas, and the canvas cut a plain hole for it.
Nothing drew light over the hole:

- **Displays.** The softbox reflected in a phone's black border and ended in a hard line
  where the display began.
- **Prints.** The front, side and lid of a box were the same brightness, between edges and
  flaps that were shaded properly.
- **Vehicles and shops.** Van paint had a highlight and the wrap beside it had none. A
  shop's upper windows reflected and the panes below them did not.

Six objects had worked around this with a one-off sheen layer. The other thirty-two had
nothing.

### 3. The softboxes had hard edges

Real softboxes fade towards the rim. These were flat rectangles, which was hidden while only
thin borders reflected them. Across a whole display each one reads as a pasted-on band.

### 4. Single materials

| Model | What was wrong |
| --- | --- |
| Phones, tablets, laptops, displays | Border glass reflected 4%, like a bare window. Current coated displays reflect 1 to 2%. |
| MacBook | The aluminium had a clearcoat, which anodised metal does not. The silver deck went to white plastic, and the trackpad was a different metal again. |
| Galaxy Z Flip | The glass round the cover display was a tinted lacquer rather than the display's glass. |
| Bus shelter | The glass was both transmissive and transparent, so the panes were tinted twice and the scene was rendered twice to do it. |

## What changed

- **`StudioMaterial`** is a physical material whose `envMapIntensity` works. It wears the
  scene's environment as its own map, so nothing is uploaded or compiled twice, and your
  own `<Environment>` still applies. A test fails if a model sets `envMapIntensity` on a
  plain material again.
- **Surface finishes** (`src/core/screen/finish.ts`). The mask that cuts the hole now also
  draws the light on it: reflections added over the content, shading taken away from it.
  Each model declares what its surface really is.

  | Finish | Models |
  | --- | --- |
  | Glass | phones, foldables, tablets, laptops, watches, displays, TVs, lit posters, shop windows |
  | Anti-glare | the picture-frame TV, the shelter's arrivals board |
  | Gloss | bus and van wraps, ID card, glossy magazine, gloss credit card |
  | Satin | product and custom boxes, milk carton, book, record sleeve, billboard, trailer, A-frame |
  | Matte | business and greeting cards, brochure, bag, mailer, magazine, roll-up, record labels |

- **Softer softboxes**, at the same size and the same total light (within 1% in every
  direction measured).
- **One glass** for a display and its border, at 1.4%.
- The four faults in the table above.

Three limits were set on purpose, because a mockup has to show the work on it:

- **Shading is about two thirds of the true strength.** At full strength a cream box tipped
  a little towards the camera turned grey. The faces still separate; the print keeps its
  colour. A face square to the camera shows at 97% of its CSS colour.
- **Satin and matte reflect less than the real materials.** The studio's back light is far
  brighter than a room's, for the sake of metal edges, and at a grazing angle a true
  reflection of it greyed the text on a box lid until it could not be read.
- **Only the softboxes are reflected.** The key light has no size, so on a laptop's display
  it came out as a burnt-out white dot.

## Before and after

Unchanged code on the left, this change on the right, at the same camera.

![Displays](model-surfaces-2026-12/displays.jpg)

![Boxes](model-surfaces-2026-12/boxes.jpg)

![MacBook keyboard and deck](model-surfaces-2026-12/laptop.jpg)

![Shop, van wrap and bus shelter](model-surfaces-2026-12/street.jpg)

## The Meridian

The newspaper on the Galaxy Z Fold and iPhone Duo was a generic broadsheet: cream paper, a
serif masthead with the crease through one of its letters, body text cut off mid-line.

The new one is built on its name. The crease is the line the sun is setting on. The left
page is the half of the world in daylight and the right page the half in the dark, in the
same two inks swapped over. The masthead breaks across it four letters a side. Under it runs
the height of the sun at every longitude, which crosses the horizon exactly at the crease,
and the stories run from west to east, each with its longitude and local time. The times
and the sunset line are right for 13:41 UTC on 15 September 2026, which is 9:41 am on the
US east coast.

On a closed device it is one column, and night falls part way down the page.

![The Meridian, before and after](model-surfaces-2026-12/meridian.jpg)

## Raster Studio

The website on the laptops was a studio template: cream ground, black pill button, numbered
eyebrow, three cards. The camera housing covered part of its menu.

*Raster* is the word for a grid and for a halftone screen, and the new page is both. It has
six columns, and one photograph runs across all of them through a finer screen in each, from
two dots a column to twenty-one. The headline says what that shows: it holds up at any size.
The clients along the foot are the other brands on this site's mockups. The page moves
through them every five seconds, and each dot grows or shrinks into the next picture.

## Slack Water

The Studio Display and the TV showed *Rhythmus*, one more flat geometric pattern in a set
where the phones, tablets and watches already carry one each. It is gone. The display now
shows work somebody would do on it: a film being cut.

The picture is a widescreen frame, 2.39 to 1, the full width of the display. What a 16:9
screen has left under it is the timeline, with every shot as long as it is held and the
playhead crossing each cut as the picture does. The film is the trailer for *Slack Water*, a
documentary about life on an island, cut from photographs the site already had. The title
sits on the still water of the opening shot.

The TV plays the finished film: the same cut on the same clock, full screen and subtitled.

![Raster Studio and Slack Water, before and after](model-surfaces-2026-12/screens.jpg)

## The visual baselines

Every baseline in `apps/docs/visual-baselines/` changed, because the light changed. On the
unchanged code 44 of the 72 already failed on this machine and six cases had no baseline
yet: earlier model changes had never been written back. All 78 were rendered again. To
check that only the light moved, old and new frames were compared from the same machine:
every model's outline matches to within 0.06% of the frame, apart from the laptops, whose
silver decks are nearly the colour of the page.

## Left alone

- **Phone backs, watch cases, lens stacks, van and bus paint and vinyl grooves.** Each was
  checked close up. Their materials were right and only needed their reflection levels to
  work.
- **The poster frame and the digital totem** keep their own sheen layer, because that sheet
  of glass covers the mat or the surround as well as the content.
- **The light rig is brightest from behind and above.** That gives metal its edges, but a
  face square to the camera is one of the darkest directions there is. Changing it would
  change every picture of every model, so it is worth its own decision.
