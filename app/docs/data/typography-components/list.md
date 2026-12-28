---
componentKey: list
importPath: 'import { List } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/typography/list/List.tsx
since: 0.9.0
---

Use List for sibling items that read as one group, such as a feature list, the steps in a procedure or a checklist. Rows that compare several values belong in a [Table](/docs/layout-components/table), and a dropdown of actions in a [Menu](/docs/overlay-components/menu), whose items get `role="menuitem"` and arrow-key navigation.

## Basic usage

List renders an unordered list with bullet points by default. Each entry is a `ListItem`, which renders an `<li>` and carries the core typography props (appearance, size, weight, alignment) minus the margin, letter-spacing, and cursor props that `Text` has. Always render `ListItem` inside a `List`, which supplies the marker style and size.

```tsx demo
<List>
  <ListItem>First item in the list</ListItem>
  <ListItem>Second item in the list</ListItem>
  <ListItem>Third item in the list</ListItem>
</List>
```

## List, Table, Menu or Chip: choosing the right one

A List groups items of the same kind that the reader takes in one after another: features, steps, requirements. Screen readers announce it as a list with its number of items, so the reader knows how long it is before starting. It is the wrong choice for:

- Rows that compare values across columns, such as plans or invoices: a [Table](/docs/layout-components/table), whose cells a screen reader reads with their column header.
- Actions in a dropdown: a [Menu](/docs/overlay-components/menu), which moves focus with the arrow keys.
- Short tags or filters that sit side by side: [Chip](/docs/basic-components/chip) or [Badge](/docs/basic-components/badge) in a Row.

## Sizes

Lists come in different sizes: `xs`, `sm`, `md` (default), `lg`, `xl`. Font size, line height, padding, and the gap between items all scale together via the CSS-variable pipeline. `ListItem` has no size default of its own. It inherits from the parent `List`, so `<List xl>` propagates to every item without repeating the prop.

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

Lists use `inheritAppearance` appearance by default: they inherit color from their parent and stay `transparent` with no background of their own. Use explicit appearances like `primary`, `success`, `danger` to override the text color. Because a List has no background of its own, place it inside a filled container like `Card` when you want a surface behind it.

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

List is `outline` and transparent by default, so an appearance colors the text and the list paints nothing behind it. By default a `filled` list paints no surface either: it has the color an `outline` one has, which is the appearance's text color on the page and the fill's text color on a fill. With `transparent={false}`, a `filled` list paints its appearance's fill behind the whole list and keeps the fill's text color, and an outline list paints its tint and keeps its own colors, also on a fill. For a surface behind the whole list, put it in a filled `Card`. From `@vaneui/ui` 1.14.0, inside any filled component (a filled Card, Section, Alert, Row, Col or any other) a transparent outline list takes the fill's text color, so it reads there with no extra prop.

```tsx demo
<Col>
  <List info>
    <ListItem>outline info, on the page surface</ListItem>
  </List>
  <Card danger filled>
    <List>
      <ListItem>a filled Card gives the list its surface</ListItem>
    </List>
  </Card>
  <List danger filled transparent={false}>
    <ListItem>filled danger, with the surface switched on</ListItem>
  </List>
  <Card info filled>
    <List info filled>
      <ListItem>filled info, on a matching filled Card</ListItem>
    </List>
  </Card>
</Col>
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

Use `listOutside` (the default) to hang markers outside the content box so multi-line items align under the first character. Use `listInside` to place markers inline with text, which is more compact, but wrapped lines flow under the marker.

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

Nested unordered lists automatically progress `listDisc` → `listCircle` → `listSquare`. Nested ordered lists progress `listDecimal` → `listLowerAlpha` → `listLowerRoman`. Override a specific nested list by forcing the marker with an important utility like `list-[square]!`. The parent's descendant selector outranks a plain child utility on specificity, so the trailing `!` is what makes the override win.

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
        <List listDecimal>
          <ListItem>Level 1: lowerAlpha</ListItem>
          <ListItem>
            Parent
            <List listDecimal>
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

Lists apply a size-driven `gap` by default: a sibling margin between items that scales with the list's size prop. Use `noGap` to remove it entirely for a compact layout (useful for checklists or dense content).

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

Pass an `icon` node to a `ListItem` to replace the native marker on that item only. The icon wrapper is sized to match the text font size (1em) and scales with the list size, so checkmarks, arrows, or any custom SVG align cleanly with the text. The icon sits in the marker gutter, so icon items and plain items share one text column. The wrapper has `aria-hidden="true"`, so screen readers skip the icon: put any meaning it carries in the item's text.

```tsx demo
<List>
  <ListItem icon={<span aria-hidden="true">✓</span>}>Ship the feature</ListItem>
  <ListItem icon={<span aria-hidden="true">✓</span>}>Write the tests</ListItem>
  <ListItem icon={<span aria-hidden="true">→</span>}>Update the docs</ListItem>
  <ListItem>Plain item keeps the native marker</ListItem>
