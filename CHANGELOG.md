# Changelog

Notable changes to `react-3d-mockups`. This project follows
[semantic versioning](https://semver.org/); dates are ISO-8601. Before 1.0, a
breaking change can ship in a minor release, and is always listed under
*Changed (breaking)* with what to change.

## Unreleased

## 0.4.0 - 2026-12-25

### Added

- **`surfaceFinish`: how a live surface takes the studio's light.** Screens and
  printed faces are DOM behind the canvas, so until now no light reached them:
  the reflection on a phone's border stopped dead at the edge of the display,
  and every face of a box was equally bright. Each surface now has a finish,
  `'glass'`, `'antiglare'`, `'gloss'`, `'satin'`, `'matte'` or `'none'`. Displays
  reflect the studio's softboxes along with the glass around them, and prints
  are shaded by the way they face as well.

  Every model sets the finish its real surface has. Override it for a whole
  mockup or `MockupCanvas` with `surfaceFinish`, or for one region on its slot.
  `surfaceFinish="none"` draws a surface as before, in your exact colours.
- `drawLightformer` in `react-3d-mockups/core`: the scale and the falloff map
  that draw a `StudioLightformer` with its new `feather`.

### Changed

- **Content no longer renders at its exact CSS colour by default.** A printed
  face square to the camera shows at 97% of it, faces turned away or down
  darker, and displays gain reflections. Set `surfaceFinish="none"` where a
  colour has to match.
- The studio's softboxes fade out at their edges, so a reflection in glass is a
  gradient rather than a hard-edged band. They put the same light on the
  models as before.
- The glass around a display and the display itself are now one material, at
  1.4% reflectance, where current anti-reflective coatings sit. The borders
  used to reflect 4%.
- The MacBook deck and lid lose the clearcoat they had: anodised aluminium has
  none, and under it the silver deck went to white plastic.

### Fixed

- **`envMapIntensity` had no effect on any model.** three.js ignores a
  material's own value when the light comes from `scene.environment`, as the
  studio's does, so none of the reflection levels set on keycaps, tyres, lens
  bores, chrome and paint did anything. They now do, most visibly on laptop
  keyboards, which are black again rather than grey.
- The bus shelter's glass was both transmissive and transparent, which rendered
  the whole scene a second time to tint the panes twice.

## 0.3.0 - 2026-12-25

### Added

- **The Google Pixel 11 line (`PixelMockup`, `<Pixel>`).** The library's first
  phones that are neither Apple's nor Samsung's, as a new kind with three
  variants: `11` (the default), `11pro` and `11proxl`, each a line of its own.
  - Bodies are Google's published 152.8 × 72.0 × 8.6 mm, 152.7 × 71.9 × 8.4 mm
    and 162.7 × 76.5 × 8.5 mm, around the panels at their published pixels and
    density. The rest is measured off the Google Store's front, back and side
    renders.
  - The camera bar is one glass-covered plateau with three lenses, the
    HiLight and a microphone: 1.9 mm off the back on the 11, whose telephoto
    sits behind a rectangular window, and 4.0 mm on the Pros.
  - `PIXEL_COLORWAYS[variant]` holds the finishes: Obsidian, Frost, Pistachio
    and Hibiscus on the 11, and Canyon, Fog, Obsidian and Olive on the Pros.
  - `statusBar` draws Android's own bar. That is a third status bar platform,
    `'android'`, beside `'ios'` and `'oneui'`: an outline battery, and no
    percentage unless you ask for one.

  Its dimensions are exported from `react-3d-mockups/core` as
  `PIXEL_VARIANTS`, with `PIXEL_DEFAULT_VARIANT`, `PIXEL_METRICS` and
  `PIXEL_FRAMING`.
- **Galaxy S26+ (`<GalaxyMockup variant="s26plus">`).** The size between the
  two the catalog had: the published 158.4 × 75.8 × 7.3 mm body around a 6.7″
  3120 × 1440 panel, 384 × 832 logical. It is the S26 with a bigger panel
  rather than a scaled-up S26. In Samsung's to-scale pair the cameras, keys
  and wordmark are the same size on both, so here they are too.
- **iPhone 17e (`<IPhoneMockup variant="17e">`).** Apple's March 2026 entry
  model, drawn from Apple's own dimensional drawing: 146.7 × 71.5 × 7.8 mm, a
  6.1″ 390 × 844 display, one 48MP lens standing on the back glass with no
  plateau round it, and no Camera Control. It has a notch rather than a
  Dynamic Island, the first here to, and the status bar sits in the taller
  strip iOS keeps clear for one. Black, White and Soft Pink.
- **HomeView (`HomeViewMockup`, `<HomeView>`).** Apple's smart-home display,
  on sale since 13 November 2026, as a new kind with both retail forms:
  - **`variant="tabletop"`** (the default): the display on its stainless-steel
    hinge over the domed speaker base, with the perforated grille band and the
    USB-C port flush in it on the back. A new `tilt` prop sets the hinge angle
    from 0° (upright) to 60°, defaulting to 20°. The display turns on a steel
    sleeve fixed square to its back, about a point just behind it, so at full
    tilt its top edge reaches past the back of the base, as the real one's
    does.
  - **`variant="wall"`**: HomeView (Wall Mounted), the 9.8 mm slab alone, with
    its two USB-C connectors on the back.

  The face is Apple's published 145.5 mm square. The tabletop stands
  173.2 × 96.0 mm when upright and Apple gives 136.7 × 130.2 mm fully
  reclined; the model is 173.2 × 96.0 and 136.7 × 130.0. Within that face:
  - the 7″ square panel is 1088 px at 220 ppi, so the default screen is
    544 × 544 (the panel at 2x; Apple has published no point size), the
    library's first square one, and there is no `orientation` prop;
  - the panel sits behind a black glass border about 10 mm wide;
  - the camera and a microphone are at the top, a microphone is on each side
    and a fourth on the back, and the speaker grille runs along the bottom
    edge and up its two corners.

  The hinge, the dome and both grilles are measured off Apple's spec drawings
  and the AR model on its product page. Colorways come from
  `HOMEVIEW_COLORWAYS[variant]`: `silver`, `starlight`, `rosepink` and
  `spacegray` for the tabletop, `silver` and `spacegray` for the wall model.
  Its dimensions are exported from `react-3d-mockups/core` as
  `HOMEVIEW_DISPLAY`, `HOMEVIEW_WALL`, `HOMEVIEW_BASE`, `HOMEVIEW_GRILLE` and
  `HOMEVIEW_HINGE`.
- **Galaxy Tab S12 Ultra.** `GalaxyTabMockup` gains `variant="tabs12ultra"`,
  announced 30 September 2026. Samsung publishes the Tab S11 Ultra's body to
  the tenth of a millimetre (326.3×208.5×5.1 mm) around the same 14.6"
  2960×1848 panel (924×1480 logical), and launch and review photography
  show the same U-shaped notch, two rear rings and flash, so the model is
  the S11 Ultra's geometry under the new name, in the same Gray and Silver.
  It is now the current model of the Galaxy Tab S Ultra line, so the S11
  Ultra folds under "older models" in the docs; the family default stays
  `tabs11`.
- **Galaxy Tab S12+ (`<GalaxyTab variant="tabs12plus">`).** Samsung's 12.6″
  tablet from September 2026, a size the catalog has not had before (there
  was no Tab S11+), so it starts its own `Galaxy Tab S+` line and supersedes
  nothing. Published 289.5 × 187.8 × 5.3 mm body and 2800 × 1752 panel on
  the family's half-scale dp grid, 876 × 1400 (1400 × 876 in landscape). It
  has the S11's layout at a larger size: a uniform ~9 mm bezel with the front
  camera in it rather than a notch, one rear ring and flash, and the S11's
  keys at the camera end. The USB-C is on the opposite short edge. Gray and
  Silver. The rest of the detail is measured off Samsung's and GSMArena's
  orthographic renders. The family's default stays `tabs11`.
- **MacBook Pro 14″ and 16″ with PROLED XDR display** (`variant="proled14"`,
  `"proled16"` on `Laptop` / `LaptopMockup`), Apple's October 2026 OLED
  touchscreen Pros. Each is a new body (310.8 × 216.3 × 15.0 mm and
  355.5 × 244.2 × 16.0 mm) around a taller panel at the same 254 ppi, so the
  default desktops are 1512×993 and 1736×1133. There is no notch: a Dynamic
  Island floats just below the top edge instead, drawn over your content as
  the notch is, and measured off Apple's product imagery at 11.8 × 6.2 mm
  because Apple publishes no size for it. The bezels are 4.2 mm, the lid
  logo glows, and the editing keys carry symbols. Both come in Space Black
  and Silver. They are product lines of their own, so the mini-LED
  `pro14` / `pro16`, which Apple still sells, stay current rather than
  folding away as older models. `LaptopSpec` gains an optional `island`
  (`IPhoneSpec.island`'s `{ width, height, offsetY }`), which a spec carries
  instead of a `notch`, never with one, plus `glass.rim` for the thinner
  bezels and `logo.lit`.
- **The iPad mini (A20 Pro, October 2026).** `IPadMockup` gains
  `variant="ipadmini"`, the catalog's first iPad mini, in a line of its own
  (so nothing is superseded and the family default stays `ipadpro13`): the
  published 195.3 × 132.6 × 5.4 mm body, the 8.5" 2316×1512 OLED panel at
  326 ppi (756×1158 logical, the 2x grid, as Apple has not listed the point
  size yet) behind a uniform 7.4 mm bezel with 7.4 mm display corners, the
  front camera on the landscape edge 12.8 mm off centre, one lens with a
  True Tone flash below it, Touch ID in an 18.5 mm top button with both
  volume keys at the far end of the same edge, the Pencil Pro window, no
  Smart Connector and no speaker holes (its Acoustic Display plays through
  the glass), in Midnight and Starlight. Apple has not published its
  dimensional drawing yet, so the detail geometry is measured off Apple's
  straight-on product renders, with the camera module from the A17 Pro
  mini's drawing. `TabletSpec` gains three optional fields, inert on every
  other tablet: `frontCamera.offsetY`, a `flash` on the single-lens camera,
  and `edge: 'top'` keys in `sideButtons`.

### Changed (breaking)

- **`IPhoneSpec.rearCamera.frame` is optional.** The 17e's camera has no
  pedestal, so its spec has no `frame`, and `rearCamera.style` gains
  `'lens'` to say so. Code that reads `IPHONE_VARIANTS[v].rearCamera.frame`
  for any variant now has to allow for `undefined`; the rendered components
  are unaffected. `island` gains an optional `notch` for the same phone.
- **`FoldSpec` measures a book-fold once, unfolded.** A folded Fold or Duo is
  now the unfolded body with its cover half swung shut (see the hinge fix
  below), so everything that rides a half is given once, in the unfolded
  body's coordinates, and the folded copies are gone. If you read these off
  `FOLD_VARIANTS` / `IPHONE_DUO_VARIANTS`: `rearCamera.open` is `rearCamera`,
  `bottomEdge.open` is `bottomEdge`, and `logo.open.x` / `.y` are `logo.x` /
  `.y`; `rearCamera.closed`, `bottomEdge.closed` and `logo.closed` have no
  replacement. `closed.body` keeps the published folded `width`, `height` and
  `depth` and drops `radius`, `hingeRadius` and `bevel`, which shaped a body
  that is no longer drawn. Three numbers moved to what the published figures
  leave over: `closed.gap` is 0.7 mm on the Fold 8, 0.6 mm on the Fold 8
  Ultra and 0.9 mm on the iPhone Duo (each had the Fold 7's 0.4 mm, and a
  fattened folded slab to make up the thickness), and the Duo's
  `hinge.overhang` is 1.8 mm, which is what makes its folded width the
  published 84.1 mm.
- **A folded foldable's hinge corners are square.** The folded bar used to
  round all four corners; the two along the hinge are now the square ends
  the rails have at every other angle, since a rail that runs straight
  across the hinge when the device is open cannot be round-cornered there
  when it is shut. The iPhone Duo's 4.3 mm hinge-end radius went with it.
  Folded renders change accordingly, and the folded Flip now shows its two
  lens rings as hardware rather than as discs printed on the cover screen.

### Changed

- **`Billboard` has more structure, but stays simple.** The face sits in a
  trimmed frame, the catwalk and its rails are galvanized against the painted
  steel, the floodlights are LED heads on arms, the pole stands on a concrete
  footing, and four stringers and the torsion tube give the back some relief.
  There are no bolts, gussets or bracing: from any normal viewing distance
  they were noise around the face.
- **Street furniture and shopfronts are modelled piece by piece.** Five objects
  whose hardware was plain blocks and cylinders now have the parts the real
  ones are made of. No prop changes, and every live region keeps its size and
  place, but the bodies look different enough that a visual regression test
  will notice.
  - `BusShelter`: three glass bays clamped to rear columns, where there was
    one sheet, under a roof with rafters, a recessed soffit and a light bar.
    The bench is four timber slats on shaped steel legs, and the lightbox has
    a framed door with a lock.
  - `Storefront`: panelled stall risers on a slate plinth, scrolled brackets
    under a stepped cornice that runs round all four sides, and a door with a
    kickplate, a proper pull handle and a lock.
  - `DOOHTotem`: slatted louvres where there were flat dark bands, a trim
    round the cover glass, a light sensor, and a service seam and lock on the
    side.
  - `RollupBanner`: a teardrop base cassette with sculpted end caps and rubber
    feet, in place of a squashed cylinder, and a three-section telescoping
    pole.
  - `AFrameSign`: each panel is two full-length stiles and two rails with the
    grain running along each, so the seam where the legs joined is gone. Leaf
    hinges replace the plain barrels, and folding steel stays the webbing.
- **Glass and gloss reflect the studio.** `PosterFrame`'s `glazing` and
  `Magazine`'s `glossy` laid a fixed white gradient over your design, which
  stayed put however the object turned. Both are now a physically lit film,
  faint head on and bright at a grazing angle, whose highlights move as the
  camera does. `IDCard`, `DOOHTotem` and the `BusShelter` posters have the
  same film over their live faces. The credit card's laminate already worked
  this way, and the material is now exported from `/core` as
  `createSurfaceSheenMaterial`.
- **Print and packaging bodies have a surface, not just a colour.** Nine
  objects were lit as one flat colour wherever your design does not print,
  which is what gave them away as renders. They now carry procedural grain,
  drawn in code at load with nothing to download:
  - `Book`: a page block whose head, tail and fore edge show their leaves,
    and a buckram weave on the cloth that resolves as you move in on it.
  - `Magazine`: the trimmed block's three open edges show their leaves.
  - `MailerBox` and `ShoppingBag`: mottled kraft fibre.
  - `PosterFrame`: a fibrous kraft dust cover, with a sawtooth hanger on the
    top rail and a felt bumper in each bottom corner.
  - `AFrameSign` and the `BusShelter` bench: timber grain.
  - `IDCard`: a ribbed polyester lanyard.
  - `VinylRecord`: the groove band is shaded anisotropically, so it throws
    the radial wedges of light a pressed record does instead of reading as
    a black disc with rings drawn on it.

  Live regions are unchanged in size and place; only the bodies around them
  differ. A pale `color` (a white bag, white-top board, a painted sign) keeps
  the relief and takes no tint, since bleached and painted stock shows no
  grain. Each of the first eight imports costs about 1 KB gzip more (the
  record about 0.1 KB), devices and every other object nothing. The grain is
  exported from `/core` for your own r3f meshes: `grainMap(FIBRE, 2)` and
  `grainNormal(FIBRE, 2)` return a white-based tint `map` and a `normalMap`
  for the `FIBRE`, `SHEETS`, `WEAVE` and `WOOD` grains, and
  `grainTint(FIBRE, color, 2)` is the `map` that leaves pale stock alone.

- **Print and packaging hardware.**
  - `PosterFrame`: the optional mat has a 45° bevel showing its white core,
    and the hanger on the back has real teeth and brass tacks.
  - `IDCard`: the two halves of the lanyard drape out of a ribbed crimp, which
    hangs from an oval link, and the hook's gate has a thumb lever.
  - `ShoppingBag`: the handles are twisted three-ply cord with a round section
    all the way over. They were a stretched ring, which flattened the cord.
    The twist is a new `/core` grain, `CORD`.
  - `VinylRecord`: the dead wax and the outer rim are mirror gloss, the label
    has its pressing ring, and the inner sleeve has clipped corners.
  - `Book`: striped burgundy and cream headbands, where they were one red.
  - `ProductBox`: a faint paperboard fibre, and a tuck-flap seam with a thumb
    notch when the top is unprinted.
- **`Bus` mirrors hang from curved tubes**, not two square bars meeting at a
  corner.

- **Device details that read as drawn rather than made.**
  - **Phone, foldable and tablet cameras.** Every lens barrel now steps down
    to its glass in fine chamfered rings, each catching its own arc of light,
    where it was a smooth dark funnel and the lens read as a black disc with
    a bead in the middle.
  - **MacBook Touch ID.** The sensor is a shallow dish inside a fine tactile
    ring, so a crescent of light moves round it as the laptop turns. It was a
    flat disc in a ring of one even grey, which read as an icon printed on
    the key.
  - **Watch straps.** Both ends of the Ocean Band and the Galaxy bands are
    rounded tongues. They were capped flat, so the end that stands past the
    buckle looked cut off. `sweptStrapGeometry` takes a `tip` for this.
  - **Galaxy Tab cameras and flash.** These are now the same machined rings
    and flash the phones have, in place of stacked flat discs.
  - **Rolled edges.** The iPad Pro's camera pod, the Fold's camera plateau and
    the Studio Display's enclosure and stand shade as one continuous
    highlight instead of visible bands. The helper is exported from `/core`
    as `smoothShaded`.
  - **Studio Display ports.** Each has a metal sleeve and a contact tongue.
  - **Milk carton.** The sealed fin carries the heat seal's crimp on both
    flanks and is one thickness end to end; the block at each end is gone,
    and `MILK_CARTON.fin.knuckle` with it.

  These cost a device import 0.1 to 0.2 KB gzip, the Studio Display 0.3 KB
  and the carton nothing. The signage, gloss and hardware work above costs
  `BusShelter` 1.6 KB, `VinylRecord` 1.0 KB, and `ProductBox`, `RollupBanner`,
  `PosterFrame`, `Storefront`, `DOOHTotem` and `IDCard` 0.7 to 0.9 KB each.
  Every other object pays 0.3 KB or less.

### Fixed

- **The Galaxy S26 line's finishes.** Both phones were offered in the S25
  line's colours, which no S26 was ever sold in. All three now come in the six
  Samsung sells: Black, White, Sky Blue, Cobalt Violet, Silver Shadow and Pink
  Gold, sampled from its renders. An id that is gone from
  `GALAXY_COLORWAYS` (`navy`, `icyblue`, `mint` and the Ultra's four
  `titanium…` ones) still works and still gives the colour it gave; the S26's
  `cobaltviolet` and `silvershadow` are real finishes, and are now Samsung's
  shades of them. A phone with no `color` is unchanged. The Ultra's frame is
  also described as what it is, aluminum rather than titanium.
- **The Dynamic Island's camera was at the wrong end in landscape.** The
  island turned with the panel but the lens inside it did not, so on its side
  an iPhone showed the camera where the other end of the pill should be.
- **The PROLED MacBook Pros' panel and lid corners.** The panel carried the
  mini-LED Pro's corners, 3.8 mm at the top and square at the bottom. Apple's
  product bezel drawing for the PROLED Pros has 6.0 mm on all four, and on
  both sizes, so `display.radius` (and the screen region `mockupInfo`
  reports) is now 6.0 mm on every corner. The lid and base outline rendered
  7.4 mm at the 45° point against the drawing's 10.7 mm, concentric with
  the panel. It now renders 10.7 mm (`footprint.radius` 0.172, 12.45 mm
  nominal, since `roundedRectShape`'s quadratic corners reach 0.854 of it).
  The mini-LED Pros and the Airs are unchanged.
- **The Studio Display's corners and edge-to-edge glass.** The enclosure's
  corners rendered 9.5 mm at the 45° point against 4.7-5.0 mm in Apple's
  2026 bezel drawing, and its 2.5 mm edge bevel plus a glass sheet inset
  from the flat face showed a 1.9 mm ring of aluminium round the front,
  where the drawing has black glass to under 0.2 mm of the outline. The
  corner now renders 4.85 mm, the bevel is 0.35 mm, and the glass covers
  the whole flat face, concentric with it, as the component's description
  always said.
- **A foldable's outer corners changed shape as the hinge reached flat.** The
  flat pose draws one slab with `roundedRectShape`'s quadratic Bézier
  corners; every other angle drew two halves with circular-arc corners of
  the same radius, which sit about 4% of the radius further in on each axis.
  So at `openAngle={180}` every free corner snapped tighter than it was a
  degree before - too small to see on a Fold's 2 mm corners, plain on the
  iPhone Duo's 8 mm ones, and present on the Flip. The hinged halves are now
  traced with the same Bézier corners, so they are the flat slab cut in two.
  The flat pose is unchanged.
- **A foldable jumped as its hinge left 0.** `openAngle={0}` and
  `openAngle={false}` rendered a second, separately built model of the
  folded device, and `openAngle={1}` rendered the hinged one, which did not
  arrive where the first one sat. Between those two frames the spine stood
  3.5 mm further out on a Fold and 4.6 mm on a Flip (a half-round as thick
  as the whole device, where the folded one had a shallow cap), the folded
  bar's hinge corners went from round to square, the cover display's bezel
  changed from black glass to the body colour, and the cover screen was torn
  down and rebuilt, losing its state. On the Flip the folded model was also
  mirrored: the side keys, the SIM tray, the speaker and the mics were on
  the opposite rails from every other angle, and the lenses were flat discs
  that became hardware a half-degree later. The folded pose is now the
  hinged rig at 0°. The hinge housing no longer stays centred on the crease:
  the two back shells close around it as the device shuts, so its axis
  slides in between the halves and only `hinge.overhang` of it is left
  standing proud of the folded stack - the motion is `hingeSpine` in
  `react-3d-mockups/core`. The Fold's cover half is the cover display's
  glass across its whole outer face at every angle, as it was only when
  shut. Folded, each device now comes within about a tenth of a millimetre
  of its published width and thickness.
- **Small jumps at the flat end of the swing too.** The last twentieth of a
  degree before flat still swaps two half-screens for one seamless one, and
  more than the screen changed with it: the Flip's crease shadow, drawn at
  full strength at every angle short of flat, vanished, and the metal lip
  round the Flip's back panes and the dark groove across both devices' backs
  appeared. The shadow now deepens with the fold from nothing, and the
  hinged halves carry the lip and their own sides of the groove, so the flat
  pose is where the hinged one arrives. What is left at that swap is a
  pixel wide: the hairline where the two halves meet, on the rails and down
  the crease, which the one-piece flat body and its one screen do not have.
- **The SAMSUNG engraving on the spine fades in and out** as the shells
  uncover it, instead of appearing at one angle.
- **A book-fold on its side keeps its shadow under it as it opens.** In
  landscape the ground line switched formulas three degrees into the swing
  and dropped a body's thickness there. It now follows the hinge.
- **The Fold's lit cover screen draws its own camera hole.** While the cover
  display was lit and the hinge was open at all, the dark screen's glossy
  punch lens showed through the lit one as a grey disc.
- **Credit card: the back's debossed lettering looked like wireframes.** On
  a card with no back design, each stroke of the embossing's reverse was
  drawn as its own flat capsule, so every joint showed the rounded end of
  each stroke meeting there. The strokes now sort by depth and read as solid
  pressed characters.
- **Bus shelter: the flag's pole ran through its sign.** The pole was thicker
  than the panel and centred on it, so it showed down the middle of both
  faces. The sign now hangs off the side of the pole on two clamps.
- **Storefront: the corner posts stood above the roof.** They ended about
  34 mm over it. They now stop under the cornice.
- **ID card: the lanyard flickered above the crimp**, where its two halves
  crossed in the same plane. They are now separate layers.
- **Product box: the glue seam flickered through a printed left panel**,
  because both were drawn at the same depth. The seam is now drawn only on
  bare stock.
- **Studio Display: a dashed line flickered across the stand**, where the foot
  and the arm overlapped. The foot now ends inside the arm.
- **Watches: the short strap ran on past the buckle.** On the Galaxy Watch 8
  and 9, the Galaxy Watch Ultra 2 and the Ultra 4's Ocean Band it now stops at
  the buckle's hinge bar, and the tongue pivots from that bar rather than the
  opposite one. `band.pinStrapEnd` changed to match in those specs.
- **Shopping bag: the handle cords came through the board.** Each cord drew a
  dark line down the outside of an unprinted back, and stood in front of the
  glued patch meant to cover it. The cords now run inside the wall, under
  their patches.
- **Screens off their glass in Safari and on iPhone.** A live screen could
  be drawn tens of pixels away from the display it belongs on in WebKit
  (every iOS browser and desktop Safari). The
  Galaxy Watch explorer on a 430 px wide iPhone put the watch face about
  30 px above its glass. The HTML bridge maps camera space in world units,
  so a screen sat a few pixels in front of a perspective eye hundreds of
  pixels away, and WebKit's sub-pixel rounding of an odd or fractional
  canvas size (WebKit bug 263454) was multiplied some 70 times on the way
  to the page. The bridge now scales camera space so each screen sits on
  the perspective plane (`screenDepthScale`, new in `react-3d-mockups/core`
  for other bindings), which leaves the projection unchanged and the
  rounding at its own size.

## 0.2.0 - 2026-10-14

### Added

- **Experimental: screens that take input (`experimentalScreenInput`).** On
  `MockupCanvas` and every one-liner mockup. Clicks, hover, wheel and touch
  scrolling, typing and focus reach the screen content as they do on the
  page, iframes included. Each screen's DOM stacks above the canvas and is
  clipped every frame (`clip-path: path(evenodd, …)`) to the part of it no
  hardware covers, traced from the pixels the canvas leaves transparent for
  it, so a laptop's base still hides the bottom of its display from below.
  Screens last took input by raycasting, which could only show or hide a
  whole screen; this clips per pixel instead. A tap is the content's and a
  drag still turns the model, unless the content claims it (form controls,
  `data-mockup-no-rotate`, or a pointer it captures with `setPointerCapture`)
  or `screenDrag={false}` - on the mockup, or on one slot - leaves every drag
  on the screen to the content. It costs a synchronous canvas readback per
  screen per drawn frame and about 2 KB gzip, loaded only once a screen takes
  input, and the screens join the accessibility tree. The name says it: it
  may change or go away in any release. Try it at `/harness/screen-input` on
  the docs site.
- **`CreditCardMockup` and `CreditCard`: a payment card with real embossing.**
  An ISO/IEC 7810 ID-1 card (85.60×53.98×0.76 mm, 3.18 mm corners) with
  live full-bleed `front` and `back` faces, measured under the new
  `creditCard` kind, checked against photographs of real cards. The print
  sits under a gloss laminate that picks up the studio lights as the card
  turns (`finish="matte"` for soft-touch), round a white core at the cut
  edge (`edgeColor`). Over the print stand a 13×11.4 mm EMV contact plate,
  `chip="gold"` or `"silver"`, etched with its contacts and set in its milled
  cavity over the ISO/IEC 7816-2 contact field; and the `number`, `name` and
  `expiry` embossed as raised geometry up to 0.46 mm high - flat crests
  carrying silver, gold or any colour of foil `tipping` (or `'none'`, which
  shades the print instead) on shoulders that slope into the print. The
  number is in a Farrington 7B-style face centred 21.42 mm above the bottom
  edge, the name and expiry in the ISO/IEC 7811-1 name-and-address area with
  a printed "VALID THRU" legend, and the back carries their mirrored,
  debossed impressions beside the magnetic stripe and the signature panel.
  `emboss="flat"` prints the lines in a thin line instead, as most new cards
  do, and `emboss={false}`, `chip={false}`, `stripe` and `signature` turn
  their piece off. The lettering is a stroke font in the core
  (`STROKE_FONT`, `layoutStrokeText`, `normalizeStrokeText`): no font files
  and nothing to download. Accented letters are transliterated (José embosses
  as JOSE); characters it still has no glyph for are dropped with a one-time
  development warning.
- **Device lifecycle, and a way to retire old models.** Every device variant
  now belongs to a product line in `DEVICE_LINEUP`
  (`react-3d-mockups/core`), with the month it was announced, and
  `deviceLifecycle(kind, variant)` says where it stands:
  - `current`: the newest model in its line;
  - `superseded`: a newer model in its line is in the catalog. Today that is
    the iPhone 17 Pro and Pro Max, the Galaxy Z Fold 7 and Z Flip 7, Apple
    Watch Series 11 and Galaxy Watch 8. Superseded models are fully supported;
  - `deprecated`: scheduled for removal, with the release that removes it.

  A deprecated model logs one development warning naming its replacement. A
  removed one throws an error that points to its replacement, through
  `REMOVED_DEVICES`. Nothing is deprecated yet. CONTRIBUTING.md has the
  deprecation and removal process. The docs sidebar and gallery now show the
  newest model of each line, with the older ones one click away.

- **`TVSetProps` and `DOOHTotemSize`**, named after their components.
  `TVProps` and `DoohTotemSize` stay as aliases. `MockupRegions<K>` is the
  region map `mockupInfo(kind)` returns for a kind.
- **More warnings in development**, each logged once:
  - a mockup whose container has no height, which leaves it 0 px tall and
    invisible;
  - a `color` that is a colorway id of another variant (`color="coralred"` on
    a Flip 8), naming the variants that have it;
  - a slot of another mockup (`<AFrameSignMockup.Back>` inside
    `<BookMockup>`), which used to land on any region with the same name and
    is now ignored;
  - a canvas whose WebGL context the browser dropped (see below).

### Changed (breaking)

- **`BusMockup`'s curb-side ad is a queen-size panel**, 586×200 by default
  (was 960×200). The curb side used to mirror the street side's king-size
  panel, which ran across the rear door, so the door's glass drew over the
  left third of the art. The queen panel sits between the rear door and the
  front wheel arch, at the street side's print density. Lay curb-side art out
  for 586×200, or use `coverage="full"`, which is unchanged.
- **`catalog.json` is version 2.** The Fold and Flip rows carry `openAngle`
  (version 1 named a nonexistent `open` prop, so every folded row measured
  the open screen), the iPhone Duo is enumerated open and folded in both
  orientations, and the TV by variant: 95 rows. Code that filtered on
  `props.open` should filter on `props.openAngle`.
- **`mockupInfo(kind).regions` is typed per kind.** `mockupInfo('book')
  .regions.cover.px` typechecks, a misspelt region name is a type error, and a
  region with several surfaces (the van's `licensePlate`) is an array. Code
  that narrowed the old `RegionInfo | RegionInfo[]` union by hand may need
  the narrowing removed.
- **`XMockup.info()` and `XMockup.regions` are no longer optional** on the
  built-in mockups, and `info()` requires its argument where the kind needs a
  size (`CustomPanelMockup.info({ size })`); calling it without one used to
  typecheck and then throw.

### Changed

- **Importing one mockup ships only that mockup.** The ESM build is one file
  per module instead of one bundle, so `"sideEffects": false` lets an app's
  bundler drop everything an import does not reach. Importing `BookMockup`
  used to ship the whole library (~135 KB gzip); it is now about 15 KB, and a
  device about 60 KB, most of it the CSG engine the devices share. The docs'
  import-cost table is measured from the published build.
- **The main entry works in a Server Component.** Only the component modules
  carry `'use client'`, so `mockupInfo`, the colorways and the specs import
  from `react-3d-mockups` into server code as well as from
  `react-3d-mockups/core`. They used to be client references the server could
  not call.
- **`gl`, `onCreated`, `dpr` and `pauseWhenOffscreen` are mockup props.** They
  always reached the canvas at runtime, but TypeScript rejected them on a
  `*Mockup`.
- **`BusShelterMockup` and `MailerBoxMockup` frame the surface your content
  is on.** The shelter's camera used to face the inner poster, so bare
  children were on the face turned away; the mailer's looked at its lid edge
  on. Both now show the primary region at the default pose.
- **`MailerBoxMockup` prints every panel at one density**, `resolution` being
  the lid's width, and `mockupInfo` reports the 520 px the lid renders (it
  said 513).
- **Sourcemaps no longer embed the sources**, which were 4.5 MB of the
  package's 7.7 MB.

### Fixed

- **An unknown `variant` throws an error that names it.** A misspelt variant
  on a device component, or passed to `mockupInfo`, used to throw a TypeError
  from inside the scene or the metrics resolver. It now throws `unknown
  variant "…"` and lists the variants that exist. The TV, which used to fall
  back to its default design, does the same.
- **No console errors when a screen mounts.** Every screen logged "Attempted
  to synchronously unmount a root while React was already rendering" in
  development, twice under StrictMode, because drei's `<Html>` unmounted its
  React root inside React's commit. Screens now mount through their own
  portal (adapted from drei's `<Html>`), which gives every mount its own root
  and unmounts an outgoing one after the commit.
- **A canvas whose WebGL context is lost comes back.** Browsers drop the
  oldest contexts when a page holds too many; such a canvas stayed blank. It
  now shows an empty placeholder and starts a fresh renderer the next time it
  scrolls into view.
- **A bad millimetre `size` fails by name.** `CustomPanel` and `CustomBox`
  without a `size`, or any object given a zero, negative or non-finite
  dimension, used to render nothing and measure `Infinity`. They throw an
  error naming the component and showing a valid size.
- **A foldable's half pane reports the whole display to `useSurface()`**, not
  the fraction of it that half shows, so content laid out from it spans the
  fold correctly while the device is partly open.

## 0.1.1 - 2026-10-02

### Changed

- **The README, which is the package's npm page, says the package is in active
  development** and that its API may change over the next few weeks. 0.1.0
  shipped without that notice.

## 0.1.0 - 2026-10-02

First release: 33 procedurally generated devices and 24 objects (print,
packaging, out-of-home formats, vehicles, a TV, and custom-size panels and
boxes), the live-DOM screen bridge, the measurement API (`mockupInfo`,
`useSurface`, the generated catalog), and the docs site.

**In active development.** The API may change over the next few weeks.
Breaking changes are listed in the [changelog](https://github.com/area-is/react-3d-mockups/blob/main/CHANGELOG.md)
with what to change; pin an exact version
(`npm install --save-exact react-3d-mockups`) if you need it to stay put.

## Before 0.1.0

What changed in this repository while the package was being built, before its
first publish. Each entry compares against an earlier unpublished build, not a
version on npm, so there is nothing here to migrate. All of it is in 0.1.0.

### Added

- **The September 2026 Apple generation: six new devices.** `IPhoneDuoMockup`
  is new - Apple's first foldable, on the wide Z Fold 8's passport shape: the
  same `openAngle` pose vocabulary as `FoldMockup` (open, shut, or any Flex
  angle between), a landscape 7.6" inner panel (890×626 logical) with *no*
  camera hole because the inner FaceTime camera sits under the glass, a 5.4"
  cover screen (466×678) with the camera hole in its top-right corner, the
  horizontal two-lens plateau with its mic and flash and the Apple badge on
  the camera half's back, the volume keys on that half's top edge, Touch ID
  in the side button, near-square hinge corners beside round free ones, a
  mirror-polished titanium frame, a bare hinge cover with no wordmark, and
  iOS's status bar rather than One UI's. It is built on the same spec shape
  and scene body as the Galaxy Z Fold - `FoldSpec` gained a `brand`, an
  optional inner punch hole and spine emboss, per-ring finish figures and
  positions, a back badge, hinge-side corner radii, a cover display offset,
  top-edge keys and a plateau-seated flash and mic - and measures under the
  new `iphoneDuo` kind. `IPhoneMockup` gains `variant="18pro"` and
  `variant="18promax"`: the 17 Pros' chassis to the tenth of a millimetre
  under the generation's Dynamic Island, a quarter narrower, and
  colour-matched Ceramic Shield back, in Black, Silver, Glacier and Burgundy.
  `AppleWatchMockup` gains `variant="series12"` (the Series 11's case a
  millimetre wider, the generation's eight aluminium, titanium and ceramic
  finishes) and `variant="ultra4"` - the 49 mm titanium case the Ultra 3
  introduced, with its raised crown guard, the orange-ringed crown,
  the orange Action button on the left flank (orange whatever the finish,
  because on the hardware it is), a flat crystal over the 422×514 panel
  (211×257 logical) and the buckled Ocean Band; watch keys can now sit on
  either flank. `LaptopMockup` gains `variant="neo13"`, the MacBook Neo 13":
  the first notchless MacBook in the catalog - `LaptopSpec.notch` is optional
  now and a `bezelCamera` puts the camera in the bezel above the 2408×1506
  panel (1204×753 logical) - on a body a hair smaller and thicker than the
  Air 13's, with keycaps colour-matched to the aluminium (`LaptopSpec.keycaps`),
  two USB-C ports and no MagSafe, in Silver, Blush, Citrus and Indigo. Every
  body and panel figure is Apple's published dimension, and the detail
  geometry is measured off Apple's own product-bezel drawings (see
  `agent-outputs/model-review-2026-09-apple.md`).

- **`delayCapture`: frame-accurate video and screenshots.** A mockup draws
  asynchronously in three places - react-three-fiber starts the renderer
  after mount, WebGL redraws on the next animation frame, and each screen is
  a React root of its own that commits after the scene and then waits a frame
  to be placed on the glass - and a tool photographing the page could see
  none of it. Rendered with Remotion, the first frame of a freshly mounted
  mockup came out with no device or a bare screen hole, on different frames
  each render. `delayCapture` (on `MockupCanvas` and every `*Mockup`) is
  called with a reason whenever a frame is on its way that is not drawn yet,
  and returns the function the canvas calls once it is: wire it to Remotion's
  `delayRender`/`continueRender`. While it is set the canvas never pauses off
  screen. The helpers behind it, `takeCaptureHold` and `createCaptureHolds`,
  are in `react-3d-mockups/core`; `examples/remotion` renders a reel with it.

- **`coverScreenUntil` on `FoldMockup`, `FlipMockup` and `IPhoneDuoMockup`**
  (and their bare components): the hinge angle up to which the cover display
  stays lit as the device opens, before your content moves to the inner
  display. Defaults to 30°, where Android's reference foldable swaps; `90`
  keeps the cover on through the half-open tent pose, `0` swaps the moment the
  hinge moves. `mockupInfo` and `.info()` measure whichever display it lights.
  The rule lives in core as `coverScreenLit` and `COVER_SCREEN_UNTIL`.

- **`time`: the stage's motion on your clock.** `autoRotate` and `float` ran on
  the browser's clock, and a video render draws frames out of order across
  several tabs, so each landed on a different point of the spin and the bob
  (and the float's phase was random per mount). `time` (seconds, on
  `MockupCanvas` and every `*Mockup`) makes both a function of it:
  `autoRotate` turns the camera as far as it would have by then, whether or
  not `controls` is on, and `float` samples its bob at that time with a fixed
  phase. Reduced motion does not hold them still on a clock you drive. The
  math is `turntablePosition` and `autoRotateSpeed` in `react-3d-mockups/core`.

- **Render control on every mockup.** `frameloop` (`'demand' | 'always' |
  'never'`), `pauseWhenOffscreen`, `gl` (merged over `CANVAS_GL_DEFAULTS`) and
  `onCreated` on `MockupCanvas`; `frameloop` is advertised on every `*Mockup`
  and the rest route through to the canvas. See *Changed (breaking)* for the
  new defaults.

- **Accessibility.** The canvas is exposed as an image with an accessible name:
  `label`, defaulting on each mockup to what it shows ("3D mockup of an
  iPhone"). `screenAccessibility` decides whether screen content is in the
  accessibility tree. With `controls` on the canvas is focusable: the arrow
  keys turn and tilt it, `+`/`-` zoom when `zoom` is on, and Home puts the
  camera back (`TumbleControlsHandle.reset()` does the same from code).

- **React context reaches the screen.** A screen renders in its own React root,
  which used to start with no context at all: a theme, an i18n provider, a
  router or a query client above the mockup was invisible to the component on
  the glass. Every context the screen can see is now bridged into that root.

- **A development warning for an opaque canvas.** A `<Canvas>` with
  `gl={{ alpha: false }}`, a `scene.background` or `<color attach="background">`
  paints over every screen in it, silently. The first screen rendered in one
  now says so, once, outside production builds.

- **The 2026 Samsung generation: five new devices.** `FoldMockup` gains
  `variant="fold8"` - the generation's new *wide* form factor, folding open
  around the same vertical hinge into a landscape 4:3 tablet (1020×770
  logical, the one display in the catalog whose unrotated pose is wider than
  tall) - and `variant="fold8ultra"`, the Fold 7's chassis carrying the
  sharper 2504×2256 inner panel on the same 820×910 grid. `FlipMockup` gains
  `variant="flip8"` (6.9" main panel on the same grid, unchanged cover).
  `GalaxyWatchMockup` gains `variant="watch9"` (the Watch 8's case, new
  internals) and `variant="watchultra2"` - the 47 mm titanium cushion
  squircle with its 1.52" 498×498 dial, wider strap and the orange Quick
  Button, which stays orange whatever the case finish because on the
  hardware it is. Each variant ships its retail colorways, and every body
  and panel figure is the published hardware dimension.

- **`statusBar` on phones, foldables and tablets.** `<IPhoneMockup statusBar />`
  draws the iOS bar; the Galaxy phones, both foldables and the Galaxy Tabs draw
  One UI's. Pass an object to set the clock, the meters, the carrier or the ink
  (`statusBar={{ time: '14:05', battery: 0.42, batteryPercent: true }}`).

  It is placed from the hardware rather than from a constant: every device
  already carries its front-camera geometry, so the glyph row is centred on the
  Dynamic Island or the punch hole and the band is symmetrical about it - on
  every variant, at whatever `resolution` you set, and including the Z Fold's
  off-centre inner hole. The two platforms differ in layout, not just styling:
  iOS centres the clock in the ear left of the island and the meters in the ear
  right of it, One UI sets both flush to their insets. Landscape has no cutout
  in the way, so both fall back to a plain strip.

  The Flip's cover screen is deliberately excluded - One UI's cover face has its
  own clock and no status bar - as are laptops, monitors, watches and every
  print object.

  `statusBarLayout()`, `statusBarMetrics()` and `resolveStatusBarContent()` are
  exported from `react-3d-mockups/core` for bindings outside React, and
  `<StatusBar>` from the package root for anyone composing one by hand.

- **`MilkCartonMockup` / `MilkCarton`**: a gable-top beverage carton
  (95×241×95 mm, the US half-gallon, resizable in millimeters via `size`):
  poly-coated board walls, the roof folded up to a ridge, an ear fold pinching
  each end inward the way a real carton's excess board folds, the sealed fin,
  and a ribbed screw cap on the front roof panel (knurled from the same
  `gearShape` the watch crown is). Live surfaces on all four walls plus
  both roof panels; the cap rides over the front one the way a real spout
  rides over the print. Measures as `mockupInfo('milkCarton')`.
- **Reduced-motion support.** `autoRotate`, `float` and the `LEDText`
  animations hold still when the visitor's system asks for reduced motion.
  Gestures are untouched. The hook is exported as `usePrefersReducedMotion`.
- **`mockupRegions(kind)`**: the regions a kind advertises, without measuring.
- Unit tests (`npm run test`) covering registry invariants, measurement
  defaults, colour derivation and framing fallbacks.
- `sync-device-table.mjs` now also compares each modelled aspect against the
  hand-maintained Panel column, the one check `devices:sync` cannot satisfy by
  rewriting the columns it verifies.
- **The TV's `frame` variant grew a real back**, proportioned from Samsung's
  published One Connect placement: an inset rear plate whose rim seam is the
  visible gap around the edge, the recessed One Connect bay with the slim
  connector and its cable groove running both ways, the TV controller nub at
  the lower right corner and a faint wordmark. Wall-mount hardware is
  deliberately not modeled.

### Changed (breaking)

- **Mockups render on demand.** `frameloop` defaults to `'demand'`: a mockup
  draws when something changes - a drag and the damping after it, zoom,
  `autoRotate`, `float`, a prop change, a resize - and nothing at rest. It used
  to draw every frame forever, at the full cost of the scene. A composed
  `<MockupCanvas>` whose children animate themselves in `useFrame` needs
  `frameloop="always"`, or a call to r3f's `invalidate()`.

- **Off-screen and hidden canvases stop drawing.** `pauseWhenOffscreen` is on by
  default: a canvas scrolled out of view, or in a background tab, keeps its last
  frame and draws nothing until it is back. Turn it off for an offscreen capture.

- **`powerPreference` is the browser's default.** It was hard-coded to
  `'high-performance'`, which on a dual-GPU laptop wakes the discrete GPU for a
  decorative element. Opt back in with `gl={{ powerPreference: 'high-performance' }}`.

- **Screens are hidden from assistive technology by default.** Each screen
  layer is `aria-hidden` and `inert`: its demo headings were landing in the
  page's outline and its links in the tab order. Pass
  `screenAccessibility="visible"` for a screen whose text appears nowhere else.

- **Print objects print onto their own stock.** On the objects whose `color` is
  the material their surfaces are printed on - `Brochure`, `BusinessCard`,
  `IDCard`, `GreetingCard`, `ProductBox`, `MailerBox`, `MilkCarton`,
  `ShoppingBag`, `VinylRecord`, `CustomPanel`, `CustomBox`, `Bus`, `Van` and
  `SemiTrailer` - `surfaceBackground` now defaults to `color` instead of white.
  Whatever your content leaves clear is the card, the board, the bag or the
  paint, so a transparent logo prints onto kraft without a second prop.
  Full-bleed opaque artwork looks exactly as before. To keep a white ground
  under transparent content, pass `surfaceBackground="#ffffff"`. Objects whose
  `color` is hardware around a separate sheet (frames, signs, the billboard) and
  the book's cover still default to white.

- **Peer ranges are bounded:** React `^19`, `@react-three/fiber` `^9`,
  `@react-three/drei` `^10`, `three` `>=0.179.0 <0.187.0`. They were open-ended,
  so npm would have installed a future drei 11 or fiber 10 - which the screen
  bridge's reliance on drei's `<Html>` internals is unlikely to survive - without
  a warning. Ranges widen as new versions are tested.

- **`three-bvh-csg`, `three-mesh-bvh` and `its-fine` are dependencies**, no
  longer bundled into `dist`. An app now installs and can dedupe or update them
  like any other package, rather than carrying a private copy of
  `three-mesh-bvh` beside drei's.

- **The package is now `react-3d-mockups`.** It was `area-3d-mockups`; nothing
  else moved, so the change is one line in your manifest and one in each import.

  ```diff
  - import { GalaxyMockup } from 'area-3d-mockups'
  + import { GalaxyMockup } from 'react-3d-mockups'
  ```

- **`open` is now `openAngle` on `FoldMockup`/`FlipMockup`** (and `Fold`/`Flip`,
  and in `mockupInfo('fold' | 'flip', …)`). It matches `LaptopMockup`'s existing
  `openAngle`, and it says what the number means. No alias is kept, as the
  package has not been published.

  ```diff
  - <FoldMockup open={110} />
  + <FoldMockup openAngle={110} />
  ```

### Changed

- **Watch bands and the Apple Watch Ultra, checked against product photos.**
  Both families' straps were straight boxes where the hardware was: a buckle
  frame and keeper standing off a curved band as rigid slabs, reading from
  the side as blocks floating beside the strap. The buckle frame (and the
  Ocean Band's titanium loop) is now bar stock bent round the strap it sits
  on, wrapping its edges, in the case's metal, with a rounded tongue; the
  Galaxy's keeper is a moulded sleeve right behind the buckle. The bands
  leave the case through the case end rather than off the back edge - the
  Galaxy's halfway up, falling away at 45° as in Samsung's side render - and
  thicken at the root. The Ocean Band has its moulded ridges, one every
  6.7 mm, with stadium holes cut across it in the troughs; the Galaxy Sport
  Band is 21.8 mm of constant width (it tapered from a 33 mm lug to 16 mm)
  with ten holes across it at Samsung's 5.2 mm pitch. The Ultra 4 has barrel
  flanks under a flat raised lip, rounder corners, a Ø9.6 mm crown of a score
  of coarse lobes, a round-ended crown guard with the side button in a
  pocket and the mic drilled through it, the ten-hole speaker grille, mic and
  siren port on the left in place of two slots, a bright orange Action button
  (at full metalness it read as dark red), and a black ceramic sensor dome.
  The Series has two speaker slots, a Ø7 mm crown and a longer side button.
  Geometry only - no prop changed. The core gains `bendAlongStrap`, and
  `gearShape` a `'lobed'` profile. The `watch`, `watch-ultra4` and
  `watch-ultra2` visual baselines moved.

- **Watch backs, checked against product photos.** Every back was a dark
  disc with two green dots; it is now the real one, laid out in the spec
  (`WatchBack`) and drawn by a new `CaseBack` component. Apple's sensor sits
  under an all-glass crystal whose outer band is the electrode, split across
  the middle: on the Series a Ø25.5 mm crystal standing a hair proud of the
  body-colour back, four LEDs at the quarters and four lenses between them;
  on the Ultra a sunburst of ribs round eight windows and a centre lens, on
  its ceramic dome, with four pentalobe screws. Samsung's is a polished,
  split metal puck round a small dark window - a metal sensor disc, the LEDs
  at the quarters and diamond photodiodes between - with a vent and four
  tri-wing screws; the Watch Ultra 2's sits on a darker round plate and has
  copper band releases. Every back has its band-release button by each lug
  and the model line engraved round the sensor. The fine print is drawn into
  canvas textures; what catches light is geometry. Front views are
  unchanged.

- **Apple cameras, rebuilt to Apple's dimensional drawings.** At a grazing
  angle, as in a turning shot, every Apple lens read as a pale metal cup: the
  bore walls and elements under a glossy smoked cover caught the studio
  lights. Each lens is now built the way Apple draws it. The collar rolls over
  at its top edge onto a flat top and stands its real height: 1.88 mm on the
  17 Pros, 2.11 mm on the 18 Pros (it was 1.2). A glossy black lip crowns just
  above the glass and carries the thin highlight line in the macro shots. The
  sapphire is clear, flush with the collar and reflects little, turning a
  darker lavender-grey at a grazing angle. Under it are a black mask, the
  barrel's dark face, a bore and the front element well below the glass, so
  the optics shift against the collar as the phone turns. The 18 Pro's main
  camera shows its six-blade iris.
  - **The 18 Pros:** their camera was a copy of the 17 Pros'. It now has
    Apple's own figures: Ø16.58 collars (was Ø16.20), a 2.78 mm plateau (was
    2.55), Ø6.90 flash and LiDAR, a Ø1.15 mic, and the telephoto 0.13 mm
    further out.
  - **The 17 Pros:** collars are Ø16.20, where they were Ø15.97 on the Pro and
    Ø16.27 on the Pro Max.
  - **Collar finishes:** the Pros' collars are the plateau's own anodized
    aluminium. The 17's are bead-blasted aluminium, where they were polished.
    The Air's and the Duo's are polished and two-tier, with a raised inner
    collar.
  - **Flash and LiDAR:** the flash is flush, a frosted Fresnel window in a
    polished rim. The LiDAR is flush black glass.
  - **iPad Pro:** the camera module is the back's bead-blasted aluminium where
    it was glossy grey. Its flash, LiDAR and ambient light sensor match the
    iPhones'.
  - **Unchanged:** the Galaxy lenses.
- **MacBook keyboards, checked against Apple's top-down renders.** The keys
  stood on a flat deck, so at an angle the gaps between rows read as pale
  aluminium and the caps as grey slabs. The keyboard now sits in a well
  milled 1.2 mm into the deck (R4.9), with its tops just under the deck line.
  - **The well:** its floor is the Pro's black tray, or on the Air and Neo
    the deck's aluminium in the keys' shade.
  - **Spacing:** caps are 1.5 mm apart (2.1 mm between top faces), where the
    gap was 2.5 mm, at Apple's 19.0 × 18.5 mm pitch.
  - **Caps:** a darker satin finish, near-black under studio light where they
    read mid-grey.
  - **Touch ID:** a Ø9.5 mm disc in a thin metal ring, where it was a grey
    disc.
  - **Legends:**
    - letters and words at Apple's sizes;
    - modifier words in the outer corner;
    - the ▲ ▼ keys split by a hairline;
    - the editing keys on the M5 Airs and the Neo carry ⇥ ⇪ ⇧ ⌫ ↵ (new
      `legends` spec field).
  - **Keyboard and trackpad positions** now follow the renders. Most moved 2
    to 6 mm; the 15" Air's keyboard sat 12.5 mm too far back. The Neo's
    trackpad is 116 × 72.5 mm.
  - **Pro grilles:** they run the well's height on a 0.94 mm square grid.
- **A re-render no longer rebuilds the studio lighting.** drei's
  `<Environment>` re-renders its cube map whenever its children change
  identity, and three.js then re-filters it into PMREM mip levels, and the
  canvas mapped its light formers inline, so every render of `MockupCanvas` -
  every prop change - paid for a new environment. Invisible at rest, a hitch
  in the prop explorer, and most of the frame in a video render, where props
  change every frame: on SwiftShader, 12 frames of a turning phone went from
  112 s to 25 s. The formers are built once now.

- **The contact shadow redraws only when something under it moves.** It used to
  re-render the scene into its shadow map every frame (drei's `ContactShadows`
  default) - roughly half the triangles of a mockup frame. Orbiting moves the
  camera, not the object, so dragging, zooming and auto-rotating now leave the
  shadow alone; `float` or a caller's own animation still updates it.

- **Machined geometry is cached.** The CSG pass that cuts ports and speaker
  holes ran again on every mount; its result is now remembered, keyed by the
  input geometry, so a model coming back into a carousel or a docs example
  scrolling back into view skips it.

- **Damping settles.** The drag's damping used to decay forever through motion
  far below a pixel; it now stops once less than 1e-4 rad is left, so an
  on-demand canvas stops drawing about two seconds after a flick.

- **A screen inside a hidden group is hidden.** A device under
  `<group visible={false}>` left its DOM screen floating on its own; the screen
  now follows the scene graph's visibility.

- **One stylesheet for every screen.** Each screen injected its own copy of the
  screen-layer CSS; it is now a single hoisted `<style>`.

- **The zoom control is one pill: −, the level, +.** It replaces the stack of
  two round buttons with the percentage between them. The level is a button
  now and puts the camera back to 100%. The pill keeps the overlay's dark
  glass by default and reads `--mockup-overlay-bg`, `--mockup-overlay-border`,
  `--mockup-overlay-fg` and `--mockup-overlay-font` first, so a page can dress
  it in its own chrome without a stylesheet from the library.

- **A plain scroll over a zoomable mockup scrolls the page.** With `zoom` on,
  a two-finger scroll on a trackpad (or a bare mouse wheel) used to zoom the
  camera and swallow the scroll. Now only a pinch zooms - on a trackpad, in
  Safari's gesture events as well as the ctrl-wheel the other browsers send -
  and ctrl or ⌘ with a mouse wheel does the same. The step follows the
  delta, so a pinch is continuous and a wheel notch still moves.

- **The iPhone camera hardware is modelled from Apple's macro photography**,
  not just from the accessory drawings, which stop at the plateau. Lens collars
  are wider (the bore is 0.72 of the collar radius, as measured off the retail
  shots) with a rolled shoulder that carries the bright arc every product photo
  has; the optics are two elements rather than one, so the studio softbox
  reflects as a compact coating flare instead of a white band across the whole
  lens, tinted per lens because the coatings are. The flash is a domed phosphor
  window in a glassy margin instead of a flat cream disc, and the LiDAR scanner
  and the mic beside it are no longer the same dot: one is black glass, the
  other a drilled hole.
- **The 17 Pro / Pro Max back is anodized aluminum, not glass**, and its camera
  plateau is that unibody's own shelf, so both take the same matte finish. The
  plateau used to carry a clearcoat of its own, which put a bright rim around
  its whole outline and made it read as a glossy tile stuck onto the phone. The
  Ceramic Shield charging window below it is now the only glossy panel on a Pro
  back, which is the contrast the two-tone design is built on.
- **Peer dependencies now state what actually works**: `react`/`react-dom`
  `>=19` (react-three-fiber 9 and drei 10 both require React 19, so `>=18` was
  unsatisfiable) and `three` `>=0.179.0` (the bundled CSG engine's floor).

### Fixed

- **A foldable no longer looks switched off while it opens.** The cover
  display went dark at the first half-degree of hinge travel and the inner
  display took the content, but at small angles that one still faces its own
  other half - so for the first third of every opening nothing was lit that
  the viewer could see. On the hardware one of the two is lit at every angle;
  the cover now stays lit, on the back of the cover half, until
  `coverScreenUntil`.

- **The Flip's folded cover wore its lenses mirrored.** The rings drawn on
  the cover screen read the spec's half-local `x` as if seen from the front,
  but the cover is that half's back: folded, the lenses sat top-right, and
  half-open (where the 3D modules draw them) top-left. Both now sit top-left,
  where the retail Flip has them with the hinge at the bottom.

- **The Remotion recipe compiles and holds its frames.** It passed
  `pauseWhenOffscreen` to a one-liner mockup, which does not accept it in
  TypeScript, and relied on timing alone for its frames to be complete. It
  now uses `delayCapture` and `time`, and keeps `frameloop` at `'demand'`
  (`'always'` only made every render tab redraw between captures).

- **The `camera` prop is live.** react-three-fiber reads it once, when it
  creates the camera, so changing it later did nothing - a dolly or a zoom
  driven from props silently stood still. A new `position` or `fov` now
  moves the camera there, looking at the stage center. Values are compared,
  not the object, so a re-render that passes the same numbers leaves a
  dragged camera where the visitor put it.

- **Screens render under `@react-three/fiber` 9.8.** Fiber 9.8.0 mounts the
  scene inside `<Canvas>`'s own commit, and there drei's `<Html>`, which
  re-roots the same wrapper element once events connect, clears its own new
  screen with the old root's late teardown. Every screen stayed blank, and
  9.8 is the only fiber that accepts React 19.3. Each screen's `<Html>` is now
  keyed by its portal target, so the new root gets a fresh wrapper. Checked
  under fiber 9.7.0 and 9.8.0, and 9.8.0 with React 19.3. In development, 9.8
  still logs React's "synchronously unmount a root" warning once per screen,
  from drei's cleanup; it is harmless.

- **No console warnings from the CSG engine.** `three-bvh-csg` 0.0.18 passes
  `three-mesh-bvh` 0.9 a deprecated option, which printed twenty-odd
  `maxLeafSize` warnings on a page of devices. The library no longer lets that
  reach the console.

- **Package metadata points at the right places**: the repository is
  `area-is/react-3d-mockups` (it named the old `3d-mockups`), and the homepage
  is the docs site.

- **`<ProductBox>` prints its top panel.** The panel sat under the tuck flap's
  mesh, so `<ProductBox.Top>` rendered as blank board whatever was passed to
  it. It now sits on the flap.

- **The phone cameras now match the retail hardware.** Every rear camera was
  reviewed against Apple's and Samsung's product photography and the
  hands-on close-ups, and four things were wrong:

  - *Lens interiors rendered pewter grey.* The front element and the smoked
    cover glass reflected the stage's white softboxes hard enough to wash out
    glass that every photo shows as near-black. Both are toned down, so a bore
    reads as dark glass with one crisp highlight and the coating flare.
  - *Every iPhone wore the Pro's collar.* The iPhone 17's rings are the thin,
    glossy colour-matched rims of the glass-backed models and the iPhone Air's
    the mirror titanium of its frame; both used to render as the Pro's broad
    matte anodized collar. The Pros keep the matte collar at the width Apple's
    close-ups show. The specs now carry `ringFinish` and `ringCollar`, so each
    variant says which it is.
  - *The camera pedestals had a hard, banded step around them.* The 17's pill,
    the Air's bar and the Pro's forged plateau now roll into the back with one
    smooth fillet - the full raise of the pedestal, or the fillet width where
    that is narrower (`wall` on the Pro specs) - with smooth normals on the
    extrusion so the roll shades as a curve rather than a stack of bands.
  - *The Galaxy S26's rings followed the rail.* They are dark chrome on every
    colourway - the white and mint phones were getting silver rings - with the
    hairline rims and the taller bump of the hands-on photography; the Ultra's
    second-column tele rings thin out to match. Samsung's flash was a flat
    cream disc on the S26, S26 Ultra, Fold and Flip; all four now carry the
    same domed LED window the iPhones already had.

- **The iPhone 17 Pro and Pro Max rear lenses rendered inside out.** Their
  collars stand 0.7 mm proud of the camera plateau, but `LensRing` laid the
  bezel, barrel, front element and cover glass out at fixed depths behind the
  collar face - depths larger than that collar is tall. Every one of them sank
  into the plateau, which is a solid, so each lens came out as a black annulus
  around a disc of *body-coloured pedestal*: glass the same colour as the
  phone, on the two models whose cameras are the reason to look at the back.
  The stack is now laid out as fractions of the collar's height and closed with
  its own opaque floor, so a 0.5 mm collar and a 2 mm one both show a real bore
  and neither can show the surface it stands on. Lens `pupil` values above 0.45
  were also being clamped away, which had been quietly flattening the iPads'
  wide front elements.

- **A hinge angle near flat snapped to flat and flickered.** The flat
  single-screen pose claimed everything from 177° up, so three degrees of travel
  all rendered fully flat (a slider felt magnetised to 180), and each crossing
  of that edge swapped one live screen for two, tearing down the DOM and
  flashing the content. Around the boundary a drag re-crossed it repeatedly. The
  flat pose now claims only genuinely flat angles (`FLAT_EPSILON`), so every
  angle renders its own pose and dragging below flat never rebuilds a screen.

- **`railColor` derived rails in the wrong colour space.** Its HSL constants
  were fitted against sRGB values sampled from retail product photography, but three's
  HSL accessors default to the linear working space, so every custom `color`
  produced a rail far too light and too saturated: a Navy back returned
  `#66718e` instead of `#414a60`. Named retail colorways were unaffected
  (they carry a measured `frameColor`).
- **`mockupInfo('van')` and `mockupInfo('bus')` measured the wrong surface.**
  Both resolvers treated an omitted `coverage` as the full wrap while the
  components default to the panel, so the measurement API reported a 5.9 m
  elevation for a van rendering its 3.9 m panel.
- **`mockupInfo('tv')` ignored `size`.** The resolver read an `inches` prop
  no component passes, so every TV measured at the 65″ default.
- **Shared tablet and watch framings fell back to the wrong family.** A
  default `<GalaxyTabMockup />` grounded its contact shadow at the iPad Pro
  13″ extent. `IPAD_FRAMING`, `GALAXY_TAB_FRAMING`, `APPLE_WATCH_FRAMING` and
  `GALAXY_WATCH_FRAMING` are now built per family.
- **`TVSetMockup`, `AppleWatchMockup`, `GalaxyWatchMockup` and
  `GalaxyTabMockup` were missing `.info()` and `.regions`.** Their wrapper
  shells re-attached slots but dropped the measurement statics.
- **A non-tuple `camera` prop broke zoom.** A `THREE.Camera` or `Vector3`
  produced `NaN` orbit limits; `cameraDistance` now validates its input and
  falls back to the stage default.
- **The Galaxy Z Flip 7 cover panel was ~1% too tall**, rendering a 316×353
  screen where its own diagonal and pixel grid give 316×349.
- **The Fold and Flip drew a dark crevice down the display at every flex
  angle.** Each half-screen's depth mask is held a hair inside its own outline
  (`SCREEN_MASK_INSET`), and with the halves abutting at the fold line those
  insets paired into a strip of un-cleared canvas showing the dark glass
  beneath - where the real bent panel is one continuous surface. Each half now
  overhangs the fold line by `CREASE_OVERLAP` (~0.7 mm), so the planes and
  their masks overlap across the crease and both show the shared virtual
  display's own pixels there.
- **The Fold's landscape flex pose windowed each half onto the wrong content.**
  The left half lands at the bottom of the upright landscape content but showed
  the top, so crossing the flat-open threshold mirrored the content across the
  crease.

- **Apple's product bezels as the benchmark for the whole Apple catalog.**
  Measured against the bezel drawings on Apple Design Resources, the display
  corners were too round on every iPad (now 5.6 mm on the Pros, 3.4-3.6 on
  the Airs, 4.6 on the iPad), too tight on the iPhone 17 Pro (10.4 mm, with
  the Pro Max's 12.6 mm body corners) and too round on the Apple Watch Series
  11 (8.0 mm, on the 32.4 × 38.6 mm panel Apple's 1196 mm² implies); the
  MacBook Air 13 and 15 top bezels were 2.6-2.9 mm too deep and their top
  display corners too round (3.9 mm now, 3.8 on the Pros, with the Pro 16's
  5.6 mm top bezel); the iPhone 17, Air and 17 Pro Dynamic Islands were
  0.5-0.6 mm low and the 17 Pro's a millimetre narrow (20.65 mm); and the
  Studio Display's panel corners are square. The older Apple specs carry the
  corrected numbers; nothing about their API changed.
