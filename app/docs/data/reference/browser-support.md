VaneUI components work in the current versions of Chrome, Edge, Firefox and Safari. Some newer browser features add to that, such as a softer corner or a highlight that slides. A browser without one of them shows a plainer version of the same component.

Use this page to plan testing. Each row names a feature, the browsers that have it and what everyone else sees.

## Features that depend on the browser version

Each version is the first release with the feature. Edge follows Chrome. The name in brackets is the CSS or browser feature behind it.

### Popups, overlays and motion

| Feature | Browsers that have it | What other browsers get |
|---------|-----------------------|-------------------------|
| `Modal`, `Overlay`, `Popup`, menus and tooltips above everything else (popover) | Chrome 114, Firefox 125, Safari 17 | They stack by `z-index`, so page content with a higher value can cover them. A parent with a `transform` or `filter` can shift or clip a popup rendered in place |
| Popups placed by the browser, and the sliding highlight of `glide` and `SegmentedControl` (CSS anchor positioning) | Chrome 131, Firefox 147, Safari 26 | A small script places popups and menus. Nothing slides: each link or segment shows its own tint |
| Accordion that animates open (`interpolate-size`) | Chrome 131 | Items open and close at once. This includes Safari and Firefox |
| Scroll effects (scroll-driven animations) | Chrome 115, Firefox 159, Safari 26 | `scrollHighlight` shows in full, the `scrollProgress` bar is hidden, and there is no scroll shadow or fade |
| Skeleton bars of varied length (`random()`) | Chrome 156, Firefox 161, Safari 26.2 | Every empty text gets a bar of the same length |

### Color and dark mode

| Feature | Browsers that have it | What other browsers get |
|---------|-----------------------|-------------------------|
| The library's colors (`oklch()`) | Chrome 111, Firefox 113, Safari 15.4 | Most colors are missing. Do not target these browsers |
| Light and dark with `data-theme` (`light-dark()`) | Chrome 123, Firefox 120, Safari 17.5 | Your build has to compile the function for them, as Next.js does by default |
| Seed colors, and hover and pressed colors worked out from each background (relative color syntax) | Chrome 122, Firefox 128, Safari 18 | A seed color has no effect: components keep the standard colors. Hover and pressed colors differ a little |
| Text color on a seeded fill (`contrast-color()`) | Chrome 147, Firefox 146, Safari 26 | The same white or black, picked another way |

### Shape, text, fields and placeholders

| Feature | Browsers that have it | What other browsers get |
|---------|-----------------------|-------------------------|
| Squircle corners (`corner-shape`) | Chrome 139, Safari 27.3 | `rounded` corners. This includes Firefox |
| Text centered in buttons and badges (`text-box`) | Chrome 133, Firefox 154, Safari 18.2 | Text sits where the font places it. The component keeps its size |
| Fields that fit their text (`autosize`, `field-sizing`) | Chrome 123, Firefox 152, Safari 26.2 | An `Input` or `Select` stays full width. A `Textarea` keeps its rows and resize handle |
| Long emails and URLs wrapping in a `Row`, menus as wide as their longest item (`calc-size()`) | Chrome 129 | A long word keeps its width, so add `breakAll`. A menu keeps at least its minimum width |
| Styled open list of a `Select` (`appearance: base-select`) | Chrome 135, Safari 27 | The system's own list. This includes Firefox |
| Balanced heading lines (`textBalance`, `text-wrap: balance`) | Chrome 114, Firefox 121, Safari 17.5 | Lines wrap as usual |
| No single word on a last line (`textPretty`, `text-wrap: pretty`) | Chrome 117, Safari 26 | Lines wrap as usual. This includes Firefox |
| Whole focus ring on a link in clamped text (`overflow-clip-margin`) | Chrome 104, Firefox 148 | In Safari, a link at the start or end of the first line loses that side of its ring |
| `Skeleton` bars for text with no component of its own | Chrome, Edge, Firefox | In Safari, text placed straight in a `Row`, `Col`, `Card`, `Stack`, `Section` or `Container` shows as a thin line. Put it in a `Text` |
| Invalid style after the user leaves a field (`:user-invalid`) | Chrome 119, Firefox 88, Safari 16.5 | The field keeps its look. The `invalid` prop and a `Field` `error` still work |
| Smaller text inside deeply nested panels (`@scope`) | Chrome 118, Firefox 146, Safari 17.4 | Page text sizes show inside some wrappers in a `Card`, `Modal` or `Alert` |

## Check a screen in an older browser

Most rows change only how something looks, so a screen stays usable. Three deserve a test if your users run older versions:

1. **Dark mode.** If your app uses `data-theme` and supports browsers without `light-dark()`, confirm that your build compiles it. A page without `data-theme` does not depend on it. See [Dark Mode](/docs/customization/dark-mode).
2. **Stacking.** Without popover support, open a `Modal` above your sticky header and any third-party widget you embed.
3. **Long text.** Without `calc-size()`, put a long email address in a `Row` at phone width.

## Design for both versions of a feature

Treat each row as an extra. A screen should read the same when the corner is round, the highlight does not slide and the scroll effect is missing. Do not use a slide or a scroll effect as the only way to show which item is current or how far along something is.

A quick way to see the plain version is to open your screen in Firefox. It draws `rounded` corners where Chrome draws squircles.

The accent button and the card below are squircles where the browser supports them, and rounded elsewhere. The layout is the same in both.

```tsx preview
<Card>
  <Title as="div">Monthly report</Title>
  <Text>Ready to share with your team.</Text>
  <Row flexWrap>
    <Button accent filled>Share report</Button>
    <Badge success>Ready</Badge>
  </Row>
</Card>
```

## Where each feature is described

- [Top layer and stacking](/docs/overlay-components/modal#top-layer-and-stacking) for popover and `z-index`.
- [Shape](/docs/foundations/shape) for squircle corners.
- [CSS variables](/docs/customization/css-variables) for seed colors, hover colors and `data-theme`.
- [Motion](/docs/foundations/motion) for scroll effects and sliding highlights.

To install the library and its styles, see [Installation](/docs/getting-started/installation).
