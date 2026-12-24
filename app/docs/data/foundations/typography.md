VaneUI has one type scale: three heading components and `Text`, each in five sizes. This page shows the scale and how to build a clear hierarchy with it on an app screen.

## The type scale on real titles and text

`PageTitle` names the screen, `SectionTitle` starts a part of it and `Title` heads a card or a small group. `Text` carries everything else.

```tsx preview
<Col>
  <PageTitle tag="div">Page title</PageTitle>
  <SectionTitle tag="div">Section title</SectionTitle>
  <Title tag="div">Title</Title>
  <Text>Body text for sentences and paragraphs.</Text>
  <Text secondary>Secondary text for descriptions and help.</Text>
  <Text xs secondary>Extra small text for timestamps and counts.</Text>
  <Row flexWrap itemsBaseline>
    <Text xs>Text xs</Text>
    <Text sm>Text sm</Text>
    <Text>Text md</Text>
    <Text lg>Text lg</Text>
    <Text xl>Text xl</Text>
  </Row>
</Col>
```

You change size with a prop such as `sm` or `lg`, never with a pixel value. Buttons and fields keep the same text size from `sm` to `lg`, and grow in height and padding instead.

## Weight and color carry hierarchy before size

Titles are semibold, buttons and labels are medium, and body text is regular. Those weights, plus `secondary` for quieter text, are usually enough to show what matters. A bigger size is the last thing to reach for.

```tsx preview
<Grid2>
  <Col>
    <Card>
      <Title tag="div">Team members</Title>
      <Text secondary>People with access to this workspace.</Text>
    </Card>
    <Row itemsStart>
      <Badge success>Do</Badge>
      <Text sm>Let a semibold title lead and keep the description quiet.</Text>
    </Row>
  </Col>
  <Col>
    <Card>
      <Title tag="div" fontNormal>Team members</Title>
      <Text fontBold>People with access to this workspace.</Text>
    </Card>
    <Row itemsStart>
      <Badge danger>Don&apos;t</Badge>
      <Text sm>Thin the title and bold the description, which turns the order around.</Text>
    </Row>
  </Col>
</Grid2>
```

## Secondary text instead of smaller text

Mark descriptions and help text with `secondary` and leave their size alone. Keep `xs` for details the reader can skip, such as a timestamp. An error or an instruction is never one of those.

```tsx preview
<Grid2>
  <Col>
    <Card>
      <Col noGap>
        <Text fontMedium>Billing email</Text>
        <Text secondary>Invoices are sent to this address.</Text>
        <Text xs secondary>Changed 2 days ago</Text>
      </Col>
    </Card>
    <Row itemsStart>
      <Badge success>Do</Badge>
      <Text sm>Keep the help text readable and shrink only the timestamp.</Text>
    </Row>
  </Col>
  <Col>
    <Card>
      <Col noGap>
        <Text fontMedium>Billing email</Text>
        <Text xs>Invoices are sent to this address.</Text>
        <Text xs>Changed 2 days ago</Text>
      </Col>
    </Card>
    <Row itemsStart>
      <Badge danger>Don&apos;t</Badge>
      <Text sm>Shrink the help text until it reads like a footnote.</Text>
    </Row>
  </Col>
</Grid2>
```

