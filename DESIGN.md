---
name: casualdata daily
description: One interactive data visualization a day, on a page that turns from white to black with the reader's clock.
colors:
  paper: "#FFFFFF"
  ink: "#121212"
  ink-2: "#5A5853"
  ink-3: "#8E8B84"
  rule: "#E6E4DF"
  red: "#E8341C"
  green: "#0E9F6E"
  paper-night: "#0E0E0E"
  ink-night: "#EDEBE6"
  ink-2-night: "#A8A59E"
  ink-3-night: "#66635E"
  rule-night: "#2A2927"
  red-night: "#FF5A3D"
  green-night: "#3DDC97"
  logo: "#1A1A1A"
  logo-night: "#E6E6E6"
typography:
  display:
    fontFamily: "Host Grotesk, Arial, sans-serif"
    fontSize: "clamp(28px, min(4.4vw, 6.6vh), 72px)"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Host Grotesk, Arial, sans-serif"
    fontSize: "clamp(20px, 1.9vw, 26px)"
    fontWeight: 500
    lineHeight: 1.25
    letterSpacing: "-0.015em"
  title:
    fontFamily: "Host Grotesk, Arial, sans-serif"
    fontSize: "19px"
    fontWeight: 500
    lineHeight: 1.22
    letterSpacing: "-0.012em"
  body:
    fontFamily: "Host Grotesk, Arial, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.45
  label:
    fontFamily: "Ioskeley Mono, ui-monospace, SF Mono, Menlo, monospace"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.3
    letterSpacing: "0.02em"
  chart-label:
    fontFamily: "Ioskeley Mono, ui-monospace, Menlo, monospace"
    fontSize: "11.5px"
    fontWeight: 400
  reading-value:
    fontFamily: "Host Grotesk, Arial, sans-serif"
    fontSize: "17px"
    fontWeight: 600
  wordmark:
    fontFamily: "Host Grotesk"
    fontWeight: 800
    letterSpacing: "-0.05em"
rounded:
  none: "0"
  round: "50%"
  pill: "999px"
spacing:
  gutter: "clamp(16px, 2.4vw, 36px)"
  xs: "8px"
  sm: "12px"
  md: "20px"
  lg: "28px"
  xl: "48px"
components:
  button:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "7px 14px"
  button-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
  button-solid:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "7px 14px"
  button-phone:
    padding: "8px 10px"
    height: "44px"
    width: "44px"
  stepper-arrow:
    textColor: "{colors.ink}"
    rounded: "{rounded.round}"
    size: "34px"
  stepper-arrow-hover:
    backgroundColor: "{colors.rule}"
  reading-chip:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.reading-value}"
    rounded: "{rounded.none}"
    padding: "8px"
  day-tile:
    backgroundColor: "{colors.rule}"
    textColor: "{colors.ink}"
    typography: "{typography.title}"
    rounded: "{rounded.none}"
  day-nav-phone:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    height: "52px"
  share-panel:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    width: "min(420px, 100vw)"
  toast:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "10px 16px"
  touch-cue:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "10px 16px"
---

# Design System: casualdata daily

## Overview

**Creative North Star: "One Red Dot"**

casualdata daily is a sheet of paper that turns over with the day. By the reader's own clock it is white from 07:00 to 18:59 and black otherwise, and on either ground the frame is ink and a short ladder of warm greys, and the single point in each chart that matters is drawn in red. The home page says it outright ("One screen, one idea, one red dot."). The logo stays out of it: it is black and white, so the red belongs to the charts alone. The red is rare on purpose, so a reader finds the point in seconds and recognizes casualdata from a shared image alone.

The frame is flat, ruled and quiet: a 1px ink rule under the top bar, a grotesk title set light and large, one sentence of dek saying what is plotted, and then the chart takes the rest of the screen. In the frame, short labels are uppercase mono, so dates, counts and buttons read as one register of small facts. Charts carry their own words: a reading sits beside the mark it describes, and every exported image carries the logo and the date at its foot. The drawing inside the frame is free: its form, palette and medium are the day's own (the user, 8 and 12 Dec 2026).

