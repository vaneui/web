You do not need to write code to design for VaneUI. You need the names of its options, its values for color, type and spacing, and a way to hand a screen over that a developer can build without guessing.

## Five sizes, eight appearances, three variants, four shapes

VaneUI describes a component with words, and the developer types the same words as [boolean props](/docs/getting-started/core-concepts#boolean-props-api). Each row of the picture below shows one set of choices and the prop name of each option. Buttons start at `sm`, `primary`, `outline` and `squircle`. `primary` is the neutral ink, not the brand color: blue is `accent`.

```tsx preview
<Card>
  <Text label>Size</Text>
  <Row flexWrap itemsEnd>
    <Col noGap itemsCenter><Button xs>Save</Button><Code>xs</Code></Col>
    <Col noGap itemsCenter><Button>Save</Button><Code>sm</Code></Col>
    <Col noGap itemsCenter><Button md>Save</Button><Code>md</Code></Col>
    <Col noGap itemsCenter><Button lg>Save</Button><Code>lg</Code></Col>
    <Col noGap itemsCenter><Button xl>Save</Button><Code>xl</Code></Col>
  </Row>
  <Text label>Appearance</Text>
  <Row flexWrap>
    <Badge primary filled>primary</Badge>
    <Badge filled>secondary</Badge>
    <Badge tertiary filled>tertiary</Badge>
    <Badge accent filled>accent</Badge>
    <Badge success filled>success</Badge>
    <Badge danger filled>danger</Badge>
    <Badge warning filled>warning</Badge>
    <Badge info filled>info</Badge>
  </Row>
  <Text label>Variant</Text>
  <Row flexWrap>
    <Col noGap itemsCenter><Button filled>Save</Button><Code>filled</Code></Col>
    <Col noGap itemsCenter><Button>Save</Button><Code>outline</Code></Col>
    <Col noGap itemsCenter><Button ghost>Save</Button><Code>ghost</Code></Col>
  </Row>
  <Text label>Shape</Text>
  <Row flexWrap>
    <Col noGap itemsCenter><Button>Save</Button><Code>squircle</Code></Col>
    <Col noGap itemsCenter><Button rounded>Save</Button><Code>rounded</Code></Col>
    <Col noGap itemsCenter><Button pill>Save</Button><Code>pill</Code></Col>
    <Col noGap itemsCenter><Button sharp>Save</Button><Code>sharp</Code></Col>
  </Row>
</Card>
```

A size sets the text, padding, gap and corners together, so one word replaces several measurements. A `Button` keeps 14px text from `sm` to `lg`: only its height, padding and corners grow. Defaults differ by component: a `Button` starts at `sm` and a `Card` at `md`.

## Import the tokens

VaneUI has no design file library and no Figma kit. You bring its values into your tool from one file, `@vaneui/ui/tokens.json`, in the Design Tokens Community Group (DTCG) format.

1. **Get the file.** It ships inside the npm package, at `node_modules/@vaneui/ui/dist/tokens.json`. This site has no download link, so ask a developer for it.
2. **Import it.** Any importer that reads DTCG can read it, whether it is built into your design tool or added as a plugin. Some values point to others, such as a gray that names a step of the neutral ramp, so use an importer that follows these aliases.
3. **Make styles from the groups:**

| Group in the file | Make into | Notes |
|-------------------|-----------|-------|
| `light.color`, `dark.color` | Color styles or variables with a light and a dark mode | Both have the same names. `palette.neutral` is the gray ramp they point to |
| `typography` | Text styles | The sizes of `Text` and the titles, each for desktop, tablet and phone |
| `light.shadow`, `dark.shadow` | Effect styles | `raised` for a card with a shadow, `overlay` for menus and popups, `dialog` for a `Modal` |
| `radius`, `spacing`, `controlHeight` | Number variables | Corners, the spacing base and the height of buttons and fields. `spacing` is in rem, where 1rem is 16px |

**Squircle corners.** Buttons, fields and cards have softer corners than a plain radius. If your tool has corner smoothing, turn it on and use 2.4 times the `radius` from the file. A button or field corner never goes past half its height. If your tool has no smoothing, draw the plain radius: [some browsers](/docs/reference/browser-support) show exactly that.

**The panel scale.** Inside a `Card`, a `Modal`, a `Popup` or an open `Accordion`, text is smaller than on the page. At the default size, a `Title` there is 18px on every screen, and body text is 14px in place of 16px. Use the `sm` text style for body text in your panels. A `Tooltip` is not a panel and has its own sizes.

[Design Tokens](/docs/foundations/design-tokens) explains what each value is for, and [All Tokens](/docs/foundations/all-tokens) lists every one. A team can also design in the browser with the tools below.

## Tools on this site

- [Theme Generator](/tools/theme-generator): a light and dark palette from your brand color.
- [Contrast Checker](/tools/contrast-checker): whether a pair of colors can be read, in both modes.
- [OKLCH Converter](/tools/oklch-converter): a hex value as the OKLCH the tokens use.
- [Playground](/playground): components with live code to change.
- [Blocks](/blocks): finished cards, sections and pages to start from.

## Name components and props in the spec

Write each element as its component and props, such as `<Button accent filled>`. "A small blue button" leaves three choices open. Use size and appearance names in place of pixels and hex values, and say what changes on a phone and in dark mode.

A design usually shows the ideal case. Draw what happens with a long name, and what the screen looks like while its data loads.

```tsx preview
<Grid2>
  <Col>
    <Card>
      <Title as="div">Quarterly planning for the whole northern region</Title>
      <Text secondary>Edited by Alexandra Montgomery-Fitzgerald</Text>
    </Card>
    <Row itemsStart>
      <Badge success>Do</Badge>
      <Text sm>Test a long title and show that it wraps.</Text>
    </Row>
  </Col>
  <Col>
    <Card>
      <Title as="div" truncate>Quarterly planning for the whole northern region</Title>
      <Text secondary truncate>Edited by Alexandra Montgomery-Fitzgerald</Text>
    </Card>
    <Row itemsStart>
      <Badge danger>Don&apos;t</Badge>
      <Text sm>Cut off the only place the full name appears.</Text>
    </Row>
  </Col>
</Grid2>
```

For loading, the [`skeleton` prop](/docs/basic-components/skeleton) draws any component, or a whole card, as a placeholder in its own layout. Ask for it by name.

```tsx preview
<Grid2>
  <Col>
    <Card skeleton>
      <Title as="div">Website redesign</Title>
      <Text>Twelve tasks, three due this week.</Text>
      <Row><Button>Open</Button></Row>
    </Card>
    <Row itemsStart>
      <Badge success>Do</Badge>
      <Text sm>Keep the layout while the content loads.</Text>
    </Row>
  </Col>
  <Col>
    <Card>
      <Text secondary>Loading...</Text>
    </Card>
    <Row itemsStart>
      <Badge danger>Don&apos;t</Badge>
      <Text sm>Show one word and let the page jump when the data arrives.</Text>
    </Row>
  </Col>
</Grid2>
```

## Show both modes

Every appearance has a light and a dark version, so you design the layout once. Check the screens where color matters in both.

```tsx preview
<Grid2>
  <Card data-theme="light">
    <Row justifyBetween><Text label>Light</Text><Badge success>Paid</Badge></Row>
    <Row><Button filled>Send receipt</Button></Row>
  </Card>
  <Card data-theme="dark">
    <Row justifyBetween><Text label>Dark</Text><Badge success>Paid</Badge></Row>
    <Row><Button filled>Send receipt</Button></Row>
  </Card>
</Grid2>
```

## Checklist for a design review

- **Phone width.** Nothing scrolls sideways at 320px.
- **Dark mode.** Text, borders and pictures still read.
- **Contrast.** Any color of your own passes the [Contrast Checker](/tools/contrast-checker).
- **Focus.** Keyboard focus is visible, also on custom surfaces.
- **Long text.** Names, emails and translated labels have room to wrap.
- **Empty and loading states.** Each list, table and chart has both, with the `skeleton` prop for loading.

## The rules behind the components

Start with [Design Principles](/docs/foundations/principles), then read [Color](/docs/foundations/color), [Chart Colors](/docs/foundations/chart-colors), [Typography](/docs/foundations/typography), [Spacing and Layout](/docs/foundations/spacing-and-layout), [Shape](/docs/foundations/shape), [Icons](/docs/foundations/icons), [Elevation](/docs/foundations/elevation), [Motion](/docs/foundations/motion) and [Accessibility](/docs/foundations/accessibility). [Writing UI Text](/docs/foundations/writing-ui-text) covers the words on the screen.
