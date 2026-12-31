VaneUI ships no icon set. Bring any set of SVG icons that draw in `currentColor`, and the components size and color them. The examples on this site use lucide-react.

```tsx demo
<Card>
  <Row flexWrap>
    <Button filled><Plus /> New project</Button>
    <Button><Download /> Export</Button>
    <IconButton aria-label="Search"><Search /></IconButton>
    <IconButton aria-label="Settings"><Settings /></IconButton>
  </Row>
</Card>
```

## Controls size their own icons

Put an SVG inside a control and it takes that control's icon size, with no prop on the icon. `Button`, `IconButton`, `NavLink`, `MenuItem`, `MenuLabel` and the sections of a field use this scale:

| Size | `xs` | `sm` | `md` | `lg` | `xl` |
|------|------|------|------|------|------|
| Icon in a control | 14px | 16px | 16px | 16px | 20px |

```tsx preview
<Row flexWrap>
  <Button xs><Star /> xs</Button>
  <Button><Star /> sm</Button>
  <Button md><Star /> md</Button>
  <Button lg><Star /> lg</Button>
  <Button xl><Star /> xl</Button>
</Row>
```

## The Icon component has a larger scale

For an icon that stands on its own, such as in an empty state or a feature list, wrap it in [`Icon`](/docs/basic-components/icon). `md` is the default.

| Size | `xs` | `sm` | `md` | `lg` | `xl` |
|------|------|------|------|------|------|
| `Icon` | 12px | 16px | 20px | 24px | 32px |

```tsx preview
<Row flexWrap itemsEnd>
  <Col noGap itemsCenter><Icon xs><Star /></Icon><Text xs>xs</Text></Col>
  <Col noGap itemsCenter><Icon sm><Star /></Icon><Text xs>sm</Text></Col>
  <Col noGap itemsCenter><Icon><Star /></Icon><Text xs>md</Text></Col>
  <Col noGap itemsCenter><Icon lg><Star /></Icon><Text xs>lg</Text></Col>
  <Col noGap itemsCenter><Icon xl><Star /></Icon><Text xs>xl</Text></Col>
</Row>
```

## Icons take the text color

An icon drawn in `currentColor` follows the appearance and variant of the component around it, in light mode and dark. You set the color once, on the component.

```tsx preview
<Row flexWrap>
  <Button><Heart /> Primary</Button>
  <Button secondary><Heart /> Secondary</Button>
  <Button success><Heart /> Success</Button>
  <Button danger><Trash /> Danger</Button>
  <Button accent filled><Heart /> Filled</Button>
</Row>
```

## One icon set with one stroke style

Icons from one set share a grid, a stroke width and a corner style. Mixing sets, or filled with outline icons, makes one toolbar look like parts of two products.

```tsx preview
<Grid2>
  <Col>
    <Card>
      <Row flexWrap>
        <IconButton aria-label="Favorite"><Heart /></IconButton>
        <IconButton aria-label="Rate"><Star /></IconButton>
        <IconButton aria-label="Notifications"><Bell /></IconButton>
      </Row>
    </Card>
    <Row itemsStart>
      <Badge success>Do</Badge>
      <Text sm>Keep one style and one stroke width.</Text>
    </Row>
  </Col>
  <Col>
    <Card>
      <Row flexWrap>
        <IconButton aria-label="Favorite"><Heart fill="currentColor" /></IconButton>
        <IconButton aria-label="Rate"><Star strokeWidth={1} /></IconButton>
        <IconButton aria-label="Notifications"><Bell strokeWidth={3} /></IconButton>
      </Row>
    </Card>
    <Row itemsStart>
      <Badge danger>Don&apos;t</Badge>
      <Text sm>Mix filled, hairline and heavy icons.</Text>
    </Row>
  </Col>
</Grid2>
```

A filled shape can still show a state, such as a saved favorite, when the whole product uses it that way.

## A word beside an icon that is not obvious

Few icons mean one thing to everyone. A magnifier for search is safe. An action such as sharing, copying or publishing is clearer with a word.

```tsx preview
<Grid2>
  <Col>
    <Card>
      <Row flexWrap>
        <Button><Share2 /> Share</Button>
        <Button><Copy /> Duplicate</Button>
        <Button><Upload /> Publish</Button>
      </Row>
    </Card>
    <Row itemsStart>
      <Badge success>Do</Badge>
      <Text sm>Name the action next to its icon.</Text>
    </Row>
  </Col>
  <Col>
    <Card>
      <Row flexWrap>
        <IconButton aria-label="Share"><Share2 /></IconButton>
        <IconButton aria-label="Duplicate"><Copy /></IconButton>
        <IconButton aria-label="Publish"><Upload /></IconButton>
      </Row>
    </Card>
    <Row itemsStart>
      <Badge danger>Don&apos;t</Badge>
      <Text sm>Leave the reader to guess what each symbol does.</Text>
    </Row>
  </Col>
</Grid2>
```

## Names for screen readers

An [`IconButton`](/docs/basic-components/icon-button) has no text, so always give it an `aria-label` that names the action: "Delete draft", not "Trash". A [`Button`](/docs/basic-components/button) with a word needs none.

A decorative icon beside text adds nothing for a screen reader. lucide-react sets `aria-hidden="true"` on an icon unless you give it an ARIA attribute, a `role` or a title. `Icon` hides itself the same way, and becomes an image with a name when you pass `aria-label`. With another icon set, check what its SVGs announce.

## Mirror directional icons in right-to-left text

An arrow that means "next" or "back" points along the reading direction, so it should flip under `dir="rtl"`. A clock, a check mark or a logo should not. The default separator chevron of a [`Breadcrumb`](/docs/basic-components/breadcrumb) flips by itself. Your own icons do not.

```tsx preview
<Grid2>
  <Col>
    <Card dir="rtl" lang="ar">
      <Row><Button>التالي <ArrowLeft /></Button></Row>
    </Card>
    <Row itemsStart>
      <Badge success>Do</Badge>
      <Text sm>Point "next" to the left in a right-to-left page.</Text>
    </Row>
  </Col>
  <Col>
    <Card dir="rtl" lang="ar">
      <Row><Button>التالي <ArrowRight /></Button></Row>
    </Card>
    <Row itemsStart>
      <Badge danger>Don&apos;t</Badge>
      <Text sm>Keep the left-to-right arrow, which now points back.</Text>
    </Row>
  </Col>
</Grid2>
```

One CSS rule mirrors every icon you mark with a class, such as `<ArrowRight className="icon-directional" />`:

```css
[dir="rtl"] .icon-directional {
  scale: -1 1;
}
```

The [Accessibility](/docs/foundations/accessibility) page has the checklist for a whole screen.

## Icon tokens and code

Icons have no color token of their own, because they take the text color around them. Their size comes from the `--icon-size` variable, which [CSS variables](/docs/customization/css-variables#icon-sizing-decoupled-from-font-size) explains. The [Icon](/docs/basic-components/icon) page lists the props of `Icon`, and [theme defaults](/docs/customization/theme-defaults) change its default size. [All Tokens](/docs/foundations/all-tokens) lists every token by name.