This file documents the daily frame (`kit/`). The 2007–2011 archive pages (`/work/` and the project folders, on `css/casualdata.css`) follow [DESIGN-archive.md](DESIGN-archive.md), not this file.

**Key Characteristics:**
- Two grounds, chosen by the reader's local hour; every token has a day and a night value and every drawing works on both.
- Red, tuned per ground, marks the one point that matters. Since 2026-12-08 the data may also bring its own colours, 3D, illustration or any other method when the picture needs them ("The Colour and Medium Rule").
- Host Grotesk for names and sentences, Ioskeley Mono uppercase for short labels.
- A flat frame: 1px rules, square surfaces, pill buttons, no shadows. The drawing inside it may be shaded, lit or 3D.
- One screen per day when it fits; the chart has a floor height and the page scrolls rather than squeeze it.

## Colors

A white or black page, ink, three warm greys, and one red per ground, with a green that stands in for it on charts about political parties. The frame (top bar, type, buttons, foot) uses only these. Inside the drawing a day may add colours of its own ("The Colour and Medium Rule"). The two theme sets swap in full on `:root[data-theme="dark"]`; canvas drawings read the same tokens through `CD.colors` and redraw when the theme turns.

### Primary
- **Signal Red** (red, day): the one point that matters in each chart (the red line, the red dot, the red arrow, the red people), and large labels. At 4.3:1 on white it is below body-text contrast, so it is never used for running text.
- **Night Signal Red** (red-night): the same role on the black page, lifted to stay as loud there (6.2:1).
- **Party-Day Green / Night Party-Day Green** (green, green-night): takes Signal Red's place as the one accent on any chart whose data is about political parties, where red would read as Republican (and blue as Democratic). 3.4:1 on white and 10.9:1 on black: marks and large labels only, like the red. It is never used on other charts, and never beside red.

