A color scale is one color in 11 shades, from very light (step 50) to very dark (step 950). A theme takes its text, background, border and button colors from those shades. This guide builds a scale from your brand color and plugs it into VaneUI's accent colors.

If you only want your brand color on the components, you do not need a scale. Set one [seed color](/docs/customization/css-variables#seed-colors), and VaneUI works out the accent colors for light and dark:

```css
:root { --seed-accent: #2563eb; }
```

Follow the steps below when you want to choose each shade yourself. The [theme generator](/tools/theme-generator) does the same work in the browser.

## Why OKLCH lightness matches what people see

OKLCH is a way to write a color in CSS with three numbers:

| Part | Range | What it changes |
|------|-------|-----------------|
| `L` (lightness) | 0 to 100% | how light the color looks |
| `C` (chroma) | 0 to about 0.37 on screens | how colorful it is; 0 is gray |
| `h` (hue) | 0 to 360 | which color: red, green, blue and so on |

```css
.brand {
  background: oklch(54.6% 0.215 262.9);
}
```

The useful part is `L`. Two colors with the same `L` look about equally light, whatever their hue. So one list of lightness values works for a blue, a teal or an amber scale. Older formats such as HSL do not do this: they call pure yellow and pure blue equally light.

## Step 1: convert a hex brand color to OKLCH

Paste your color into the [OKLCH converter](/tools/oklch-converter), or use this function. It expects a six-digit `#rrggbb` value:

```ts
function hexToOklch(hex: string): [l: number, c: number, h: number] {
  const toLinear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  const [r, g, b] = [1, 3, 5].map((i) => toLinear(parseInt(hex.slice(i, i + 2), 16) / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [L, Math.hypot(A, B), (Math.atan2(B, A) * 180 / Math.PI + 360) % 360];
}
```

For the blue `#2563eb`, the result is `oklch(54.6% 0.215 262.9)`.

## Step 2: give each shade a lightness and a strength

Keep your color's hue. Give each step a fixed lightness, and a share of your color's chroma:

| Step | Lightness | Chroma share | Typical use |
|------|-----------|--------------|-------------|
| 50 | 97% | 0.12 | tinted background |
| 100 | 93% | 0.25 | hover background |
| 200 | 87% | 0.45 | light border |
| 300 | 80% | 0.70 | border |
| 400 | 71% | 0.90 | text on dark backgrounds |
| 500 | 63% | 1.00 | accents, icons |
| 600 | 56% | 1.00 | button with white text |
| 700 | 49% | 0.90 | text on light backgrounds |
| 800 | 43% | 0.78 | pressed button |
| 900 | 37% | 0.65 | dark mode hover and pressed (near this step) |
| 950 | 27% | 0.50 | dark tinted background |

The lightest and darkest shades get less chroma. At full strength, a pale tint looks neon and a dark shade glows on a dark page.

Yellows and oranges are an exception to "keep the hue". Their dark shades turn brown. Move the hue a little toward orange in the dark steps, as VaneUI's warning colors do.

## Step 3: keep every shade inside the sRGB gamut

A standard screen shows a limited range of colors, called the sRGB gamut. OKLCH can describe colors outside it. The browser then changes such a color, so you see something other than what you wrote. To fix that, lower the chroma until the color fits, and leave lightness and hue alone.

This code does that and builds the whole scale. It uses `hexToOklch` from step 1:

```ts
function oklchToLinearSrgb(L: number, C: number, h: number): number[] {
  const a = C * Math.cos((h * Math.PI) / 180);
  const b = C * Math.sin((h * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

const inSrgb = (L: number, C: number, h: number) =>
  oklchToLinearSrgb(L, C, h).every((v) => v >= -1e-6 && v <= 1 + 1e-6);

/** The highest chroma sRGB can show at this lightness and hue */
function maxChroma(L: number, h: number): number {
  let lo = 0;
  let hi = 0.4;
  for (let i = 0; i < 30; i++) {
    const mid = (lo + hi) / 2;
    if (inSrgb(L, mid, h)) lo = mid;
    else hi = mid;
  }
  return lo;
}

const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
const LIGHTNESS = [0.97, 0.93, 0.87, 0.8, 0.71, 0.63, 0.56, 0.49, 0.43, 0.37, 0.27];
const CHROMA_SHARE = [0.12, 0.25, 0.45, 0.7, 0.9, 1, 1, 0.9, 0.78, 0.65, 0.5];

function buildRamp(brandHex: string): Record<number, string> {
  const [, brandChroma, hue] = hexToOklch(brandHex);
  return Object.fromEntries(STEPS.map((step, i) => {
    const L = LIGHTNESS[i];
    const C = Math.min(brandChroma * CHROMA_SHARE[i], maxChroma(L, hue));
    // Round chroma down, so the rounded value stays inside the gamut
    return [step, `oklch(${(L * 100).toFixed(0)}% ${(Math.floor(C * 1000) / 1000).toFixed(3)} ${hue.toFixed(1)})`];
  }));
}
```

`buildRamp('#2563eb')` returns this scale:

| Step | Color | Hex |
|------|-------|-----|
| 50 | `oklch(97% 0.014 262.9)` | `#f0f5ff` |
| 100 | `oklch(93% 0.033 262.9)` | `#dce8ff` |
| 200 | `oklch(87% 0.063 262.9)` | `#bfd5ff` |
| 300 | `oklch(80% 0.100 262.9)` | `#9cbeff` |
| 400 | `oklch(71% 0.150 262.9)` | `#6f9fff` |
| 500 | `oklch(63% 0.198 262.9)` | `#4581ff` |
| 600 | `oklch(56% 0.215 262.9)` | `#2968f0` |
| 700 | `oklch(49% 0.193 262.9)` | `#1f55cb` |
| 800 | `oklch(43% 0.167 262.9)` | `#1946a9` |
| 900 | `oklch(37% 0.139 262.9)` | `#143888` |
| 950 | `oklch(27% 0.107 262.9)` | `#072159` |

## Step 4: map the shades to VaneUI's accent tokens

A theme does not use shades directly. Each job, such as text or border, has a token, and each token gets one shade for light and one for dark. VaneUI's default accent does it like this:

| Job | Token | Light | Dark |
|-----|-------|-------|------|
| Text | `--color-text-accent` | a little darker than 700 | 400 |
| Background | `--color-bg-accent` | 50 | 950 |
| Hover background | `--color-bg-hover-accent` | 100 | between 950 and 900 |
| Pressed background | `--color-bg-active-accent` | 200 | between 950 and 900, lighter than hover |
| Button background | `--color-bg-filled-accent` | 600 | 600 |
| Button hover | `--color-bg-filled-hover-accent` | 700 | 700 |
| Button pressed | `--color-bg-filled-active-accent` | 800 | 800 |
| Border | `--color-border-accent` | 300 | 700 |
| Focus ring | `--color-focus-accent` | 600 | 400 |
| Text on the button | `--color-text-filled-accent` | white | white |

The hover and pressed tokens tell VaneUI which way to shift a color. A few components [paint them exactly as written](/docs/customization/css-variables#where-the-hover-and-pressed-tokens-are-painted), so keep text readable on them.

The default accent in both themes:

```tsx demo
<Grid2>
  <div data-theme="light">
    <Card accent>
      <Text>Light: accent text on its 50 background, border 300</Text>
      <Row flexWrap>
        <Button accent>Outline</Button>
        <Button accent filled>Filled 600</Button>
      </Row>
    </Card>
  </div>
  <div data-theme="dark">
    <Card accent>
      <Text>Dark: text 400 on background 950, border 700</Text>
      <Row flexWrap>
        <Button accent>Outline</Button>
        <Button accent filled>Filled 600</Button>
      </Row>
    </Card>
  </div>
</Grid2>
```

## Step 5: paste the scale into your CSS

Put this after the VaneUI stylesheet. The first rule holds the light colors. The second holds light and dark together. The button colors are the same in both themes, so they are only in the first rule. [Dark Mode Tokens with light-dark() and Tailwind CSS v4](/docs/guides/light-dark-tailwind-v4) explains the selectors.

```css
:root {
  --color-text-accent: oklch(49% 0.193 262.9);
  --color-bg-accent: oklch(97% 0.014 262.9);
  --color-bg-hover-accent: oklch(93% 0.033 262.9);
  --color-bg-active-accent: oklch(91% 0.043 262.9);
  --color-bg-filled-accent: oklch(56% 0.215 262.9);
  --color-bg-filled-hover-accent: oklch(49% 0.193 262.9);
  --color-bg-filled-active-accent: oklch(43% 0.167 262.9);
  --color-border-accent: oklch(80% 0.100 262.9);
  --color-focus-accent: oklch(56% 0.215 262.9);
}

:root[data-theme],
[data-theme]:not(:root) {
  --color-text-accent: light-dark(oklch(49% 0.193 262.9), oklch(71% 0.150 262.9));
  --color-bg-accent: light-dark(oklch(97% 0.014 262.9), oklch(27% 0.107 262.9));
  --color-bg-hover-accent: light-dark(oklch(93% 0.033 262.9), oklch(32% 0.123 262.9));
  --color-bg-active-accent: light-dark(oklch(91% 0.043 262.9), oklch(34% 0.129 262.9));
  --color-border-accent: light-dark(oklch(80% 0.100 262.9), oklch(49% 0.193 262.9));
  --color-focus-accent: light-dark(oklch(56% 0.215 262.9), oklch(71% 0.150 262.9));
}
```

The light pressed background is not step 200. That shade is too dark for the accent text on it in [some browsers](/docs/reference/browser-support), so the CSS uses a lighter one.

With this blue, accent text is readable on white and on the dark page, and white text is readable on the button. Check your own color before you ship it. Another hue at the same lightness can fail. In a scale built from the teal `#14b8a6`, white text on step 600 is just short of the minimum. That minimum is a contrast ratio of 4.5:1, a measure of how far apart the text and background are in brightness. [Checking Color Contrast in Light and Dark Mode](/docs/guides/color-contrast-light-dark) shows how to measure each pair.

For the other color groups VaneUI reads, see [CSS Variables](/docs/customization/css-variables). For how each color job is used on a screen, see [Color](/docs/foundations/color).
