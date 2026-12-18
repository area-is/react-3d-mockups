# Device lineup and model review (December 2026)

**Date:** 2026-12-18 · **Commit:** `7e4e989` (main) · **Researcher:** Claude Code

> **Bottom line:** since the [October report](device-lineup-research-2026-10.md), only
> **one new screen** has shipped from Apple or Samsung: **Apple HomeView**, on sale since
> 13 November. It is now the strongest addition to make. Everything else from November and
> December is a non-screen product (HomePod mini 2, Apple TV 4K, AirPods, Galaxy Buds,
> display-less Galaxy Glasses), a finish on a model we already have (Apple Watch Series 12
> (RED) is the Natural titanium case), or China-only (Samsung W27). No new hardware has
> been announced in December so far.
>
> On the models, Apple has since published official product bezels for three models the
> catalog had to measure without them: the PROLED Pros and the iPad mini from October, and
> the Watch Ultra 4 from September. Measured against those bezels:
>
> - The **iPad mini** matches.
> - The **Watch Ultra 4** matches.
> - The **PROLED MacBook Pros** have the wrong panel corners. Apple rounds all four at
>   about 6.0 mm. The model has 3.8 mm at the top and square corners at the bottom.
> - The PROLED lids are also too tight at the corners: 7.4 mm on the model against 10.7 mm
>   in Apple's drawing.
> - The **Studio Display** enclosure corners are about twice as round as Apple's: 9.5 mm
>   against 4.9 mm. Its face also shows a 1.9 mm aluminium ring that Apple's
>   edge-to-edge glass does not have.
>
> Apple's new **Studio Display XDR** bezel shows the same face as the 2026 Studio Display.
> That makes the XDR a stand variant of a model we already have, not a new model.

**Update, same day:** the three corner fixes are applied in this PR (see *Applied* under
each finding). HomeView is added in this PR too, as a new mockup kind (see *Applied*
under its section).

## Scope and method

Same question as the earlier reports: which Apple and Samsung screens are missing from the
catalog, now checked for 31 October to 18 December 2026. The catalog was read from
`DEVICE_LINEUP` in `packages/react/src/core/lifecycle.ts`. Launches were checked against
vendor pages first, then launch coverage. Rumoured dates are marked as rumours.

The model review has two parts:

1. **Bezel measurement.** This follows the method of the
   [September Apple review](model-review-2026-09-apple.md). Apple's product bezels are
   head-on PNG renders with the screen cut out as transparency. They were downloaded from
   [Apple Design Resources](https://developer.apple.com/design/resources/#product-bezels)
   and measured from the alpha channel.
   - **Scale** comes from the panel's native pixel density. Every cutout came out at exactly
     the panel's pixel count: 3024 × 1986, 3472 × 2266, 1512 × 2316, 422 × 514 and
     5120 × 2880.
   - **Corners** are given as the equivalent circular radius at the 45° point (r_eq),
     interpolated sub-pixel from the alpha channel.
   - **The model** was measured from its specs and from harness renders. The screen surface
     is clipped with CSS `border-radius`, so its corners are circular and the spec value is
     r_eq. Body outlines use `roundedRectShape`, whose quadratic corners reach only about
     0.85 r at 45°. Those corners were therefore measured on renders: face-on for the
     Studio Display, and the closed lid from above for the MacBooks.
   - **Control.** The same scripts were run on the mini-LED MacBook Pro bezel the model was
     fitted to in September. They return 3.6 mm top panel corners against the model's
     3.76 mm, and square bottom corners, as modelled. So the method reproduces an accepted
     fit to about 0.2 mm.
2. **A visual pass.** Fifteen harness renders, covering every device family front and back.
   This found nothing new at hero distance. That agrees with the
   [November review](model-realism-2026-11.md), which left the devices alone.

### What we model today (38 devices)

| Family | Variants in the catalog |
| --- | --- |
| Galaxy phones | S26, S26 Ultra |
| Galaxy foldables | Z Fold 7, Z Fold 8, Z Fold 8 Ultra, Z Flip 7, Z Flip 8 |
| iPhone | 17, Air, 17 Pro, 17 Pro Max, 18 Pro, 18 Pro Max, Duo |
| MacBook | Air 13″, Air 15″, Pro 14″, Pro 16″, Neo 13″, Pro 14″ / 16″ PROLED XDR |
| iPad | Pro 13″, Pro 11″, Air 13″, Air 11″, iPad 11″, iPad mini |
| Galaxy Tab | S11, S12+, S11 Ultra, S12 Ultra |
| Watches | Apple Watch Series 11, Series 12, Ultra 4 · Galaxy Watch 8, Watch 9, Watch Ultra 2 |
| Displays | Studio Display 27″ (2026) |

---

## Part 1: what shipped since 30 October

### Apple

| Date | Product | Screen? | For the catalog |
| --- | --- | --- | --- |
| 30 Oct | HomePod mini 2 | No. The lit top surface ("Sound Glow") is not a display | Nothing |
| 6 Nov | OLED iPad mini, PROLED MacBook Pro 14″ / 16″ | Yes | Already modelled (#67) |
| 6 Nov | M6 iMac, M6 14″ MacBook Pro | Yes | Same enclosures. The 14″ is `pro14`. The iMac is a standing gap (below) |
| **13 Nov** | **HomeView** (tabletop and wall) | **Yes, a 7″ square panel** | **Add: a new kind** |
| 13 Nov | Apple TV 4K | No | Nothing |
| 30 Nov / 1 Dec | (PRODUCT)RED collection: Series 12 titanium, HomePod mini 2, AirPods Pro 3, AirTag | Watch only | Nothing. See below |
| Dec | iOS / iPadOS / macOS 27.3, services, holiday deadlines | — | Nothing |

#### HomeView: shipped, and now the top candidate

HomeView went on sale on 13 November at $299, after reviews on 12 November. Its figures
match what the October report took from the pre-order spec page:

| Model | Size (mm) | Weight | Display | Colours |
| --- | --- | --- | --- | --- |
| HomeView (tabletop) | 145.5 wide · 136.7–173.2 tall · 96.0–130.2 deep (all vary with tilt) | 952 g | 7″ (6.98″ measured) square, 1088 × 1088 at 220 ppi, rounded corners, 500 nits | Silver, Starlight, Rose Pink, Space Gray |
| HomeView (wall) | 145.5 × 145.5 × 9.8 | 286 g | as above | Silver, Space Gray |

- **Panel (derived).** 1088 px at 220 ppi is a 125.6 mm square. Its diagonal is 6.99″,
  which agrees with Apple's 6.98″. That leaves about a 10 mm border in the 145.5 mm face.
- **Logical grid.** It is still unpublished. Apple's design-resources log gained "guidance
  for Apple HomeView" on 13 October, but it is widget guidance, and no HomeView product
  bezel is listed. 544 × 544 at 2× remains a derived guess.
- **Modelling it** is unchanged from the October proposal:
  - a small `homeView` kind with `tabletop` and `wall` variants;
  - tilt as a prop, the way the laptop takes `openAngle`;
  - the first square panel, where portrait and landscape are the same.

  The October report wanted to wait for photography of the hinge and speaker base. The
  launch-week reviews (9to5Mac's, and the roundup below) now carry it.

*Applied:* `HomeViewMockup` / `<HomeView>`, kind `homeView`, with `variant` set to
`tabletop` (the default) or `wall`.

The model was reviewed after it merged and corrected against a second source, the AR
model behind "View in your space" on Apple's product page. The figures below are the
corrected ones.

- **Tilt.** `tilt` runs from 0° to 60° and defaults to 20°. Apple publishes no angle.
  60° is the tilt at which the model reaches Apple's published low pose.
- **Source.** The face comes from Apple's spec drawings, which share one scale of
  3.106 px per mm (the 452 px face is 145.5 mm). The hinge, the dome and the grilles come
  from the AR model, which is real geometry in millimetres. Turning its display about
  its own pivot gives 173.2 × 95.9 mm upright and 136.8 × 130.1 mm at 60°, Apple's
  published sizes at both ends.
- **Face.** The black glass border is 10.3 mm and the panel corner 17.6 mm. The camera
  is Ø3.2 mm, 4.8 mm below the top edge, with the microphone 6.9 mm to its left. There is
  a side microphone at mid-height and a rear one 15 mm below the top edge.
- **Display speakers.** Three rows of holes on a 2 mm hex pitch run along the whole
  bottom edge and up both corners to 8.3 mm above the bottom.
- **Hinge.** One Ø19.8 mm steel sleeve, fixed square to the slab's back. The display
  turns about a point on the sleeve's axis 70.5 mm above the desk, 7.9 mm behind the
  slab's back and 42.8 mm above its bottom edge. That gives 173.2 × 96.0 mm upright and
  136.7 × 130.0 mm at 60°, against Apple's 136.7 × 130.2 mm. The slab's edges are rounded
  by 1.3 mm, which the tilted size depends on. Tests pin both poses and check that the
  slab clears the base, and the sleeve's far end stays inside the dome, at every tilt.
- **Base.** Ø84 mm, with a 48 mm wall and the dome's apex at 91.7 mm. The grille band
  runs from 3.6 to 27.2 mm in 13 rows of holes about 2.1 mm apart. The USB-C port sits
  flush in the middle row at the back.
- **Wall model.** Apple lists "USB-C connectors" on the back and its side drawing gives
  two heights, 65.8 and 78.7 mm below the top edge. Nothing shows the back straight on,
  so the two are drawn centred.
- **Check.** The rendered model measures 173.2 × 96.3 mm upright and 136.7 × 130.0 mm at
  60°. The upright depth includes 0.3 mm of screen and port standing off the surfaces.
- **Screen.** 544 × 544 stays the derived 2× guess until Apple publishes a logical grid.
- **Docs.** Each variant gets its own page, `homeview` and `homeview-wall-mounted`, with
  six visual cases and thumbnails.

#### Apple Watch Series 12 (PRODUCT)RED: already covered

It is the titanium Series 12 in the **Natural** finish, 42 mm and 46 mm. The (RED) marks are
an anniversary engraving on the back and on the band's pin, plus a red Sport Band. The case
is not red. `series12` already has `natural` among its colorways, and the Series wear the
Solo Loop, so nothing changes. A red band colour is the most that could be added.

### Samsung

| Date | Product | Screen? | For the catalog |
| --- | --- | --- | --- |
| 29 Oct (sale Nov) | W27 (China only) | Yes | The Z Fold 8 Ultra's body, with gold accents and red or blue finishes. One market; a colorway at most |
| early Nov | Galaxy Buds On | No | Nothing |
| fall 2026 | Galaxy Glasses (Gentle Monster, Warby Parker) | **No display** by design. A micro-LED model is rumoured for 2027 | Nothing |
| Dec | One UI security updates | — | Nothing |

Samsung has announced no phone, tablet or watch since the Tab S12 series on 30 September.
There is still no Tab S12 FE or Tab S11 FE.

---

## Still missing from earlier reports

All of these are still current, and none has a `DEVICE_LINEUP` row. Two are now cheaper
than before, because Apple publishes drawings for them.

| Device | Since | Why it is worth it | What changed |
| --- | --- | --- | --- |
| **Studio Display XDR** | Mar 2026 | 27″ 5K at 120 Hz, beside the Studio Display | **Apple's bezel shows the same face** (below), so it is a stand variant of the existing model |
| **iMac 24″** | 2021 (M6, Nov 2026) | A stand-mounted 4.5K screen, seven colours | Apple publishes an iMac bezel in all seven colours. It measures 549.5 × 463.3 mm, against the published 547 × 461 |
| **Galaxy S26+** | Feb 2026 | The S26 design at 158.4 × 75.8 × 7.3. The only missing size of Samsung's flagship | — |
| **iPhone 17e** | Mar 2026 | The only notched iPhone on sale; single camera | — |
| Galaxy S26 FE | Sep 2026 | Own body (161.6 × 76.9 × 7.4) and camera island | — |
| Galaxy Watch 8 Classic | Jul 2025 | Rotating bezel | — |
| Apple Watch SE 3 | Sep 2025 | The older rounded-square case | — |
| Galaxy Book6 family | Jan 2026 | New family, four bodies | — |
| Galaxy Z TriFold | Dec 2025 | Two hinges; discontinued | — |

**Studio Display XDR against the Studio Display.** Apple's two 2026 bezels are the same
picture from the stand up:

- enclosure 624.2 × 363.1 mm;
- panel 596.5 × 335.6 mm with square corners;
- borders 13.8 mm on all sides;
- enclosure corners 4.7–5.0 mm.

The stands differ. The Studio Display's blade shows its cable cut-out through the gap
under the enclosure; the XDR's does not. Apple's XDR spec page lists:

- 623 mm wide, 478–583 mm tall (105 mm of height travel) and 214 mm deep on its stand;
- tilt from −5° to +25°;
- 8.5 kg;
- on VESA, 362 × 623 × 33 mm and 6.3 kg.

So the work is a height-adjustable stand and the colorways. It needs no new face.

`StudioDisplayMockup` has no `variant` today and is not a `DeviceKind`. The XDR therefore
needs a decision first: a `variant` axis, which would also bring it into
`DEVICE_LINEUP` with lifecycle, or a narrower `stand` prop.

## Not out yet (as of 18 December 2026)

| Product | Expected | Status |
| --- | --- | --- |
| Galaxy S27 series | January–February 2027 | No Unpacked invite yet; dates are rumours (early January from one tipster, February from others) |
| iPhone 18, iPhone 18e, iPhone Air 2 | spring 2027 | Unchanged from earlier reports |
| Galaxy Z TriFold 2 | mid-2027 | Supply-chain reports; an earlier date is one tipster's claim |
| Galaxy Glasses with a display ("Haean") | 2027 | Rumour |
| Larger HomeView (~9″, motorised arm) | 2027–28 | Rumour |

---

## Part 2: the models against Apple's new bezels

Apple's design-resources page now offers bezels for every device the catalog had to
measure from product photography or a stand-in:

- MacBook Pro with PROLED XDR Display (14″ and 16″, Silver and Space Black);
- iPad mini (A20 Pro);
- Apple Watch Ultra 4.

### Verified: no change needed

| Device | Figure | Apple's bezel | Model |
| --- | --- | --- | --- |
| iPad mini | Panel | 117.80 × 180.44 mm | 117.81 × 180.45 |
| | Panel corners (r_eq) | 7.18 mm | 7.42 |
| | Body | 132.3 mm wide | 132.6 (published) |
| | Front camera on the long edge | centre 12.5 mm above the middle; ambient-light dot 6.7 mm further on | 12.8 mm; the dot is noted in the spec and not modelled |
| Watch Ultra 4 | Panel | 32.88 × 40.05 mm | 32.89 × 40.06 |
| | Panel corners (r_eq) | 8.78 mm | 9.04 |
| | Case edge to panel, left | 4.29 mm | 4.3 |
| PROLED 14″ / 16″ | Panel | 302.4 × 198.6 / 347.2 × 226.6 mm | same |
| | Dynamic Island | 11.8 × 6.4 mm (11.7 on the 16″), centre 4.8 mm below the panel top, 1.6 mm gap above | 11.75 × 6.2 mm at 4.6, 1.5 mm gap |
| | Side bezels | 4.6 mm in the drawing, 4.2 at the published width* | 4.2 |

\*Apple's MacBook drawings run about 0.8 mm wider than the published lid. The mini-LED
14″ is 313.4 against 312.6, and the PROLED 14″ 311.6 against 310.8. The outer edge's
highlight is drawn half a millimetre proud on each side.

The September review used the Ultra 3 bezel as a stand-in for the Ultra 4. That was right:
Apple's own Ultra 4 drawing agrees with the model. The island is within 0.2 mm, which is
inside the photo-measurement error the October commit quoted. Adopting Apple's
11.8 × 6.4 mm at 4.8 mm is optional.

### Findings

Ranked by how visible each is in a normal hero shot.

#### 1. PROLED MacBook Pro: the panel corners are the mini-LED's, not the PROLED's (high)

![MacBook Pro 14″ PROLED XDR, bottom-left panel corner: Apple's bezel against the model at the same scale](device-lineup-research-2026-12/proled14-panel-corner-bottom.jpg)

![MacBook Pro 14″ PROLED XDR, top-left panel corner: Apple's bezel against the model at the same scale](device-lineup-research-2026-12/proled14-panel-corner-top.jpg)

| Corner (r_eq) | Apple, 14″ | Apple, 16″ | Model (both) |
| --- | --- | --- | --- |
| Panel top | 6.04 / 6.06 mm | 5.98 / 5.97 mm | 3.76 mm |
| Panel bottom | 5.99 / 6.00 mm | 5.98 / 5.97 mm | **0 (square)** |

The spec copied the mini-LED drawing's corners and says so in its comment: "the PROLED's
imagery cannot tell its panel corners from the art's". Apple's own drawing now settles it.
The OLED panel is rounded alike on all four corners, as on iPad and iPhone. It is not the
LCD's rounded-top, square-bottom shape.

The square bottom corners are the visible part. Content placed edge to edge, such as a
dark UI or a full-bleed image, shows two sharp corners that the real screen does not
have.

**Change:** in `MACBOOK_PRO_14_PROLED` and `MACBOOK_PRO_16_PROLED`, set
`display.radius: [0.083, 0.083, 0.083, 0.083]` (6.0 mm). This changes the screen's clip and
its occluder, not its size, so `mockupInfo` regions keep their rects. The
`laptop-proled14` and `laptop-proled16` visual baselines will change.

**Applied.** Both specs now use `PROLED_PANEL_RADIUS`, 6.0 mm on all four corners, and the
re-rendered corners match Apple's drawing at the top and the bottom. A test pins it.

#### 2. PROLED MacBook Pro: the lid corners are too tight (medium)

| Lid corner (r_eq) | Apple's bezel | Model, rendered |
| --- | --- | --- |
| PROLED 14″ / 16″ | 10.65 / 10.70 mm | 7.4 mm (`footprint.radius` 0.113, quadratic) |
| mini-LED Pro 14″ / 16″ (control) | 9.19 / 9.36 mm | 7.4 mm |
| Air 13″ (control) | 10.65 mm | 9.6 mm |

Apple's PROLED face is concentric: the 10.7 mm lid corner less the 4.6 mm drawn border
gives the 6.0 mm panel corner. The PROLED lid is visibly softer than the mini-LED lid in
Apple's own drawings, by 1.5 mm. The model gives both the same corner.

**Change:** raise `footprint.radius` on both PROLED specs to about **0.163**, then confirm
on a render. A quadratic corner with the lid's 0.008 bevel renders at about 0.9 of its
nominal radius (0.113 renders 7.4 mm), so 0.163 should render about 10.7 mm. The glass
rim follows `footprint.radius - rim`, so it stays concentric on its own.

The footprint is shared by the lid and the base. The base's plan-view corners move with
it, so check them against Apple's top-down render of the 16″ before committing. That is
the render the October commit used for the deck.

**Applied, with a correction.** A quadratic corner reaches 0.854 of its radius at 45°,
not 0.9: the corner is offset by the bevel, so it measures 0.854 (r − bevel) + bevel. At
0.163 the lid rendered 10.0 mm (14″) and 10.5 mm (16″), measured from the top at 5.4 and
4.9 px/mm. Both specs now use **0.172** (12.45 mm nominal), which works out to 10.72 mm.
Re-rendered, it measures 10.66 mm (14″) and 10.46 mm (16″, one pixel step short). The base
shares the outline, since lid and base close onto each other, and its 2 mm bevel puts its
plan corner at 10.9 mm. A test pins the lid's 45° value.

The mini-LED Pros are also about 1.8 mm tight (≈ 0.140 would match). That is pre-existing
and lower priority. The Air is within about 1 mm, which is at the edge of this method's
error at 3.2 px/mm.

#### 3. Studio Display: the enclosure corners are twice as round as Apple's (medium)

![Studio Display (2026), top-left enclosure corner: Apple's bezel against the model at the same scale](device-lineup-research-2026-12/studio-display-enclosure-corner.jpg)

| Figure | Apple's bezel | Model, rendered |
| --- | --- | --- |
| Enclosure corner (r_eq) | 4.97 / 4.74 mm | 9.46 mm (`body.radius` 0.09, 10.4 mm nominal, quadratic) |
| Panel corners | square | square |
| Border, edge to panel | 13.8 mm as drawn (the drawing's enclosure is 624.2 mm against the published 623) | 13.1 mm |
| Aluminium visible face-on | none: black from the edge, with a highlight under 0.2 mm | a 1.9 mm bright ring (`glass` inset 2.5 mm) |

The September review checked this model's overall size, not its corners. A 27″ display
with a 9.5 mm corner reads as a consumer monitor; Apple's is a tight 5 mm machined corner.

The ring is the second thing that reads as wrong. The Studio Display's front is one sheet
of glass to the edge, and the aluminium shows only on the sides. The model's glass stops
2.5 mm short, the width of the body's front bevel, so the face looks framed in metal.

**Change:**

- Set `body.radius` to about **0.047**. The 0.022 bevel still fits inside the corner.
- Keep `glass.radius` concentric with it: about 0.025 at today's 0.022 inset, and close to
  0.047 once the glass reaches the edge.
- Bring the glass to within a fraction of a millimetre of the edge. That means a smaller
  front bevel, or glass laid over it; it is a small scene change, not only numbers.

If the XDR is added, it shares this face, so fix this first.

**Applied.** The changes:

- `body.radius` is now 0.0489 (5.6 mm nominal), which renders 4.85 mm at 45°. It measured
  4.71 mm, one 0.94 mm pixel step from that, against Apple's 4.74 and 4.97.
- The front bevel is 0.35 mm (`bevel` 0.003, from 0.022).
- The glass covers the whole flat face: 5.411 × 3.142, radius 0.0459. That is the body
  inset by the bevel, so it is concentric with it.

The face-on render now shows black glass to a hairline at the edge. The component's
docstring already described this.

### Visual pass: nothing new

The visual pass rendered fifteen poses:

- the S26 Ultra and 18 Pro, front and back;
- the Fold 8 open, the Flip 8 shut, the Duo's back;
- the iPad mini, the Tab S12+ back, the PROLED 16″ at three-quarters;
- the Studio Display front and back;
- the Series 12, the Watch 9, the TV.

None turned up a defect that was both visible at hero distance and cheap to fix, beyond
the three above. The Studio Display's glass greys toward its top edge when viewed straight
on: RGB 80 at the top border, 0 at mid-height. That is environment sheen, not a material
error, and it is left alone.

---

## Recommendation

Ranked by value per unit of work.

| Item | Kind | Effort | Why |
| --- | --- | --- | --- |
| **PROLED panel corners** | Fix | **Trivial** (two lines) | The most visible error found: square bottom corners on a screen that has none |
| **PROLED lid corners** | Fix | Low | 3.3 mm too tight; check the base against the top-down render |
| **Studio Display enclosure corners and glass edge** | Fix | Low | Twice Apple's radius, and a metal ring Apple's face does not have; also the face the XDR would share |
| **HomeView** (tabletop + wall) | New kind | **Medium–High** | The only new Apple or Samsung screen since October, now shipping with photography |
| **Studio Display XDR** | New variant | Low–Medium | Apple's bezel proves the face is shared; the work is the height-adjustable stand and a variant axis |
| **iMac 24″** | New kind | Medium | Current since 2021, refreshed in November; Apple's bezel gives the face in seven colours |
| Galaxy S26+, iPhone 17e | New variants | Low | Still the cheapest phone gaps |
| mini-LED Pro lid corners | Fix | Trivial | 1.8 mm tight, pre-existing |
| PROLED island 11.8 × 6.4 @ 4.8 mm | Fix | Trivial | Optional: within 0.2 mm today |

The three fixes go together in one change. They touch only spec numbers, and the visual
cases `laptop-proled14`, `laptop-proled16` and their `-lid` poses will move. The
November report found the committed baselines do not reproduce on this environment's
Chromium. The baselines should therefore be regenerated on the machine that drew the rest,
or the change diffed against `main` rendered on the same machine, as #70 did.

**As applied:** the four PROLED baselines do reproduce here on `main`, to 0.004-0.021%.
The bus, van, storefront, `laptop` and `laptop-neo` cases do not. So only the PROLED
baselines were regenerated. Their diffs against `main` touch only the lid, base and panel
corners. The sidebar thumbnails for the two PROLED Pros and the Studio Display were
regenerated as well. A control thumbnail (`ipad-mini`) moved 30 px on this machine; these
moved 629 to 2,420 px.

### Proposed `DEVICE_LINEUP` rows

HomeView and the iMac would be new kinds, so their rows depend on the kind's design. For
the Studio Display, if it gains a variant axis:

```ts
studioDisplay: {
  sd2026: { name: 'Studio Display', line: 'Studio Display', announced: '2026-03' },
  // A line of its own: Apple sells it beside the Studio Display, not in its place.
  xdr: { name: 'Studio Display XDR', line: 'Studio Display XDR', announced: '2026-03' },
},
```

## Sources

### Apple

- [Apple Design Resources: product bezels](https://developer.apple.com/design/resources/#product-bezels): MacBook Pro with PROLED XDR Display, iPad mini (A20 Pro), Apple Watch Ultra 4 (2026), MacBook Pro (M5), MacBook Air (M5), Studio Displays (2026), iMac (M4)
- [Apple Design Resources: what's new](https://developer.apple.com/design/whats-new)
- [Apple HomeView: technical specifications](https://www.apple.com/apple-homeview/specs/)
- [Apple HomeView: tech specs (Apple Support)](https://support.apple.com/en-us/149438)
- [Apple HomeView (Wall Mounted): tech specs (Apple Support)](https://support.apple.com/en-us/149439)
- [HomeView review roundup: iClarified](https://www.iclarified.com/103482/homeview-review-roundup-strong-hardware-mixed-verdicts-on-siri-video)
- [Apple HomeView review: 9to5Mac](https://9to5mac.com/2026/11/12/apple-homeview-review-an-adorable-smart-display-that-earns-its-place/)
- [HomeView first orders arriving: MacRumors](https://www.macrumors.com/2026/11/12/homeview-first-orders-arriving/)
- [Apple launching two more new products this Friday: MacRumors](https://www.macrumors.com/2026/11/09/apple-launching-two-new-products-on-november-13/)
- [Apple launching five new products this Friday: MacRumors](https://www.macrumors.com/2026/11/02/apple-launching-five-new-products-this-friday/)
- [Apple unveils all-new (RED) collection of products: Apple Newsroom](https://www.apple.com/newsroom/2026/11/apple-unveils-all-new-red-collection-of-products/)
- [Apple announces five new (RED) products: MacRumors](https://www.macrumors.com/2026/11/30/apple-announces-five-new-red-products/)
- [Apple Watch Series 12: technical specifications](https://www.apple.com/apple-watch-series-12/specs/)
- [Apple Watch Series 12 (RED) hands-on: Forbes](https://www.forbes.com/sites/davidphelan/2026/12/05/apple-watch-series-12-red-hands-on-natural-titanium-case-exclusive-band-and-699-price/)
- [Apple announces the next generation of HomePod mini: Apple Newsroom](https://www.apple.com/gn/newsroom/2026/10/apple-announces-the-next-generation-of-homepod-mini/)
- [Studio Display XDR: technical specifications](https://www.apple.com/kg/studio-display-xdr/specs/)
- [Here's everything new Apple has coming in December: 9to5Mac](https://9to5mac.com/2026/12/02/heres-everything-new-apple-has-coming-in-december/)
- [Apple shares holiday shipping deadlines: MacRumors](https://www.macrumors.com/2026/12/15/apple-shares-holiday-shipping-deadlines/)

### Samsung

- [The Samsung W27 goes official in China: GSMArena](https://gsmarena.com/the_samsung_w27_goes_official_in_china-news-75268.php)
- [Samsung launches W27, a premium Galaxy Z Fold 8 Ultra: SamMobile](https://www.sammobile.com/2026/10/29/samsung-launches-w27-galaxy-z-fold-8-ultra-premium-version/)
- [4 new Samsung gadgets coming out soon (November 2026): SlashGear](https://www.slashgear.com/2324002/samsung-gadgets-products-coming-out-november/)
- [Samsung Galaxy Glasses: everything to know: SamMobile](https://www.sammobile.com/news/samsung-galaxy-glasses-everything-to-know/)
- [Samsung enters smart glasses and skips a display on purpose: Newsweek](https://www.newsweek.com/samsung-enters-smart-glasses-with-gemini-ai-and-skips-a-display-on-purpose-12231148)
- [Galaxy S27 release date: a five-year trend analysis: Sammy Fans](https://www.sammyfans.com/2026/12/01/samsung-galaxy-s27-release-date-a-5-year-trend-analysis/)
- [Galaxy S27 series could launch earlier: SamMobile](https://www.sammobile.com/news/galaxy-s27-series-launch-earlier/)
- [Galaxy Z TriFold 2 launch plans: Android Authority](https://www.androidauthority.com/samsung-galaxy-z-trifold-2-launch-plans-3691329/)