### Neutral
- **Day Paper / Night Paper** (paper, paper-night): the page, the share panel, the phone bottom bar, and the text inside ink chips and solid buttons.
- **Ink / Night Ink** (ink, ink-night): titles, body, the top-bar and footer rules, button outlines, the reading chip's ground, and the chart marks the reader has selected.
- **Graphite** (ink-2, ink-2-night): secondary text (deks, labels, sources) and unselected chart marks; 7.2:1 by day and 8.1:1 by night.
- **Stone** (ink-3, ink-3-night): axis ticks, quiet chart marks, link underlines in the foot and the disabled stepper arrow. About 3.3:1 on either page: enough for marks, not for text.
- **Hairline** (rule, rule-night): row dividers in lists, the highlight band behind a hovered chart row, the arrow hover disc and the empty image well of a tile.
- **Logo Ink / Night Logo Ink** (logo, logo-night): the logo only, 90% black on the white page and 90% white on the black one (the user's choice on 2026-11-19). Nothing else in the frame uses them.

### Named Rules
**The One Red Rule.** Each chart has exactly one red idea: one line, one arrow, one row, one group of people, one "you". If a second thing wants to be red, it is not the point.

**The Colour and Medium Rule** (the user's decision on 2026-12-08: "it's also ok to use more colors than red if we need and use 3d, illustrations or any other methods"). Every day, not only on experiment nights, the drawing may use more colours than red where the data needs them (categories that must be told apart, a heat or depth scale, land and sea, the colours of real things), and may be 3D, illustrated, textured or made with any other method, when that makes a better picture of the data (`.daily/inspiration/forms.md`). The palette is the day's own ("ink and greys remain the default" and "never decoration" were cut on 2026-12-12, the user's decision). A day's own colours work on both grounds (a day and a night value each), marks keep 3:1 and text 4.5:1, and where a colour stands for a value or a group the drawing says which. Red still marks only the point that matters, and the No Party Colors Rule still holds on pages.

**The No Party Colors Rule.** On a chart about political parties the accent is Party-Day Green, never red, and blue is never used: readers take red for Republican and blue for Democratic, so a red highlight tells the wrong story at first glance. The parties themselves stay in ink and greys, named in the key. The user's decision on 2026-11-09; 5, 7 and 9 Nov 2026 follow it.

**The Marks Not Text Rule.** Red fills marks, dots and underlines and sets large labels; it is never the color of a sentence, a source line or small mono text.

**The Both Grounds Rule.** No color is written into a page or drawing as a literal; use the tokens (CSS variables or `CD.colors`) so the drawing turns with the page at 07:00 and 19:00. The one exception is a tone that depicts the subject itself and must not turn: the 4 Nov daylight map paints night and day in the night and day ink values whatever the theme.

## Typography

**Display Font:** Host Grotesk (with Arial, sans-serif), self-hosted, variable 300–800
**Body Font:** Host Grotesk
**Label/Mono Font:** Ioskeley Mono (with ui-monospace, SF Mono, Menlo, monospace), 400 and 700

**Character:** A plain contemporary grotesk set light at large sizes, against a narrow mono used only in capitals for short facts. The grotesk speaks in sentences; the mono speaks in dates and numbers.

### Hierarchy
- **Display** (400, fluid to 72px, line-height 1, tracking -0.025em): the day title; balanced, at most about 18–20ch. The lead tile's title on home is a quieter cut of it (400, 23–30px, 1.18, at most 25ch), so the chart beside it stays the largest thing on the page.
- **Headline** (500, 16px, 1.25, −0.01em): the home sentence ("A new data visualization every day."), the page's `h1`, in the top bar between the logo and the archive link. At 600px and below the three do not fit one row, so it takes its own row under the bar's rule at 18px.
- **Title** (400, 16px, 1.38, at most 34ch): tile titles on home, in body weight so a page of them stays quiet; share-panel rows use 600 at 17px.
- **Body** (400, 16px, 1.4–1.45): deks, at most 44–60ch; the day dek steps down to 14px on phones.
- **Label** (Ioskeley Mono 400, 12px, 0.02em, uppercase; buttons and panel headings 0.04em): dates, counts, the top-bar date, buttons, the toast. Source footers use the mono at 12.5px but keep sentence case, because sources are sentences.
- **Chart label** (Ioskeley Mono 400, at least 11.5px): axes, row tags, counts drawn in the chart. Uppercase suits a short tag; a stack of uppercase mono lines is what the user found hard to read on 25 Nov 2026.
- **Reading value** (Host Grotesk 600, 17px): the number in the reading chip, over an 11px mono context line.

### Named Rules
**The 800 Belongs to the Wordmark Rule.** Weight 800 and -0.05em tracking are the logo's alone. Page titles stay at 400, and nothing in the frame goes above 600.

**The Capitals Are for Facts Rule.** Uppercase mono is for short labels (dates, counts, buttons, axis names). Sentences, including source lines, keep their own case.

## Layout

The day page is a single-column grid of five rows: top bar, head, stage, foot, and on phones the bottom bar. The stage takes the height left over (`1fr`) but never less than its floor, `--stage-min` (clamp 240px, 40dvh, 420px); below that the page scrolls instead of squeezing the chart. The head is two columns (title about 1.6 : dek 1, dek aligned right and bottom) on wide screens and one column at 720px and below.

**The Chart Is the Page Rule (12 Nov 2026, days from 13 Nov on; `body.cd-full`).** The user found a day with a small chart under two big titles, a long dek and footnotes too wordy. A day now has one title, one sentence of dek (150 characters at most) and one line of source (170 at most); the chart takes everything else. The stage has no side margin, and from 1024px it spans the head's rows too: the title block (`.cd-text`, at most 430px wide, title `clamp(24px, min(2.5vw, 4.6vh), 38px)`) lies over the chart's top left and the drawing keeps clear of it (`CD.headBox`). The sentence inside the drawing appears only in shared images. Targets, checked by the page check: the chart takes at least 42% of the screen's height on a phone, 50% on a tablet, 70% on a desktop. `/2026-11-03/` is the model; the paragraph above describes the frame of the days before it.

Horizontal rhythm is one fluid gutter (clamp 16px, 2.4vw, 36px) used for every edge: bar, head, stage margin, foot, home grid and panel. Vertical padding in the head and above the home grid is set in `vh` clamps so the day fits one screen on laptops.

Home is a grid of every day, newest first: the newest takes a full row, then three columns (four from 1600px), two from 960px, one at 600px and below. It is roomy on purpose (the user found the first, four-across grid dense and overwhelming on 2026-11-16): column gap clamps 32–88px, row gap 56–112px, and space alone separates the days. On phones (600px and below) the days are one column, so each caption runs straight into the next chart: the row gap is 80px, the newest day stands 120px from the day before it, it shows only its date and title, not its dek, and every picture sits in a Hairline frame with 20px of room inside it, 18px above its caption (the user found the phone page still dense, with a lot of text and too little room between the newest day and the rest, and asked for a very light border with padding around the pictures, on 2026-11-21; above 600px the pictures still have no frame); the footer sits 56–112px below the grid.

Breakpoints: 960px and 600px for the home grid, 720px for the phone frame (bottom bar, icon-only buttons, 44px targets), 400px for showing the mark alone, without the name.

**The One Column Head Rule.** Under 1024px the head is one column: the dek goes under the title at up to 60ch, never into a narrow column beside it.

**The Room to Read Rule.** Space is grouped, not spread evenly: tight inside a group (title and dek 12px apart), generous between groups. The page margin is `clamp(20px, 4.4vw, 72px)`; the head takes `clamp(22px, 5.5vh, 64px)` above and `clamp(26px, 6vh, 64px)` below; the source line sits `clamp(16px, 3.4vh, 34px)` under the chart. The generous intervals follow the screen height, so a short screen gives up air before chart; phones keep the head at 18/20px. Inside a chart the same holds: direction labels sit in their own band above the plot (about 46px), the scale in a band below (about 36px), a row heading 14px under its rule, annotations above the plot rather than on it.

**The Floor Not Squeeze Rule.** A chart is never shorter than `--stage-min`. When the screen cannot fit it, the page scrolls and the phone bottom bar stays sticky in thumb reach.

## Elevation & Depth

Flat. There are no shadows anywhere in the frame. This is the frame's rule: a drawing may be shaded, lit or 3D (The Colour and Medium Rule). Separation is done with 1px rules: ink for structural edges (under the top bar, above the phone bottom bar and home footer, the share panel's left edge, the top of the share list) and Hairline for dividers inside a group. The only overlay is the share panel, a full-height sheet from the right over a 60% black backdrop.

**The Ruled Not Raised Rule.** Depth is a line, never a shadow. A surface that needs to stand apart gets an ink rule on its edge.

## Shapes

Two shapes only. Things the reader reads (the chart stage, tiles, the reading chip, the share panel) are square-cornered. Things the reader presses (buttons, the toast) are full pills, and round things (the stepper arrow's hover disc, the red dots) are circles. Tile images keep the 1200:630 link-card proportion inside a 1px Hairline inset outline.

## Components

### Buttons
Quiet, small and outlined: they read as labels until touched.
- **Shape:** full pill (999px), 1px ink outline.
- **Default:** transparent, ink text in the uppercase mono label (12px, 0.04em), 7px × 14px, optional 12px line icon drawn as inline SVG.
- **Hover:** fills ink with paper text. **Solid** (Share) is the inverse: ink fill at rest, outline on hover.
- **Focus:** 2px ink outline, 3px offset (site-wide).
- **Phone (≤720px):** the text label hides, leaving the icon in a 44px minimum target.
- **Like (the heart, from 27 Nov 2026):** on every published day, between All days and Share: a 12px line heart and "Like", a toggle (`aria-pressed`). Liked, the heart fills with ink and beats once (scale 1.4, 0.32s, none with reduced motion); no number is ever shown and there is no red. On phones it is the one button left in the top bar, its heart 16px; touch screens drop the hover fill, so a tapped heart does not read as a second, solid state. It is a private signal for the owner (`tools/heart`), not social proof.

### Reading chip (a kit part, optional)
A day may draw its reading its own way; since 25 Nov 2026 a reading is one number and one plain sentence, and almost no day since has used the chip. The kit still offers it: the chart's reading, drawn in canvas beside the point it describes (`CD.label`): a square ink block with the value in Host Grotesk 600 over a mono uppercase context line in paper, 8px padding, 12px from the point. It flips left near the right edge, wraps its context at " · " breaks, and is mirrored to screen readers by a polite live region.

### Day tile (home)
- **Two shapes only.** The newest day takes a full row: its picture across five eighths at the left, and beside it, as one block standing on the picture's bottom line (12px apart), the date (its label starts with a small red dot and "Latest"), the title and the dek. Every earlier day is the same tile in one even grid, newest first: three across, four from 1600px, two under 960px (where the newest day stacks its caption under the picture), one under 600px. A part-filled last row is left as it is: it is where the collection has got to.
- **Each thing once.** A tile says the date and the title once, in its caption; the picture is the chart with its own numbers and labels, and no headline. The first grid used the share card as the picture, so every tile carried a headline, a source line, a logo and a date inside the image and the date and title again under it; the user found that dense and overwhelming, most of all at night (2026-11-16). A first fix took every word out of the pictures, which the user found too abstract (2026-11-17): the chart's own numbers and labels stay.
- **Corner Style:** square.
- **Picture:** the day's chart as its own page draws it on a small screen, in the reader's theme (`thumb.webp` / `thumb-night.webp`, 720×480 and 1200×800, laid out at 480×320): its marks, numbers and labels and the one red point, with fewer labels than on a wide page and each large enough to read in a tile; no headline, source line, logo or date. It is clear wherever the chart paints nothing and has no well, outline or frame, so the chart sits on the page itself. The newest day's large tile shows, above 600px, a picture laid out larger (`lead.webp` / `lead-night.webp`, 1440×960, laid out at 720×480), so it carries more of the chart's detail at the same reading size.
- **Under it:** 14px below, the date in the mono label (weekday, day and month; the newest day also says the year, the others only when theirs differs), then the title (400, 16px).
- **Hover / Focus:** the title takes a 2px red underline at a 4px offset; keyboard focus outlines the picture in ink, 6px out.

### Navigation
- **Top bar:** one height on every page, 64px (57px on phones) including its rule, with everything centred in it so no control can stretch it; the logo (26px tall), the date in the mono label (ink weight for the date, Graphite for the subject), and the actions on the right, over a 1px ink rule. On home the right side is a plain mono text link to the archive, never a button, so nothing outranks the days.
- **Day stepper (desktop):** typographic ‹ and › in Host Grotesk 22px either side of the date, each in a 34px circular target that takes a Hairline disc on hover; a missing neighbour shows as a Stone arrow that is not a link; on the newest published day the missing › is announced as "The next day comes tomorrow". `[` and `]` step the same way from anywhere on the page, since the arrow keys belong to the chart; each arrow's tooltip names its key.
- **Phone bottom bar (≤720px):** previous day · All days · Share · next day, cells at least 52px tall, mono 13px uppercase, a Hairline divider before All days, sticky to the bottom over the paper with the safe-area inset. Share moves here from the top bar as the one solid pill (44px). On the newest day the next cell reads "Tomorrow" in Graphite.

### The reader's selection
A day need not have a reading to pin (the user's decision, 12 Dec 2026). A day that has one handles it the same way as every other, through `CD.selection` and `CD.bindSelection` in `kit/cd.js`: pointing previews a reading, a click, tap or key pins it, and only the pinned reading goes into the link (`CD.state`, which keeps `?theme` and `?drafts`); leaving the chart returns to the pinned reading. Keys are the same on every day: arrows step, Escape and Home return to the overview. The chosen mark gets an ink ring. The reading chip (`CD.label`) takes an `avoid` list (headings, other marks) and sits in the first clear place right of, left of, above or below the point. **Touch never traps the reader** (the user's report on 2026-11-21: a chart taller than the phone screen could not be scrolled past, because every drag on it read the chart). With a finger, a tap pins what is under it and a drag reads along the chart; where the page is taller than the screen, an up-or-down drag on the chart scrolls the page instead and pins nothing (`touch-action: pan-y`, set by `CD.bindSelection`), and sideways drags still read the chart. On a page that fits the screen every drag reads the chart, as before.

### Share panel
A full-height dialog sliding from the right edge (up to 420px) over a 35% black backdrop, so the view being shared stays visible; paper ground with an ink left rule, the logo and a Close button at top, a mono heading in Graphite, a line naming the reading the link and image carry, then a ruled list: each row a short mono key (link, send, 4:5, 16:9) and a 600 17px action, red underline on hover. Under it a second mono heading, Follow, over the same kind of list: the places a reader can follow the days (rss, Daily feed). It opens with focus on Copy link. The link it copies or shares keeps the reading and drops `?theme` and `?drafts`. Exported images are the drawing plus one foot line, the same on every image: the logo (38 units tall, the name's baseline level with the date's) at left and the date in Graphite mono at right, in the reader's theme. The name and the date are each said once.

### Logo
The mark is `{c}`: braces around a c, all in Logo Ink, on the page ground. The braces are Host Grotesk 600 outlines. The c is drawn to match them: a ring as heavy as the braces' stems on its upright sides and as heavy as their hooks at top and bottom, opened on the right by a level slot, its ends cut flat like the hooks. It replaced the `{•}` symbol and the `{casualdata}` wordmark on 2026-11-19 (the user's choice, after three rounds of other marks were turned down). The logo is the mark followed by the name, `{c} casualdata`: the name in Host Grotesk 800 at -0.05em, at 0.8 of the mark's size, its x-height centred on the c. The mark stands alone where the name does not fit: the top bar under 400px, the tab icon and profile pictures. Under 32px a second drawing is used, with a wider slot and a heavier c, because the main slot closes up; the tab icon is that drawing on a white square. Files in `kit/`: `wordmark-light.svg` and `wordmark.svg` (the logo, for the white and the black page), `mark-light.svg` and `mark.svg` (the mark alone), `favicon.svg`. They are written by `python3 .impeccable/brand/build/mark_c.py --install`, where the proportions live. The logo never changes and never carries the date; the date sits beside it in the top bar.

### Toast
An ink pill with paper mono label text, centred 24px from the bottom, rising 20px and fading in over 0.2s; still under reduced motion.

### Touch cue
The toast's own dress (ink pill, paper mono label), on touch screens only: one line that says the chart can be touched ("Tap or drag the chart", or the day's own words), centred 14px above the phone bottom bar (24px from the bottom where there is no bar), rising 8px and fading in once the opening motion is done. It never takes a touch, steps aside for the film, and goes at the reader's first touch or after six seconds; a reader who has touched one chart does not see it again.

