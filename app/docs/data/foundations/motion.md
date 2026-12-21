Motion in VaneUI explains where something came from or went: a color that eases on hover, a pill that slides to the next link, a menu that opens. Library transitions read two tokens, a 200ms duration and an ease-out curve, used alike for what enters and what leaves, and every moving part honors `prefers-reduced-motion`. The main rule: animate only to explain a change. This page lists what moves by default and what each effect does under reduced motion, then gives the rules for your own animation. See [principles](/docs/foundations/principles) for how motion fits the rest of the system.

## The two motion tokens

| Token | Value | Used by |
|-------|-------|---------|
| `--transition-duration` | `200ms` | Every `transition`, the `Overlay`, `Modal` and `Popup` enter and exit, the Accordion height, the SegmentedControl and `glide` slides |
| `--transition-timing` | `cubic-bezier(0.215, 0.61, 0.355, 1)` | The same places: an ease-out curve that starts fast and settles slowly |

Four more tokens, from `@vaneui/ui` 1.15.0, are for a page's own animation. No component reads them:

| Token | Value | For |
|-------|-------|-----|
| `--transition-duration-fast` | `100ms` | A hover, a toggle or a tooltip |
| `--transition-duration-slow` | `300ms` | A panel or a sheet that crosses the screen |
| `--transition-timing-enter` | the same ease-out as `--transition-timing` | Something coming in |
| `--transition-timing-exit` | `cubic-bezier(0.4, 0, 1, 1)`, an ease-in | Something leaving |

Both stylesheets declare them on the root.