For common cases, `Text` has [roles](/docs/typography-components/text#text-roles): `lead`, `label`, `caption` and `metric`.

## One page title, then headings in order

People who use a screen reader jump between headings by level. Use one `PageTitle` per page, then `SectionTitle`, then `Title`, and skip no level.

When a heading needs a different level from the one its component gives, set it with `tag`. A card title directly under the page title can be `<Title tag="h2">`, which keeps the look of a `Title`.

```tsx preview
<Grid2>
  <Col>
    <Card>
      <Row><Badge>h1</Badge><PageTitle tag="div">Projects</PageTitle></Row>
      <Row><Badge>h2</Badge><SectionTitle tag="div">Active</SectionTitle></Row>
      <Row><Badge>h3</Badge><Title tag="div">Website redesign</Title></Row>
    </Card>
    <Row itemsStart>
      <Badge success>Do</Badge>
      <Text sm>Go down one level at a time.</Text>
    </Row>
  </Col>
  <Col>
    <Card>
      <Row><Badge>h1</Badge><PageTitle tag="div">Projects</PageTitle></Row>
      <Row><Badge>h3</Badge><Title tag="div">Active</Title></Row>
      <Row><Badge>h3</Badge><Title tag="div">Website redesign</Title></Row>
    </Card>
    <Row itemsStart>
      <Badge danger>Don&apos;t</Badge>
      <Text sm>Skip to a smaller heading because you like its size.</Text>
    </Row>
  </Col>
</Grid2>
```

## Product screens and marketing pages

On an app screen, leave the three headings at their default size. On `PageTitle` and `SectionTitle`, `lg` and `xl` are hero sizes for landing pages. On a screen people use all day, they push the controls down and compete with the content.

```tsx preview
<Grid2>
  <Col>
    <Col>
      <PageTitle tag="div">Settings</PageTitle>
      <Text secondary>Manage your profile and notifications.</Text>
      <Row><Button filled>Save changes</Button></Row>
    </Col>
    <Row itemsStart>
      <Badge success>Do</Badge>
      <Text sm>Keep the default page title on a working screen.</Text>
    </Row>
  </Col>
  <Col>
    <Col>
      <PageTitle tag="div" lg>Settings</PageTitle>
      <Text secondary>Manage your profile and notifications.</Text>
      <Row><Button filled>Save changes</Button></Row>
    </Col>
    <Row itemsStart>
      <Badge danger>Don&apos;t</Badge>
      <Text sm>Lead a settings screen with a landing page heading.</Text>
    </Row>
  </Col>
</Grid2>
```

## Panel scale inside cards, dialogs and popups

A panel has less room than a page, so its text is set smaller for you. In a `Card`, `Modal`, `Popup` or open `Accordion` item, `Text` with no size prop is 14px instead of 16px, and a `Title` keeps its size on every screen width. A `Tooltip` has its own sizes.

```tsx preview
<Grid2>
  <Col>
    <Text xs secondary>On the page</Text>
    <Title tag="div">Storage</Title>
    <Text>You have used 6 of 10GB. Old exports take up most of it.</Text>
  </Col>
  <Col>
    <Text xs secondary>In a card</Text>
    <Card>
      <Title tag="div">Storage</Title>
      <Text>You have used 6 of 10GB. Old exports take up most of it.</Text>
    </Card>
  </Col>
</Grid2>
```

Wrap the words in a panel in `Text`, so they get the right line height and take size props.

## Line length for reading text

Keep paragraphs to about 45 to 75 characters a line. On a longer line, the eye struggles to find the start of the next one.

VaneUI has no prop for a reading width, and a `Container` is much wider than a comfortable line. Set the width on the element that holds the prose. Tables, dashboards and toolbars can use the full width.

```tsx preview
<Col>
  <Text sm style={{ maxWidth: '26rem' }}>Version 2 changes the default size of every control. Check your forms and toolbars before you upgrade, and give yourself time to compare each screen side by side with the old one.</Text>
  <Row itemsStart>
    <Badge success>Do</Badge>
    <Text sm>Hold a paragraph to about 60 characters a line.</Text>
  </Row>
  <Divider />
  <Text sm>Version 2 changes the default size of every control. Check your forms and toolbars before you upgrade, and give yourself time to compare each screen side by side with the old one.</Text>
  <Row itemsStart>
    <Badge danger>Don&apos;t</Badge>
    <Text sm>Let a paragraph run the full width of a wide screen.</Text>
  </Row>
</Col>
```

For short text, `textBalance` evens out the lines of a heading, and `textPretty` keeps a single word off the last line of a paragraph.

## Numbers that line up in columns

Use `tabularNums` for figures that sit in a column or change while the reader watches. Every digit then has the same width. Set it once on a `Table`, and align amounts to the right with `textRight`.

```tsx preview
<Grid2>
  <Col>
    <Card>
      <Table tabularNums>
        <Thead><Tr><Th>Month</Th><Th textRight>Total</Th></Tr></Thead>
        <Tbody>
          <Tr><Td>April</Td><Td textRight>$11,111.00</Td></Tr>
          <Tr><Td>May</Td><Td textRight>$8,480.50</Td></Tr>
          <Tr><Td>June</Td><Td textRight>$940.00</Td></Tr>
        </Tbody>
      </Table>
    </Card>
    <Row itemsStart>
      <Badge success>Do</Badge>
      <Text sm>Line amounts up so that their size is clear at a glance.</Text>
    </Row>
  </Col>
  <Col>
    <Card>
      <Table>
        <Thead><Tr><Th>Month</Th><Th>Total</Th></Tr></Thead>
        <Tbody>
          <Tr><Td>April</Td><Td>$11,111.00</Td></Tr>
          <Tr><Td>May</Td><Td>$8,480.50</Td></Tr>
          <Tr><Td>June</Td><Td>$940.00</Td></Tr>
        </Tbody>
      </Table>
    </Card>
    <Row itemsStart>
      <Badge danger>Don&apos;t</Badge>
      <Text sm>Start every amount at the left, which makes them hard to compare.</Text>
    </Row>
  </Col>
</Grid2>
```

## Typography tokens and code

The [typography section of Design Tokens](/docs/foundations/design-tokens#typography) lists the fonts, sizes and weights and shows how to change them. To change defaults or single components, see [CSS variables](/docs/customization/css-variables) and [theme defaults](/docs/customization/theme-defaults).
