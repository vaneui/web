---
componentKey: list
importPath: 'import { List, ListItem } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/typography/list/List.tsx
since: 1.0.0
---

Use List for sibling items that read as one group, such as a feature list, the steps in a procedure or a checklist. Rows that compare several values belong in a [Table](/docs/layout-components/table), and a dropdown of actions in a [Menu](/docs/overlay-components/menu), whose items get `role="menuitem"` and arrow-key navigation.

## Basic usage

A List has bullets by default. Each entry is a `ListItem`, which renders an `<li>` and takes color, size, weight and alignment props. Always put a ListItem inside a List, which gives it its bullet or number and its size.

```tsx demo
<List>
  <ListItem>Passport or ID card</ListItem>
  <ListItem>Proof of address</ListItem>
  <ListItem>Two recent photos</ListItem>
</List>
```

## List, Table, Menu or Chip: choosing the right one

A List groups items of the same kind that the reader takes in one after another: features, steps, requirements. Screen readers announce it as a list with its number of items, so the reader knows how long it is before starting. It is the wrong choice for:

- Rows that compare values across columns, such as plans or invoices: a [Table](/docs/layout-components/table), whose cells a screen reader reads with their column header.
- Actions in a dropdown: a [Menu](/docs/overlay-components/menu), which moves focus with the arrow keys.
- Short tags or filters that sit side by side: [Chip](/docs/basic-components/chip) or [Badge](/docs/basic-components/badge) in a Row.

## Sizes

Lists come in five sizes: `xs`, `sm`, `md` (default), `lg`, `xl`. A size on the List sets the text and the space between items for all of them.

```tsx demo
<Col>
  <List xs>
    <ListItem>Extra small item</ListItem>
    <ListItem>Extra small item two</ListItem>
  </List>
  <List sm>
    <ListItem>Small list item</ListItem>
    <ListItem>Another small item</ListItem>
  </List>
  <List lg>
    <ListItem>Large list item</ListItem>
    <ListItem>Another large item</ListItem>
  </List>
  <List xl>
    <ListItem>Extra large item</ListItem>
    <ListItem>Another extra large item</ListItem>
  </List>
</Col>
```

## Appearances

A List takes the color of the text around it. Add a color prop such as `<List success>` to change it.

```tsx demo
<Col>
  <List primary>
    <ListItem>Primary colored item</ListItem>
    <ListItem>Another primary item</ListItem>
  </List>
  <List success>
    <ListItem>Success colored item</ListItem>
    <ListItem>Another success item</ListItem>
  </List>
  <List danger>
    <ListItem>Danger colored item</ListItem>
    <ListItem>Another danger item</ListItem>
  </List>
  <Card secondary filled>
    <List>
      <ListItem>List on a filled Card surface</ListItem>
      <ListItem>The Card provides the background</ListItem>
    </List>
  </Card>
</Col>
```

## Variants

A List has no background. For a colored block, put it in a filled Card: the text takes the right color by itself. To paint the List itself, pass `transparent={false}`: it gets a light tint of its color, or the full color with `filled`.

```tsx demo
<Card danger filled>
  <List>
    <ListItem>A filled Card gives the list its background</ListItem>
    <ListItem>The text needs no color prop</ListItem>
  </List>
</Card>
```

## List style types

List supports six marker types: `listDisc` (default for unordered), `listDecimal` (default for ordered), `listCircle`, `listSquare`, `listLowerAlpha`, and `listLowerRoman`. Setting `listDecimal`, `listLowerAlpha`, or `listLowerRoman` switches the element from `<ul>` to `<ol>`.

