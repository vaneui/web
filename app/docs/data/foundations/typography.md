The VaneUI type scale is set by size props and a small set of font weights, never by pixel values. A size prop moves the height, padding, gap and radius of a component together. On `Text` and the titles it also moves the font size and line height, while the controls keep 14px text from `sm` to `lg`, so text and the component around it stay in proportion. This page lists the type scale and the weights. Its main rule: hierarchy comes from weight and color before size.

## Font stacks

Three CSS variables hold the font families. Components read them, so changing one variable changes every component that uses it.

| Token | Default | Used by |
|-------|---------|---------|
| `--font-sans` | The system sans stack from the Tailwind theme | Text, Link, Button, Input, Avatar |
| `--font-heading` | `var(--font-sans)` | Title, SectionTitle, PageTitle |
| `--font-mono` | The system monospace stack from the Tailwind theme | `Code`, `fontMono` |

Headings follow the body font until you set `--font-heading`. See [Changing the type scale](#changing-the-type-scale) for where to set it.

## Type scale: how sizes become pixels

Each size prop sets a unitless `--fs-unit`. The computed font size is `--fs-unit` times `--fs-base`, and `--fs-base` is half of `--spacing` (0.25rem), so one unit is 2px. `<Text>` at `md` has `--fs-unit: 8`, which is 16px.

| Component | xs | sm | md | lg | xl |
|-----------|----|----|----|----|----|
| `Text` | 12px | 14px | 16px | 18px | 20px |
| `Title` | 14px | 16px | 18px (16px on mobile) | 20px (18px on mobile) | 24px, 22px tablet, 20px mobile |
| `SectionTitle` | 16px | 18px (16px on mobile) | 20px (18px on mobile) | 30px, 28px tablet, 24px mobile | 36px, 32px tablet, 28px mobile |
| `PageTitle` | 20px (18px on mobile) | 24px, 22px tablet, 20px mobile | 30px, 28px tablet, 24px mobile | 48px, 40px tablet, 32px mobile | 60px, 48px tablet, 36px mobile |

Tablet means below 1024px and mobile means below 768px. A cell with one value does not change across breakpoints.

Controls are tighter than body text. `Button`, `IconButton`, `Input`, `Textarea` and `Select` use 12px at `xs`, 14px at `sm`, `md` and `lg`, and 16px at `xl`. From `sm` to `lg` their size steps change height and padding, not the letters, so a `lg` button reads at the same text size as a `sm` one.

| Control size | xs | sm (default) | md | lg | xl |
|--------------|----|--------------|----|----|----|
| Text | 12px | 14px | 14px | 14px | 16px |
| Height (`Button`, `Input`, `Select`) | 24px | 32px | 36px | 40px | 48px |

## Panel scale inside cards, dialogs and popups

A `Card` or `Modal` reads one step smaller than the page, and from `@vaneui/ui` 1.16.0 so do a `Popup` (not a `Tooltip`) and the content of an `Accordion`. Inside the surface, its parts, or `Col`, `Stack`, `Row` and `Grid` wrappers there, a `Title` is 14, 16, 18, 20 and 24px from `xs` to `xl` at every width, on 20, 24, 26, 28 and 32px lines, and an unsized `Text`, `List` or `Blockquote` is 14px on a 20px line. A `Text` with `xs`, `sm`, `lg` or `xl` keeps its size; `md` is the default, so it is 14px there too. Wrap Card copy in `Text` so it follows this scale and takes the size props.

## Weights and line heights

**Titles are semibold (600), buttons and labels are medium (500), body text is regular (400).** The weight steps carry hierarchy, so a body paragraph never needs `fontBold`.

| Role | Weight | Components |
|------|--------|------------|
| Headings | 600 | `Title`, `SectionTitle`, `PageTitle` |
| Buttons and labels | 500 | `Button`, `IconButton`, `Badge`, `Chip`, `Label`, `MenuLabel`, `Th` |
| Body | 400 | `Text`, `List`, `Blockquote` |

Line height follows size. UI text (14px) has 20px lines, body text at `md` has 24px lines (1.5), and headings tighten as they grow: `Title` at `md` is 18px on a 28px line on the page (26px on the panel scale above), and `PageTitle` at `lg` is 1.1 and at `xl` 1.05. `SectionTitle` also takes a slight negative tracking (-0.022em) and `PageTitle` a tighter one (-0.025em), at every size.

## Heading order and levels

**One `PageTitle` (h1) per page, then `SectionTitle` (h2), then `Title` (h3), with no level skipped.**

Screen reader users move through a page by heading level, so the levels run in order. Pick the component by its level, and change how big it looks with a size prop (`<SectionTitle lg>`). When a heading needs another level than its component gives, change the level with `tag` and keep the look. Here the card titles follow the h1 directly, so they are h2s that look like a `Title`:

```tsx
<Col>
  <PageTitle>Projects</PageTitle>
  <Grid2>
    <Card><Title tag="h2">Website redesign</Title></Card>
    <Card><Title tag="h2">Mobile app</Title></Card>
  </Grid2>
</Col>
```

## Product screens and marketing pages

**Keep `Title`, `SectionTitle` and `PageTitle` at `md` on app screens, and choose `lg` or `xl` on marketing pages.**

A `PageTitle` at `lg` is 48px and at `xl` 60px on desktop, which suits a landing page and crowds a settings screen. Dense screens stay readable when the biggest text on them is 30px.

**Do:** set a settings screen header at the default size.

```tsx
<Col>
  <PageTitle>Settings</PageTitle>
  <Text secondary>Manage your profile and notifications.</Text>
</Col>
```

**Don't:** use a 48px title on a screen people use all day. It pushes the controls down and competes with the content.

```tsx
<Col>
  <PageTitle lg>Settings</PageTitle>
  <Text secondary>Manage your profile and notifications.</Text>
</Col>
```

## Secondary text instead of smaller text

**Mark descriptions and help text with `secondary`, not with a smaller size. Keep `xs` for meta text.**

`secondary` uses the muted text color and keeps the size, so help text stays at a readable 14px or more. `xs` is 12px, the smallest `Text` step. It suits meta text in `secondary`: timestamps, counts and captions. It does not suit body text or anything the reader must read to act, such as help text or an error.

**Do:** keep the size and change the color, and use `xs` only for the timestamp.

```tsx
<Col noGap>
  <Text fontMedium>Billing email</Text>
  <Text secondary>Invoices are sent to this address.</Text>
  <Text xs secondary>Changed 2 days ago</Text>
</Col>
```

**Don't:** shrink the help text until it looks like a footnote.

```tsx
<Col noGap>
  <Text fontMedium>Billing email</Text>
  <Text xs>Invoices are sent to this address.</Text>
</Col>
```

## Text roles for common body text

From `@vaneui/ui` 1.15.0, `Text` names four common uses of body text as roles, each standing for props you would otherwise repeat: `lead` is `lg secondary` (the paragraph that opens a page or section), `label` is `sm fontMedium` (the name above a value), `caption` is `xs secondary` (a timestamp or a note under a figure) and `metric` is `xl fontSemibold tabularNums` (a KPI figure). A prop of the same kind next to a role wins, and one role goes on each `Text`. See [Text](/docs/typography-components/text#text-roles).

```tsx
<Col noGap>
  <Text label>Billing email</Text>
  <Text secondary>Invoices are sent to this address.</Text>
  <Text caption>Changed 2 days ago</Text>
</Col>
```

## Semibold titles and regular paragraphs

**Do:** give a section a semibold `Title` and leave the paragraph at regular weight.

```tsx
<Col>
  <Title>Team members</Title>
  <Text>People with access to this workspace.</Text>
</Col>
```

**Don't:** make the paragraph bold to get attention. When everything is bold, nothing is.

```tsx
<Col>
  <Title fontNormal>Team members</Title>
  <Text fontBold>People with access to this workspace.</Text>
</Col>
```

## Numbers and balanced lines

**Use `tabularNums` on figures that update or sit in columns.**

Every digit then has the same width and columns line up. The prop is inherited, so one `Table tabularNums` reaches every cell, and it works on `Text`, `Title`, `Badge`, `Card` and the layout components. Align amount columns with `textRight`. `proportionalNums` undoes it below an ancestor that set it.

`textBalance` evens out the lines of a heading or short centered text. `textPretty` keeps a single word off the last line of a paragraph.

```tsx
<Col>
  <Title textBalance>Check your email to finish signing in</Title>
  <Text textPretty>We sent a link to the address you gave. It works for one hour.</Text>
  <Text tabularNums fontSemibold>$12,480.00</Text>
</Col>
```

## Line length for reading text

**Keep running text to about 45 to 75 characters per line.**

On a long line the eye loses its place on the way back to the start of the next one, and a short one breaks the sentence too often. WCAG 1.4.8 (level AAA) asks for no more than 80 characters. VaneUI has no prop for a reading width, and a `Container` alone is wider than that: at its default `md` it is 64rem, room for more than 100 characters of 16px text. Set the width on the element that holds the prose, with `style={{ maxWidth: '65ch' }}` or a width class in your own Tailwind build (`max-w-prose` is 65ch).

```tsx
<Container>
  <Col style={{ maxWidth: '65ch' }}>
    <PageTitle>Release notes</PageTitle>
    <Text>Version 2 changes the default size of every control and adds a size prop to the Card parts.</Text>
  </Col>
</Container>
```

Tables, dashboards and toolbars can use the full width; the limit is for paragraphs.

## Long text in narrow boxes

**Add `minW0` to the parent and `truncate` to the text so a long name shrinks instead of pushing the row wider.**

A flex item does not shrink below its content, so a long name pushes a row wider. `minW0` on the parent lets it shrink, and `truncate` ends the text in an ellipsis. `lineClamp2` to `lineClamp5` on a `ListItem` cut it after that many lines, and `breakAll` breaks a long token such as a URL anywhere.

```tsx
<Row>
  <Avatar name="Maya Okafor" />
  <Col noGap minW0>
    <Text truncate>Maya Okafor</Text>
    <Text secondary truncate>maya.okafor.with.a.very.long.address@example.com</Text>
  </Col>
</Row>
```

## Inline code and keys follow the sentence

`Code` and `Kbd` are sized in `em`, so they scale with the text around them: `Code` is 87.5% of the surrounding size and `Kbd` about 86% at `md`. They stay balanced inside a heading or a 14px card paragraph without a size prop.

```tsx
<Text>Press <Kbd>Ctrl</Kbd> + <Kbd>K</Kbd>, then run <Code>npm install @vaneui/ui</Code>.</Text>
```

## Changing the type scale

Set `--font-sans`, `--font-heading` or `--font-mono` on `:root` to change the families, and `--fs-unit-xs` through `--fs-unit-xl` to move the body scale. See [CSS variables](/docs/customization/css-variables) for the full token list, [Theme defaults](/docs/customization/theme-defaults) to change a component's default size or weight, and [Customizing styles](/docs/customization/customizing-styles) for per-instance overrides. Related guidance: [Spacing and layout](/docs/foundations/spacing-and-layout), [Writing UI text](/docs/foundations/writing-ui-text) and [Principles](/docs/foundations/principles).
