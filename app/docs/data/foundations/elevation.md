Elevation says what sits above what. In VaneUI, depth comes from four layers (flat in the flow, sticky, floating, modal), and each layer adds one signal to the layer below it: the flow has borders and space, a sticky bar adds a scroll shadow, a floating surface adds a shadow, and a modal adds a scrim that dims the page. The main rule: content in the page stays flat, and shadows belong to what floats (see [principles](/docs/foundations/principles)). This page lists the surfaces, shadow tokens and defaults behind the layers, then the rules that keep them readable.

## Surfaces and box shadow tokens

A surface is a component that paints its own background: a `Card`, `Modal`, `Popup` or `Alert`. A shadow marks a surface that sits above another one. The tokens below are the whole elevation vocabulary.

| Token | Light value | Dark value | Used by |
|-------|-------------|------------|---------|
| `--color-bg-primary` | `#fff` | `oklch(14.5% 0 0)` (neutral-950) | The page and `<Section primary>` |
| `--color-bg-raised` | unset, so raised surfaces fall back to `--color-bg-primary` | `oklch(20.5% 0 0)` (neutral-900) | Primary `Card`, `Modal`, `Popup`, Menu dropdown, open `Select` list, outline `Button` and `IconButton` |
| `--shadow-color` | `0 0 0` | `0 0 0` | Every shadow token (RGB channels) |
| `--shadow-alpha` | `0.1` | `0.4` | Main shadow layer |
| `--shadow-alpha-soft` | `0.06` | `0.25` | Soft second shadow layer |
| `--shadow-ui-xs` to `--shadow-ui-xl` | 1 to 4px offset | same, deeper alphas | `ui` components (`Button`, `Badge`, `Input`) |
| `--shadow-layout-xs` to `--shadow-layout-xl` | 2 to 16px offset | same, deeper alphas | `layout` components (`Card`, `Modal`, `Popup`, `Tooltip`) |
| `--overlay-bg` | `oklch(0 0 0 / 50%)` | `oklch(0 0 0 / 70%)` | The scrim behind a `Modal` or `Overlay` |
| `--overlay-blur` | `4px` | `4px` | The `backdropBlur` prop on `Overlay` |

From `@vaneui/ui` 1.15.0, three more tokens give a page's own elements the shadows of the components, with the alphas of the scheme around them: `--shadow-raised` is the shadow of a `<Card shadow>`, `--shadow-overlay` of a `Popup` or Menu dropdown and `--shadow-dialog` of a `Modal`. In a Tailwind v4 build they are utilities too (`shadow-raised`). No component reads them, so setting one restyles nothing of VaneUI's.

The `shadow` prop turns the shadow on and `noShadow` turns it off. **The strength of a shadow follows the component's size step, not its layer:** a `ui` component takes the `--shadow-ui-*` token of its size and a `layout` component the `--shadow-layout-*` token of its size, so `<Card lg shadow>` casts a deeper shadow than an `md` `Modal`, and a `Modal` and a `Popup` of one size cast the same one. `shadowXs` to `shadowXl` fix the step whatever the size.

Among surfaces, `shadow` is on by default only where something floats: `Modal`, `Popup`, the Menu dropdown and `Tooltip`. `Card`, `Section` and `Alert` have none, and neither does `Button`. Two controls carry a small shadow by design, because each has a raised part that shows how it is set: the selected segment of a `SegmentedControl` (outline or filled) and the thumb of a `Switch`. The rule "no shadow in the flow" is about surfaces, not those parts.

The dark scheme raises the two alphas, so the same shadow reads about four times as strong, yet a shadow on a near-black page stays faint. Dark mode relies on a lighter surface instead, and it has one raised step: every raised surface paints the same `--color-bg-raised` (see [dark mode](/docs/customization/dark-mode)).

## Keep content in the flow flat

**A surface in the flow carries no shadow.** A `Card` has a border and padding by default, and that is enough to separate it from the page. A shadow says "this is above the page", which is false for a card in a grid, and a page of shadowed cards loses the signal for the things that really float.

**Do:** separate flow content with a border, space and the default surface.

```tsx demo
<Grid2>
  <Card>
    <Title>Storage</Title>
    <Text secondary>42GB of 100GB used</Text>
  </Card>
  <Card>
    <Title>Members</Title>
    <Text secondary>8 seats in use</Text>
  </Card>
</Grid2>
```