```tsx demo
<Col>
  <div>
    <Text fontSemibold>Unordered (disc)</Text>
    <List listDisc>
      <ListItem>Bullet point one</ListItem>
      <ListItem>Bullet point two</ListItem>
    </List>
  </div>
  <div>
    <Text fontSemibold>circle</Text>
    <List listCircle>
      <ListItem>Hollow circle marker</ListItem>
      <ListItem>Second item</ListItem>
    </List>
  </div>
  <div>
    <Text fontSemibold>square</Text>
    <List listSquare>
      <ListItem>Filled square marker</ListItem>
      <ListItem>Second item</ListItem>
    </List>
  </div>
  <div>
    <Text fontSemibold>Ordered (decimal)</Text>
    <List listDecimal>
      <ListItem>Step one</ListItem>
      <ListItem>Step two</ListItem>
    </List>
  </div>
  <div>
    <Text fontSemibold>lowerAlpha</Text>
    <List listLowerAlpha>
      <ListItem>Lowercase letters</ListItem>
      <ListItem>Second item</ListItem>
    </List>
  </div>
  <div>
    <Text fontSemibold>lowerRoman</Text>
    <List listLowerRoman>
      <ListItem>Lowercase roman</ListItem>
      <ListItem>Second item</ListItem>
    </List>
  </div>
</Col>
```

## Marker position (inside vs outside)

With `listOutside` (the default), the marker hangs beside the text, and wrapped lines line up under the first word. Use `listInside` to put the marker in the line of text. Wrapped lines then start under the marker. Classes such as `w-64` on this page need your own Tailwind build (see [Installation](/docs/getting-started/installation)).

```tsx demo
<Col>
  <div>
    <Text fontSemibold>outside (default)</Text>
    <List listOutside className="w-64 max-w-full">
      <ListItem>A short item.</ListItem>
      <ListItem>A much longer item that wraps onto a second line so you can see the hanging marker behavior.</ListItem>
    </List>
  </div>
  <div>
    <Text fontSemibold>inside</Text>
    <List listInside className="w-64 max-w-full">
      <ListItem>A short item.</ListItem>
      <ListItem>A much longer item that wraps onto a second line, markers flow inline with the text.</ListItem>
    </List>
  </div>
</Col>
```

## Nested lists: automatic marker progression

A nested List picks its marker from its depth. Bullets go `listDisc`, `listCircle`, `listSquare`. Numbers go `listDecimal`, `listLowerAlpha`, `listLowerRoman`. Nest a numbered list as `<List as="ol">` to keep this order. A marker prop on the nested List, such as `listSquare`, wins over the depth.

```tsx demo
<Col>
  <div>
    <Text fontSemibold>Unordered (ul)</Text>
    <List>
      <ListItem>Level 0: disc</ListItem>
      <ListItem>
        Parent
        <List>
          <ListItem>Level 1: circle</ListItem>
          <ListItem>
            Parent
            <List>
              <ListItem>Level 2: square</ListItem>
            </List>
          </ListItem>
        </List>
      </ListItem>
    </List>
  </div>
  <div>
    <Text fontSemibold>Ordered (ol)</Text>
    <List listDecimal>
      <ListItem>Level 0: decimal</ListItem>
      <ListItem>
        Parent
        <List as="ol">
          <ListItem>Level 1: lowerAlpha</ListItem>
          <ListItem>
            Parent
            <List as="ol">
              <ListItem>Level 2: lowerRoman</ListItem>
            </List>
          </ListItem>
        </List>
      </ListItem>
    </List>
  </div>
</Col>
```

## Item spacing (gap vs noGap)

A List leaves a little space between items, more at larger sizes. `noGap` removes it, for a checklist or dense content.

```tsx demo
<Col>
  <div>
    <Text fontSemibold>Default gap</Text>
    <List>
      <ListItem>Item one</ListItem>
      <ListItem>Item two</ListItem>
      <ListItem>Item three</ListItem>
    </List>
  </div>
  <div>
    <Text fontSemibold>noGap</Text>
    <List noGap>
      <ListItem>Item one</ListItem>
      <ListItem>Item two</ListItem>
      <ListItem>Item three</ListItem>
    </List>
  </div>
</Col>
```

## Custom item icons

Pass an `icon` to a `ListItem` to replace the bullet on that item only, with a checkmark, an arrow or your own SVG. The icon is as large as the text, and icon items line up with plain ones. Screen readers skip the icon, so put its meaning in the item's text.

```tsx demo
<List>
  <ListItem icon={<span aria-hidden="true">✓</span>}>Ship the feature</ListItem>
  <ListItem icon={<span aria-hidden="true">✓</span>}>Write the tests</ListItem>
  <ListItem icon={<span aria-hidden="true">→</span>}>Update the docs</ListItem>
  <ListItem>Plain item keeps the native marker</ListItem>
</List>
```