</List>
```

## Overriding size and color per item

`ListItem` has no size or appearance default of its own, so both cascade from the parent `List`: `<List xl success>` propagates to every item. Set an explicit size or appearance on one item to opt out of just that row while its siblings keep the inherited values.

```tsx demo
<List xl success>
  <ListItem>Inherits xl size and success color</ListItem>
  <ListItem sm>Opts out of size: small, still inherits color</ListItem>
  <ListItem primary>Opts out of color: primary</ListItem>
</List>
```

## Styling

Combine font properties like `fontBold`, `italic`, `fontMono` with lists.

```tsx demo
<Col>
  <List fontSemibold>
    <ListItem>Bold list items</ListItem>
    <ListItem>Another bold item</ListItem>
  </List>
  <List fontMono>
    <ListItem>code --install extension</ListItem>
    <ListItem>npm run build</ListItem>
  </List>
</Col>
```

The same toggles apply per item, so one entry can stand out without affecting the rest of the list.

```tsx demo
<List>
  <ListItem fontBold>Bold item</ListItem>
  <ListItem italic>Italic item</ListItem>
  <ListItem fontMono>monospace-item</ListItem>
  <ListItem>Default item</ListItem>
</List>
```

## Truncating long items

Use `truncate` for a single clipped line, or `lineClamp2` through `lineClamp5` to cap an item at a fixed number of lines. The item keeps its bullet or number (and its `icon`): the text is cut in an inner `span.vane-list-item-text`. Before `@vaneui/ui` 1.13.0 `truncate` clipped the marker and `lineClamp2` to `lineClamp5` removed it.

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

VaneUI hides the `icon` of a ListItem from screen readers (its wrapper has `aria-hidden="true"`), and a `truncate` or `lineClamp2` item keeps its marker and its whole text for screen readers while it cuts the text on screen.

What you add:

- ListItems as the direct children of a List. Put a Link or a Button inside a ListItem rather than in place of it.
- The full text of a truncated item somewhere a sighted reader can reach it, such as the page it links to.

The [Accessibility](/docs/foundations/accessibility) page lists the checks for every screen.

## Frequently asked questions

### Should steps use a numbered or a bulleted list?

Use `listDecimal` when the reader follows the items in order, such as installation steps, or when the text refers to them by number. It renders an `<ol>`, so screen readers get the order too. Keep the default bullets for items with no sequence, such as a list of features.

### How do I replace the bullet with a checkmark?

Pass an `icon` node to each ListItem that needs one. The icon takes the place of the native marker on that item only and scales with the list size. It is hidden from screen readers, so when a checkmark means "done", write that word in the item as well.

### Can one item use a different size or color from the list?

Yes. ListItem has no size or appearance default, so both come from the parent List. Set the prop on a single item to override it for that row only. Use this sparingly: a row in another color reads as a status, so give it words that say what the status is.