**Don't:** add `shadow` to every card in a grid. All cards claim to float, and nothing is left to mean "above".

```tsx
<Grid2>
  <Card shadow>
    <Title>Storage</Title>
    <Text secondary>42GB of 100GB used</Text>
  </Card>
  <Card shadow>
    <Title>Members</Title>
    <Text secondary>8 seats in use</Text>
  </Card>
</Grid2>
```

## Group with space or a line, not a shadow

**Group related content with space, separate groups with a line, and raise only with a surface.** A shadow around each group adds visual weight without saying how the groups relate. Use `gap` and the size props for grouping, `Divider`, `divided` or `borderB` for separation, and a surface such as a `Card` when a [region](/docs/foundations/principles) (a group the reader treats as one task) needs its own background. See [spacing and layout](/docs/foundations/spacing-and-layout) for the space scale.

## Don't nest a card in a card to group content

**Do not nest Cards only to group content; use space, `divided` or a `Divider`.** Two borders and two paddings inside a 16 to 24px inset starve the content, and the inner card claims a layer that does not exist. A Card inside an app frame Card (a `main` Card that holds the page's cards), or a Card the reader picks from a list (an option card), is fine: each inner Card is an object of its own.

**Do:** use one card and divide the content inside it.

```tsx demo
<Card>
  <Title>Billing</Title>
  <Text secondary>Your plan renews on 1 March.</Text>
  <Divider />
  <Row justifyBetween>
    <Text>Pro plan</Text>
    <Text tabularNums>$24.00</Text>
  </Row>
</Card>
```

**Don't:** wrap the plan row in a second card only to set it apart.

```tsx
<Card>
  <Title>Billing</Title>
  <Text secondary>Your plan renews on 1 March.</Text>
  <Card>
    <Row justifyBetween>
      <Text>Pro plan</Text>
      <Text tabularNums>$24.00</Text>
    </Row>
  </Card>
</Card>
```

## The four elevation layers and their signals

**Each layer adds one signal to the layer below it, and each has a fixed set of components.**

| Layer | Components | Signal it adds | Props and tokens |
|-------|------------|----------------|------------------|
| In the flow | `Card`, `Section`, `Row`, `Col`, `Table` | Border and space, no shadow | `border`, `noShadow` |
| Sticky | A `Row` or `Section` header that stays at the top | A shadow that fades in with the page scroll | `sticky`, `scrollShadow`, `--sticky-top`, `--scroll-shadow` |
| Floating | `Popup`, Menu dropdown, `Tooltip`, open `Select` list | A shadow, and in dark the raised surface (a `Tooltip` is filled in ink instead) | `shadow` (on by default), `shadowXs` to `shadowXl` |
| Modal | `Modal` over an `Overlay` scrim | A scrim that dims the page; the dialog keeps its shadow | `--overlay-bg`, `--overlay-blur`, `backdropBlur` |

**Give a sticky header a surface and a scroll shadow.** `sticky` sticks a component to the top edge (set `--sticky-top` to clear a fixed bar above it), and a `primary` surface keeps content from showing through. `scrollShadow` fades `--scroll-shadow` (the md layout shadow by default) in over the first 32px of page scroll, so the header is flat at the top and lifted once content passes under it. It follows the page scroll, not the moment the component sticks, and it needs CSS scroll timelines (Chrome 115, Safari 26, Firefox 159). Without them the header keeps its own shadow.

```tsx
<Row sticky primary scrollShadow className="z-10">
  <Title>Projects</Title>
</Row>
```

**Keep focused controls out from under the sticky header.** When Tab moves focus to a control near the top of the screen, the browser scrolls it into view, and a sticky header can cover it (WCAG 2.4.11, see [accessibility](/docs/foundations/accessibility)). `sticky` does not handle this. Set `scroll-padding-top` on the scrolling element, usually `html`, to the header's height, and `scroll-padding-bottom` for a bar stuck to the bottom.

```css
html { scroll-padding-top: 4rem; } /* the sticky header's height */
```

**Open one floating layer (`Menu`, `Popup` or `Tooltip`) at a time.** A menu that opens a popup that opens a tooltip stacks three shadows and hides the page. Where you can, close the first layer before the next one opens, and keep a popup's content short. A `Menu` item that needs more input opens a `Modal` and closes the menu.

**Do:** use a menu for a short list of actions. It floats, so it carries a shadow by default, and a raised surface in dark.

```tsx demo
<Menu trigger={<Button>Actions</Button>}>
  <MenuItem>Rename</MenuItem>
  <MenuItem>Duplicate</MenuItem>
  <Divider />
  <MenuItem danger>Delete</MenuItem>
</Menu>
```

## Dark mode raises with a lighter surface

**In the dark scheme, raise with a lighter surface, not a bigger shadow.** A black shadow on a neutral-950 page is hard to see even at alpha 0.4. A primary `Card`, `Modal`, `Popup`, Menu dropdown, open `Select` list and outline `Button` paint `--color-bg-raised`, one step above the page, so the step shows without a shadow. There is one raised step: a `Popup` or Menu opened over a `Card` or `Modal` paints the same color, and its border and shadow set it apart. In the light scheme `--color-bg-raised` is unset and the same components paint the page color, with a border or a shadow carrying the edge. Do not raise `shadowXl` on a card because it "looks flat in dark": check that the card sits on `--color-bg-primary` and keeps its border.

## Overlays and the top layer

**An open `Modal`, `Overlay` or `Popup` sits in the browser's top layer, so `z-index` no longer decides what is on top.** VaneUI opens each one as a manual popover (`showPopover()`), and the latest one opened is above the others, including a popup opened from a dialog. An ancestor with `overflow: hidden` or a `transform` does not clip it, and no `z-index` war is needed. An `Overlay` rendered in place (`portal={false}`) that is `absolute`, such as a scrim over one card, stays in the page and keeps its `z-index`.

Browsers without the popover API (before Chrome 114, Firefox 125 and Safari 17) stack the overlays by `z-index` instead, using three tokens:

| Token | Default | Used by |
|-------|---------|---------|
| `--z-overlay` | `200` | `Overlay` scrim |
| `--z-modal` | `200` | `Modal` |
| `--z-popup` | `300` | `Popup`, and the Menu dropdown and `Tooltip` built on it |

**Mark your own floating UI so it stays usable above a modal.** An open modal makes the rest of the page inert and everything outside the top layer paints beneath it. A child of `<body>` (a toast container, or a container another library portals there) takes the `data-vane-overlay` attribute. An element rendered inside your app registers itself with the ref from `useOverlayRegistration()`. VaneUI then lifts it above the overlay while one is open and puts it back when the last one closes. A popover with its own `popover` attribute is left alone.

```tsx
import type { ReactNode } from 'react';
import { useOverlayRegistration } from '@vaneui/ui';

function Toasts({ children }: { children: ReactNode }) {
  const ref = useOverlayRegistration();
  return (
    <div ref={ref} role="region" aria-label="Notifications">
      {children}
    </div>
  );
}
```

## Changing the shadow and z-index tokens

Retune shadows by overriding `--shadow-alpha` and `--shadow-alpha-soft` (they apply to all ten shadow tokens at once), or set `--shadow-color` for a tinted shadow. Change the dark step with `--color-bg-raised` under both dark selectors, `data-theme="dark"` and `data-theme="system"` under a dark system preference (the snippet is on the [Dark mode](/docs/customization/dark-mode#raised-surfaces-in-the-dark-scheme) page), and the scrim with `--overlay-bg` and `--overlay-blur`. To turn a shadow on or off for a component everywhere, set `shadow` or `noShadow` through `themeDefaults`, and to give one floating component the same shadow at every size, set a fixed step such as `shadowMd`. These pages cover the mechanics:

- [CSS variables](/docs/customization/css-variables) for token overrides and seed colors.
- [Theme defaults](/docs/customization/theme-defaults) for `shadow` and `noShadow` per component.
- [Dark mode](/docs/customization/dark-mode) for `--color-bg-raised` and the deeper dark alphas.

Related: [Modal](/docs/overlay-components/modal) and [Popup](/docs/overlay-components/popup) for the floating components, [color tokens](/docs/foundations/color-tokens#role-tokens-for-your-own-elements) for the surface palette, and [shape](/docs/foundations/shape) for the corners that go with each layer.