## Overriding size and color per item

Items take their size and color from the List. Set a size or color prop on one item to change only that row.

```tsx demo
<List xl success>
  <ListItem>Inherits xl size and success color</ListItem>
  <ListItem sm>Opts out of size: small, still inherits color</ListItem>
  <ListItem primary>Opts out of color: primary</ListItem>
</List>
```

## Weight and italic on list items

`fontBold`, `fontSemibold` and `italic` on a List reach every item.

```tsx demo
<Col>
  <List fontSemibold>
    <ListItem>Bold list items</ListItem>
    <ListItem>Another bold item</ListItem>
  </List>
</Col>
```

The same props work on one item, so it can stand out. To use another font, such as `fontMono`, set it on each ListItem.

```tsx demo
<List>
  <ListItem fontBold>Bold item</ListItem>
  <ListItem italic>Italic item</ListItem>
  <ListItem fontMono>monospace-item</ListItem>
  <ListItem>Default item</ListItem>
</List>
```

## Truncating long items

`truncate` cuts an item to one line with an ellipsis, and `lineClamp2` to `lineClamp5` cut it to that many lines. The item keeps its bullet, number or icon.

```tsx demo
<List className="w-72 max-w-full">
  <ListItem truncate>This item is clipped to one line with an ellipsis when it runs past the width.</ListItem>
  <ListItem lineClamp2>This item is clamped to two lines, so longer content wraps once and then cuts off with an ellipsis at the end of the second line.</ListItem>
  <ListItem>A short item.</ListItem>
</List>
```

## List do and don't

**Do:** put a group of items in a List, so a screen reader announces the list and how many items it holds.

```tsx demo
<List>
  <ListItem>Unlimited projects</ListItem>
  <ListItem>Priority support</ListItem>
  <ListItem>Single sign-on</ListItem>
</List>
```

**Don't:** type bullets or numbers into lines of Text, because a screen reader then reads separate paragraphs, with no list and no item count.

```tsx
<Col noGap>
  <Text>• Unlimited projects</Text>
  <Text>• Priority support</Text>
  <Text>• Single sign-on</Text>
</Col>
```

**Do:** use `listDecimal` for steps the reader follows in order, which renders an `<ol>`.

**Don't:** number items that have no order, such as a list of features, because numbers tell the reader to follow a sequence.

**Do:** write the items in the same form, in sentence case, and end them with a period only when each one is a full sentence.

**Don't:** mix fragments and sentences, or start some items with a verb and others with a noun, because the reader has to re-read to compare them.

**Do:** say a state in words, such as "Done" or "To do", when the items have one.

**Don't:** let an `icon` alone tell done items from open ones, because the icon is hidden from screen readers.

## List keyboard and screen reader support

List renders a `<ul>`, or an `<ol>` with `listDecimal`, `listLowerAlpha` or `listLowerRoman`, and each ListItem renders an `<li>`. Lists are not focusable and handle no keys. Screen readers announce the list and its number of items, and let the reader skip past it; a nested List is announced as a list of its own inside the item.

VaneUI hides the `icon` of a ListItem from screen readers. A cut item keeps its whole text for screen readers.

What you add:

- ListItems as the direct children of a List. Put a Link or a Button inside a ListItem rather than in place of it.
- The full text of a truncated item somewhere a sighted reader can reach it, such as the page it links to.

The [Accessibility](/docs/foundations/accessibility) page has the checklist for a whole screen.

## Frequently asked questions

### Should steps use a numbered or a bulleted list?

Use `listDecimal` when the reader follows the items in order, such as installation steps, or when the text refers to them by number. It renders an `<ol>`, so screen readers get the order too. Keep the default bullets for items with no sequence, such as a list of features.

### How do I replace the bullet with a checkmark?

Pass an `icon` node to each ListItem that needs one. The icon takes the place of the native marker on that item only and scales with the list size. It is hidden from screen readers, so when a checkmark means "done", write that word in the item as well.

### Can one item use a different size or color from the list?

Yes. Set the size or color prop on that ListItem, and the other rows keep the List's. Use this sparingly: a row in another color reads as a status, so give it words that say what the status is.