**Start your own transitions from `--transition-duration` and `--transition-timing`.** An ease-out curve fits a response to the user, because it starts the moment the user acts and slows as it lands. The library uses this one duration and one curve for every transition, small or large, opening or closing; only the looping animations (the Spinner, the skeleton pulse and an indeterminate Progress) keep their own timing. Your own animation can vary them by size and direction, as the [rules below](#rules-for-your-own-animation) describe, and retuning the two tokens moves every component with you (see the last section).

## What transitions by default

The `transition` prop applies `transition duration-(--transition-duration) ease-(--transition-timing)`, which eases colors, borders, shadows and transforms. The focus outline is left out and appears at once. `noTransition` turns it off.

`transition` is on by default for `Button`, `IconButton`, `Badge`, `Chip`, `Code`, `Kbd`, `Mark`, `Input`, `Textarea`, `Select`, `NavLink`, `MenuItem`, `SegmentedControlItem`, `Switch` (input and thumb), `Progress` (track and fill), `BreadcrumbItem` and the Accordion summary. `Icon` defaults to `noTransition`. `Card`, `Row` and `Col` have no transition by default.

**Do:** leave the default so hover and pressed colors ease in.

```tsx demo
<Row flexWrap>
  <Button>Hover me</Button>
  <Button filled>Hover me</Button>
  <Button ghost>Hover me</Button>
</Row>
```

**Don't:** switch `noTransition` on a control to make it "feel faster". It removes the cue that the control reacted. Use `noTransition` where a color change must be exact, such as a swatch that reports a value.

```tsx
<Row flexWrap>
  <Button noTransition>Instant</Button>
  <Button filled noTransition>Instant</Button>
</Row>
```

## What moves and why

**Every moving VaneUI effect answers one question: what changed?** The table lists each effect with its trigger and its motion.

| Effect | Trigger | What moves | Without support |
|--------|---------|------------|-----------------|
| Hover and pressed color | Pointer, press | Background, border and text color ease over 200ms, and a pressed `Button` or `IconButton` moves 1px down | Not applicable |
| `glide` on `Row` or `Col` | Pointer or focus on a `NavLink` | One pill slides to that link and rests on the current one; with no link to rest on, it fades out where it is | The links paint their own tints |
| `SegmentedControl` | Picking a segment | The selected surface slides to the new segment | The selected segment paints its own surface |
| Accordion | Opening an item | The height animates through `::details-content`, and the chevron turns | The item opens at once |
| Modal, Popup, Overlay | Open and close | `Modal` and `Popup` fade and scale from 95%, `Overlay` fades, with the same 200ms ease-out curve in both directions | Not applicable |
| `skeleton` | Loading | A 1.6s pulse on the placeholder | Not applicable |

The slide on `glide` and `SegmentedControl` needs CSS anchor positioning. The Accordion height needs `::details-content` and `interpolate-size` (Chrome 131), and Safari and Firefox open the item at once.

```tsx demo
<Col tag="nav" aria-label="Settings sections" noGap glide>
  <NavLink href="#what-moves-and-why" active>Profile</NavLink>
  <NavLink href="#what-moves-and-why">Billing</NavLink>
  <NavLink href="#what-moves-and-why">Security</NavLink>
</Col>
```

```tsx demo
<SegmentedControl aria-label="Time range" defaultValue="week">
  <SegmentedControlItem value="day">Day</SegmentedControlItem>
  <SegmentedControlItem value="week">Week</SegmentedControlItem>
  <SegmentedControlItem value="month">Month</SegmentedControlItem>
</SegmentedControl>
```

## Scroll effects

Four props tie an effect to scroll position instead of time, with no script. They run on CSS scroll timelines (Chrome 115, Safari 26, Firefox 159), and a browser without them shows the component as it looks without the prop (a `scrollProgress` bar is hidden there).

| Prop | On | Effect | Under reduced motion |
|------|----|--------|----------------------|
| `scrollHighlight` | `Mark` | The highlight sweeps in as the mark scrolls into view | The full highlight shows, as without the prop |
| `scrollProgress` | `Progress` | The bar fills with the page scroll and needs no `value` | Keeps working, because it is a state of the scroll position |
| `scrollShadow` | `Section`, `Container`, `Row`, `Col`, `Stack`, `Card` | A shadow fades in over the first 32px of scroll | Keeps working, for the same reason |
| `scrollFade` | `Col`, `Stack`, `Row`, `Card`, `ModalBody`, `Popup` | The edges of the scrolling area fade where more content is out of view | Keeps working, for the same reason |

`scrollProgress` renders `aria-hidden` with no role or value, so it is decoration. Do not use it as the only way to show progress through a form or a task.

## Reduced motion: behavior of each effect

**Under `prefers-reduced-motion: reduce`, every time-based VaneUI effect either stops or collapses to an instant change.** The library handles it, so you add no code for the components above. It removes the effects rather than replacing them with a fade: an overlay appears and disappears at once.

| Effect | Result under `reduce` |
|--------|-----------------------|
| `transition` on any component | Duration drops to `0.01ms`, so the change is instant and listeners for `transitionend` still fire |
| Modal, Popup and Overlay enter and exit | Duration drops to `0.01ms`, one iteration: they appear and disappear at once, with no fade |
| `Spinner` | Duration drops to `0.01ms`, one iteration: the ring stands still |
| `Progress indeterminate` | The bar stops in the middle of the track |
| `skeleton` pulse | No pulse, a still placeholder |
| `glide` and `SegmentedControl` slide | The surface moves at once |
| Accordion height | The item opens at once |
| `scrollHighlight` | The full highlight shows |
| `scrollProgress`, `scrollShadow`, `scrollFade` | Unchanged: they follow the scroll position and animate nothing on their own |

## Rules for your own animation

**Show where something came from or went.** A new row that fades in from its list, a toast that leaves the edge it entered, a popup that grows from its trigger: each explains a change. Motion that only decorates (a bouncing icon, a card that tilts) competes with the content.

**Match the duration to the size and distance of the change.** Small, near and frequent changes are fastest: a hover, a toggle or a tooltip at 100 to 150ms. A menu or a popup takes about 200ms (`--transition-duration`). A dialog or a sheet that crosses the screen takes 250 to 300ms. Keep interface motion under about 300ms, and never slow a hover down.

**Enter slower than you exit: ease out on enter, ease in on exit.** Something that arrives decelerates into place (`--transition-timing`), so the eye catches where it lands. Something that leaves accelerates away (an ease-in curve) and takes about 50 to 100ms less, because the user has already moved on. The library's own overlays use one duration and one curve in both directions; this rule is for the animation you write. In CSS, the transition on the new state runs, so put the exit timing on the closed state and the entry timing on the open one:

```css
/* closed: what leaving uses (shorter, ease-in) */
.toast {
  opacity: 0;
  translate: 0 8px;
  transition: opacity var(--transition-duration-fast) var(--transition-timing-exit),
    translate var(--transition-duration-fast) var(--transition-timing-exit);
}
/* open: what entering uses (200ms, ease-out) */
.toast[data-open] {
  opacity: 1;
  translate: 0 0;
  transition-duration: var(--transition-duration);
  transition-timing-function: var(--transition-timing-enter);
}
```

**Under reduced motion, replace movement with a short fade, and keep the feedback.** Removing an animation entirely can hide that something changed. Drop the travel, scale and spin, and keep an opacity change of 100 to 150ms, which does not count as motion. The same applies to `::view-transition-*` animations.

```css
@media (prefers-reduced-motion: reduce) {
  .toast { translate: none; transition-property: opacity; }
}
```

**Animate opacity and transform, not layout.** `width`, `height`, `top` and `margin` force the page to reflow on every frame and stutter on a phone. Fade with `opacity`, move with `translate` or `scale`. The library makes two exceptions: the Accordion height, which falls back to an instant open where `interpolate-size` is missing, and the `glide` and SegmentedControl slides, which transition the inset of one absolutely positioned layer.

**Never block input or delay a click.** A control that responds 300ms after the press, or an element that ignores the pointer until its entrance ends, feels broken. Let the user act during the animation, and never hold a navigation behind it.

**Run nothing forever.** An endless animation pulls the eye away from the task. Where you must loop, as a loading cue, stop it under reduced motion: in your own Tailwind build use the `motion-safe:` variant (`motion-safe:animate-pulse`), or wrap the rule in `@media (prefers-reduced-motion: no-preference)`. The prebuilt `@vaneui/ui/css` stylesheet does not contain arbitrary utilities, so write that rule in your own CSS.

**Never make motion the only cue of a change.** Someone with reduced motion, a slow device or a screen reader sees none of it. An item added to a list also needs a visible state or an announcement, and a saved form needs a message, not only a button that pulses. Motion follows the same rule as color: see [accessibility](/docs/foundations/accessibility).

**Do:** let a component's own state carry the change, and add text. `polite` announces a routine message without interrupting (see [writing UI text](/docs/foundations/writing-ui-text)).

```tsx demo
<Alert success polite>
  <Text>Changes saved.</Text>
</Alert>
```

**Don't:** rely on a flash, a shake or a bounce alone to report success or an error.

## Changing the motion tokens

Set `--transition-duration` and `--transition-timing` on `:root`, outside any cascade layer and after the VaneUI stylesheet, and every transition, overlay and slide follows. With `@vaneui/ui/vars`, a value in a cascade layer or a Tailwind `@theme` does not reach the components, because that stylesheet declares these two outside any layer. On a wrapper they change only what is inside it, but a portaled `Modal`, `Popup` or `Overlay` renders at the end of `<body>` and keeps the `:root` value. The four tokens above change nothing of the components: your own value of one wins at the root, as [CSS variables](/docs/customization/css-variables) describes. Use `noTransition` through `themeDefaults` to turn transitions off for one component everywhere. The mechanics are on these pages:

- [CSS variables](/docs/customization/css-variables) for overriding tokens.
- [Theme defaults](/docs/customization/theme-defaults) for `transition` and `noTransition` per component.
- [Dark mode](/docs/customization/dark-mode) for the scheme rules that sit beside the motion rules.

Related: [elevation](/docs/foundations/elevation) for the layers that overlays animate between, and [popup](/docs/overlay-components/popup) for a floating component that fades and scales in.
