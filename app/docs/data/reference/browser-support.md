VaneUI components work in every evergreen browser: current Chrome, Edge, Firefox and Safari. Some newer browser features add to that, such as a softer corner or a highlight that slides. A browser without one of them shows a plainer version of the same component.

Use this page to plan testing. Each row names a feature, the browsers that have it and what everyone else gets.

## Features that depend on the browser version

Versions are the first release with the feature. Edge follows Chrome.

| Feature | Browsers that have it | What other browsers get |
|---------|-----------------------|-------------------------|
| Top layer for `Modal`, `Overlay`, `Popup`, menus and tooltips (popover) | Chrome 114, Firefox 125, Safari 17 | Overlays stack by `z-index`, so page content with a higher value can cover them |
| Popups and the sliding pill or segment (CSS anchor positioning) | Chrome 129, Firefox 147, Safari 26 | A small script places popups and menus. `glide` and `SegmentedControl` do not slide: each link or segment shows its own tint |
| Squircle corners (`corner-shape`) | Chrome 139, Safari 27.3 | `rounded` corners. This includes Firefox |
| Colors for `data-theme` light and dark (`light-dark()`) | Chrome 123, Firefox 120, Safari 17.5 | Your build has to compile the function for them, as Next.js does by default |
| Text on seeded fills (`contrast-color()`) | Chrome 147, Firefox 146, Safari 26 | A luminance check picks the same white or black |
| Fields that fit their text (`autosize`, `field-sizing`) | Chrome 123, Firefox 152, Safari 26.2 | An `Input` or `Select` stays full width. A `Textarea` keeps its rows and resize handle |
| Scroll effects (scroll-driven animations) | Chrome 115, Firefox 159, Safari 26 | `scrollHighlight` shows in full, the `scrollProgress` bar is hidden, and there is no scroll shadow or fade |
| Text centered in buttons and badges (`text-box`) | Chrome 133, Firefox 154, Safari 18.2 | Text sits where the font places it. The component keeps its size |
| Accordion height animation (`interpolate-size`) | Chrome 131 | Items open and close at once. This includes Safari and Firefox |
| Long emails and URLs wrapping in a `Row`, menus as wide as their longest item (`calc-size()`) | Chrome 129 | A long token keeps its width, so add `breakAll`. A menu keeps at least its minimum width |
| Smaller text inside deeply nested panels (`@scope`) | Chrome 118, Firefox 146, Safari 17.4 | Page text sizes show inside some wrappers in a `Card`, `Modal` or `Alert` |

A browser without relative color syntax also paints the hover and pressed tints from the color tokens, and keeps the standard colors where you set a seed color.

## Check a screen in an older browser

Most rows change only how something looks, so a screen stays usable. Three deserve a test if your users run older versions:

1. **Dark mode.** If your app uses `data-theme` and supports browsers without `light-dark()`, confirm that your build compiles it. A page without `data-theme` does not depend on it. See [Dark Mode](/docs/customization/dark-mode).
2. **Stacking.** Without the popover API, open a `Modal` above your sticky header and any third-party widget you embed.
3. **Long text.** Without `calc-size()`, put a long email address in a `Row` at phone width.

## Design for both versions of a feature

Treat each row as an extra. A screen should read the same when the corner is round, the pill does not slide and the scroll effect is missing. Do not use a slide or a scroll effect as the only way to show which item is current or how far along something is.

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
