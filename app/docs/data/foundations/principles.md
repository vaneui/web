These design principles are the rules the VaneUI defaults encode. A bare `<Button>`, `<Card>` or `<Title>` already follows them, so use the components as they come and add props only to say something the defaults cannot. Each principle states a rule in bold, the reason for it, the props that support it and a Do/Don't pair. The linked pages go deeper.

## Surface, region and help text: the words these pages share

The Foundations pages use three terms in one sense each:

- **Surface:** a component that paints its own background, such as `Card`, `Modal`, `Popup` and `Alert`. `Row`, `Col` and `Stack` paint nothing by default, so they are not surfaces.
- **Region:** a group the reader treats as one task: a Card, a dialog, a form or a toolbar. A form inside a dialog is part of the dialog's region.
- **Help text:** the line under a field that explains it, set with the `description` prop of `Field`.

## One focal point per region

**Each region has one filled Button, and every other action is outline or ghost.**

A screen with several loud actions gives the reader no starting point. One filled Button marks the action the region exists for, and the quieter ones stay available without competing.

`Button` is `outline` by default, so a plain `<Button>` is already the quiet choice. Add `filled` to one Button per region. Cancel and other secondary actions are `<Button secondary>`, a gray outline Button. `ghost` is for low-emphasis actions in toolbars and table rows. Details are on the [Color](/docs/foundations/color) page.

**Do:** one filled action, the others quiet.

```tsx demo
<Row>
  <Button secondary>Cancel</Button>
  <Button>Save draft</Button>
  <Button filled>Publish</Button>
</Row>
```

**Don't:** two filled actions that both ask for the first click.

```tsx
<Row>
  <Button filled>Save draft</Button>
  <Button filled success>Publish</Button>
</Row>
```

## Hierarchy by weight and color before size

**Separate levels of hierarchy with font weight and `secondary` text first, and add a size step only when weight and `secondary` are not enough.**

Many sizes on one screen read as noise. Weight and gray carry hierarchy with no layout cost.

`Title`, `SectionTitle` and `PageTitle` are 600 (semibold), `Button`, `Badge`, `Label` and `Th` are 500 (medium), and body text is 400. Descriptions and help text take `secondary` at their normal size; `xs` is for meta text such as a timestamp. Sizes by component are on the [Typography](/docs/foundations/typography) page.

**Do:** the default sizes, a heavier title and a gray description.

```tsx demo
<Card>
  <Title>Invoice 1042</Title>
  <Text secondary>Sent to Maya Okafor on 12 Dec</Text>
</Card>
```

**Don't:** a new size for every line.

```tsx
<Card>
  <Text xl>Invoice 1042</Text>
  <Text sm>Sent to Maya Okafor</Text>
  <Text xs>on 12 Dec</Text>
</Card>
```

## Group with space, separate with lines, raise with surfaces

**`gap` groups items, `Divider` or `divided` separates rows, and a `Card` holds one object. Do not nest Cards only to group content.**

Distance between items says what belongs together. A line is for rows that would otherwise run into each other. A surface is for something the reader treats as one thing. A Card inside an app frame Card, or a Card the reader picks from a list, is fine.

`Row`, `Col` and `Stack` have a `gap` that follows their size. `divided` on `Row`, `Col` and `Stack` draws a 1px line between children instead of the gap. See [Spacing and layout](/docs/foundations/spacing-and-layout).

**Do:** one Card, rows separated by lines.

```tsx
<Card>
  <Title>Plan</Title>
  <Col divided>
    <Row sm paddingY justifyBetween><Text>Seats</Text><Text secondary>12</Text></Row>
    <Row sm paddingY justifyBetween><Text>Storage</Text><Text secondary>80GB</Text></Row>
  </Col>
</Card>
```

**Don't:** a bordered Card around every row.

```tsx
<Card>
  <Card><Text>Seats: 12</Text></Card>
  <Card><Text>Storage: 80GB</Text></Card>
</Card>
```

## Size props, not pixels

**Choose one size prop per component and let it scale height, padding, gap and radius together. Keep `Button`, `Input` and other controls in one row on the same size.**

A size prop changes those values through one set of variables, so the proportions stay right. A pixel class changes one and leaves the others behind. `Text` and the titles also change their text size with the size prop; the controls keep 14px text from `sm` to `lg` and change it only at `xs` and `xl`.

`Input` and `Button` are both `sm` by default, so they share a height. When you change one (`<Input md>`), change the other (`<Button md>`). See [Spacing and layout](/docs/foundations/spacing-and-layout).

**Do:** matching sizes.

```tsx demo
<Row itemsEnd>
  <Field label="Email">
    <Input md type="email" placeholder="you@company.com" />
  </Field>
  <Button md filled>Subscribe</Button>
</Row>
```

**Don't:** a field and a button that are different heights.

```tsx
<Row itemsEnd>
  <Field label="Email">
    <Input lg type="email" placeholder="you@company.com" />
  </Field>
  <Button xs filled>Subscribe</Button>
</Row>
```

## Color carries meaning

