Color contrast tells you how easy text is to read on its background. It is written as a ratio: `1:1` means the two colors are the same, and `21:1` is black on white. A higher number is easier to read. The web accessibility standard, WCAG, sets a minimum for text and controls.

With dark mode, your app has two sets of colors, so you check everything twice. This guide shows what to aim for, how to measure it, and how to pick text colors for buttons.

## WCAG 2.2 AA contrast thresholds

AA is the level most projects aim for. These are its minimums:

| What you check | Minimum ratio | WCAG rule |
|----------------|---------------|-----------|
| Normal text, and images of text | 4.5:1 | 1.4.3 Contrast (Minimum) |
| Large text: 24px and up, or 18.66px and up when bold | 3:1 | 1.4.3 Contrast (Minimum) |
| What shows where a control is and its state, such as an input's border or a checkbox's box | 3:1 against the colors next to it | 1.4.11 Non-text Contrast |
| A focus ring (the outline around the control you reached with the keyboard) | 3:1 against the colors next to it | 1.4.11 Non-text Contrast |

A result just under the line fails: `4.49:1` does not pass `4.5:1`.

Some things need no check: disabled controls, logos and decorative text. A button with a readable text label does not need a visible border. An empty text input does, because the border is the only thing that shows where to type.

## Step 1: measure a text color on its background

Pick one of these:

- Paste both colors into the [contrast checker](/tools/contrast-checker).
- In your browser's developer tools, inspect the text and open its color picker, which shows the ratio.
- Calculate it in code with the function below. It takes six-digit hex colors.

```ts
// Relative luminance: how much light a color gives off, from 0 (black) to 1 (white)
function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

contrast('#2563eb', '#ffffff'); // 5.168...
```

If your color is written in OKLCH, convert it to hex first with the [OKLCH converter](/tools/oklch-converter). Measure the hex value you actually ship.

Do not judge by eye. Two colors can look equally light and still give different ratios. White text may pass on a blue and fail on a teal that looks just as light.

## Step 2: check light mode and dark mode separately

In dark mode, both the text color and the background change. A pair that passes in one theme tells you nothing about the other. A dark blue that reads well on white is too faint on a near-black page. That is why VaneUI's accent text uses a lighter blue in dark mode.

Compare light text with light backgrounds, and dark text with dark backgrounds. This helper does both at once:

```ts
type Pair = [light: string, dark: string];

function checkPair(text: Pair, surface: Pair, minimum = 4.5) {
  return (['light', 'dark'] as const).map((scheme, i) => {
    const ratio = contrast(text[i], surface[i]);
    return { scheme, ratio: Math.floor(ratio * 100) / 100, pass: ratio >= minimum };
  });
}

// --color-text-accent on --color-bg-primary, as hex
checkPair(['#1143e2', '#51a2ff'], ['#ffffff', '#0a0a0a']);
// [{ scheme: 'light', ratio: 7.17, pass: true }, { scheme: 'dark', ratio: 7.5, pass: true }]
```

Pass `minimum = 3` for large text, input borders and focus rings.

Check every background the text can sit on, including hover and pressed colors. In a running app, set `data-theme="light"` on `<html>` and measure, then switch to `dark` and measure again. [Dark Mode](/docs/customization/dark-mode) lists which color tokens change between themes.

## Step 3: choose white or dark text for a filled button

A filled button has a solid background color, called its fill. Try white text first. If it fails, try near-black text.

Some medium-bright colors are awkward: white text fails on them, and dark gray text can fail too. Use pure black there, or make the fill a little lighter or darker.

VaneUI's filled buttons already have readable text. In light mode, the primary fill is near-black with near-white text. In dark mode it turns around: a light gray fill with near-black text. Secondary, tertiary, accent, success, danger and info use white or very pale text. The warning fill is a light amber, so it has dark brown text.

The same buttons in both themes:

```tsx demo
<Grid2>
  <div data-theme="light">
    <Card>
      <Row flexWrap>
        <Button filled>Primary</Button>
        <Button accent filled>Accent</Button>
        <Button success filled>Success</Button>
        <Button warning filled>Warning</Button>
        <Button danger filled>Danger</Button>
      </Row>
    </Card>
  </div>
  <div data-theme="dark">
    <Card>
      <Row flexWrap>
        <Button filled>Primary</Button>
        <Button accent filled>Accent</Button>
        <Button success filled>Success</Button>
        <Button warning filled>Warning</Button>
        <Button danger filled>Danger</Button>
      </Row>
    </Card>
  </div>
</Grid2>
```

## Step 4: use a light brand color as the accent

White text is unreadable on a light brand color such as yellow (`#facc15`). Switch the button text to dark gray. Add this CSS after the VaneUI stylesheet:

```css
/* after the VaneUI stylesheet */
:root,
:root[data-theme],
[data-theme]:not(:root) {
  --color-bg-filled-accent: #facc15;
  --color-bg-filled-hover-accent: #eab308;
  --color-bg-filled-active-accent: #ca8a04;
}

:root {
  --color-text-filled-accent: oklch(21% 0.034 264.665); /* gray-900 */
  --color-focus-accent: #a16207;
}

:root[data-theme],
[data-theme]:not(:root) {
  --color-focus-accent: light-dark(#a16207, #facc15);
}
```

What each part does:

- The first rule sets the button color, and the colors for hover and press. VaneUI keeps the text readable as the [Button](/docs/basic-components/button) changes color. [Some browsers](/docs/reference/browser-support) paint your hover and pressed colors exactly as written, so measure those too.
- `--color-text-filled-accent` is the text on the button. It is the same in both themes, so one `:root` rule is enough.
- `--color-focus-accent` is the focus ring. Yellow is too faint for a ring on a white page, so light mode uses a darker gold. On the dark page, the yellow itself is easy to see.

Last, paste each pair into the [contrast checker](/tools/contrast-checker), which shows both themes at once. If one fails, make that color lighter or darker until both pass. For what each color is used for, see [Design Tokens](/docs/foundations/design-tokens#color) and [Accessibility](/docs/foundations/accessibility).