## Do's and Don'ts

### Do:
- **Do** read every color from the tokens (`var(--…)` in CSS, `CD.colors` in canvas) and redraw on the `cd-theme` event.
- **Do** give each chart exactly one red idea (green on a chart about political parties); the rest of the palette and the medium are the day's own (The Colour and Medium Rule).
- **Do** put the chart's point in words inside the drawing in shared images; on the page the title says it.
- **Do** keep the frame's short labels in uppercase Ioskeley Mono and sentences in Host Grotesk in their own case; text in a drawing is at least 11.5px.
- **Do** give phone controls 44px minimum targets and keep previous day, All days, Share and next day in the bottom bar.
- **Do** wire a chart that has readings to pin through `CD.selection` / `CD.bindSelection`, so preview, pin, keys and the link behave the same on every such day.
- **Do** let the page scroll before the stage drops below `--stage-min`.
- **Do** separate surfaces with 1px rules: ink for structure, Hairline inside a group.

### Don't:
- **Don't** set running text, sources or small labels in red; red is for marks, dots, underlines and large labels.
- **Don't** use weight 800 or -0.05em tracking anywhere but the name in the logo.
- **Don't** color the logo: it is Logo Ink on the page ground, with no red.
- **Don't** put the date or any daily variation inside the logo.
- **Don't** add shadows, gradients or rounded cards to the frame; its surfaces are flat and square, and only buttons are pills. A drawing is free to use them.
- **Don't** hard-code a hex or rgba for chrome, accent or grey in a day's `viz.js`; a literal color will not turn with the page (subject tones that must stay fixed, like the daylight map's night and day, are the exception).