**Keep color neutral by default, use `accent` to mark state and place, and use a status color (`success`, `danger`, `warning`, `info`) only for a status, always with a word or icon.**

If every element has a color, color says nothing. A reader with color vision loss or a monochrome display must still get the status, so the word does the work and the color supports it.

`primary`, `secondary` and `tertiary` are neutral grays. `accent` is blue and marks checked and selected controls, the `NavLink` indicator and `Progress`; it is not a second brand color for buttons. `success`, `danger`, `warning` and `info` are for state. See [Color](/docs/foundations/color).

**Do:** a status color with its word.

```tsx demo
<Row>
  <Badge success dot>Paid</Badge>
  <Badge danger dot>Overdue</Badge>
</Row>
```

**Don't:** a dot with no word beside it, and color on neutral content. The `aria-label` names the dot for a screen reader, but a sighted reader still gets the status from its color alone.

```tsx
<Row>
  <Badge success dot aria-label="Paid" />
  <Badge danger filled>Settings</Badge>
</Row>
```

## Flat in the page, shadows for what floats

**Content in the page flow, such as `Card` and `Button`, has no shadow. `Popup`, `Menu` and `Modal` float and carry the shadow. In dark mode, depth comes from a lighter gray surface.**

A shadow says "this sits above the page". On content that does not, it says something false and adds weight to every row.

`Card` and `Button` have no shadow by default, `Modal` has one, and a primary Card, Modal and Popup paint `--color-bg-raised` in dark mode. See [Elevation](/docs/foundations/elevation).

**Do:** a flat Card, a Menu that floats.

```tsx
<Card>
  <Title>Project</Title>
  <Menu trigger={<Button>Actions</Button>}>
    <MenuItem>Rename</MenuItem>
  </Menu>
</Card>
```

**Don't:** `shadow` on every Card in a list.

```tsx
<Col>
  <Card shadow>Row one</Card>
  <Card shadow>Row two</Card>
</Col>
```

## Numbers line up

**Use `tabularNums` for figures that change or sit in columns, align amounts to the right, and make a figure larger than its label.**

Proportional digits make a column of amounts ragged and make a counter jitter as it changes. The figure is what the reader came for, so it leads.

`tabularNums` works on the typography components, `Badge`, `Table` and the layout components, and it is inherited. Align amounts with `textRight`: digits run left to right in right-to-left text too, so the right edge lines up the place values in either direction. See [Typography](/docs/foundations/typography).

**Do:** equal-width digits, amounts right-aligned.

```tsx demo
<Table tabularNums>
  <Thead><Tr><Th>Item</Th><Th textRight>Amount</Th></Tr></Thead>
  <Tbody>
    <Tr><Td>Seats</Td><Td textRight>$1,111.00</Td></Tr>
    <Tr><Td>Storage</Td><Td textRight>$88.50</Td></Tr>
  </Tbody>
</Table>
```

**Don't:** left-aligned amounts in proportional digits.

```tsx
<Table>
  <Tbody>
    <Tr><Td>Seats</Td><Td>$1,111.00</Td></Tr>
    <Tr><Td>Storage</Td><Td>$88.50</Td></Tr>
  </Tbody>
</Table>
```

## Dense where people work, roomy where they read

**App screens keep `md` titles and `sm` controls. Marketing and reading pages set `lg` or `xl` titles and roomier sections.**

A dashboard is scanned and operated, so it favors density. A landing page is read once, so it favors air and large headings.

Controls default to `sm` and titles to `md`, which suits an app. For a page that persuades, set the size on the `Section` and on the titles: a Section's size sets its padding and gap and does not reach the components inside it. See [Typography](/docs/foundations/typography).

**Do:** size matched to the job of the page.

```tsx
<Section lg>
  <PageTitle lg>Ship interfaces faster</PageTitle>
  <Text lg secondary>Components that follow one set of rules.</Text>
  <Button lg filled>Get started</Button>
</Section>
```

**Don't:** a marketing hero and a dense table on the same scale. Pick the size per page type, not per component.

## Where each design principle is documented in detail

Each principle has a page that lists the exact values and props.

| Principle | Page |
|-----------|------|
| One focal point per region | [Color](/docs/foundations/color) |
| Hierarchy by weight and color | [Typography](/docs/foundations/typography) |
| Group with space, separate with lines | [Spacing and layout](/docs/foundations/spacing-and-layout) |
| Size props, not pixels | [Spacing and layout](/docs/foundations/spacing-and-layout) |
| Color carries meaning | [Color](/docs/foundations/color) |
| Flat in the page, shadows for what floats | [Elevation](/docs/foundations/elevation) |
| Numbers line up | [Typography](/docs/foundations/typography) |
| Dense where people work, roomy where they read | [Typography](/docs/foundations/typography) |

Corner shape, motion, accessibility and wording follow the same approach on [Shape](/docs/foundations/shape), [Motion](/docs/foundations/motion), [Accessibility](/docs/foundations/accessibility) and [Writing UI text](/docs/foundations/writing-ui-text). To change a default instead of working within it, see [Theming overview](/docs/customization/theming-overview).
