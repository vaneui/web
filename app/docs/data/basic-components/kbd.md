---
componentKey: kbd
importPath: 'import { Kbd } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/kbd/Kbd.tsx
since: 0.9.0
---

Kbd shows a key the reader presses, on its own or as part of a shortcut. It renders the native `<kbd>` element, with a font slightly smaller than Code at the same size. It is a flat gray key with no border.

## Basic usage

Display keyboard keys with the `Kbd` component. Kbd defaults to a flat gray key with medium-weight text in the UI font (`fontSans`, `fontMedium`), no border (`noBorder`), and `md` size. `border` adds an edge and `fontMono` the monospace font. At `md` the text is 6/7 of the surrounding size: in 14px UI text it is about an 18px key with 12px text.

```tsx demo
<Row flexWrap>
  <Kbd>Ctrl</Kbd>
  <Kbd>Shift</Kbd>
  <Kbd>Enter</Kbd>
  <Kbd>Esc</Kbd>
  <Kbd>Tab</Kbd>
</Row>
```

## When Kbd fits and when Code does

Use Kbd for each key the reader presses, in an instruction ("Press Esc to close") or in a list of shortcuts. Choose another component when:

- The reader types the text as a whole, such as a command or a value: use [Code](/docs/basic-components/code).
- The text names a control on the screen, such as a button or a menu item: write its label as plain text, because a Kbd tells the reader to press a key.

## Sizes

Kbd elements in different sizes: `xs`, `sm`, `md` (default), `lg`, `xl`.

```tsx demo
<Row flexWrap itemsEnd>
  <Col itemsCenter>
    <Kbd xs>Ctrl</Kbd>
    <Text sm secondary>xs</Text>
  </Col>
  <Col itemsCenter>
    <Kbd sm>Ctrl</Kbd>
    <Text sm secondary>sm</Text>
  </Col>
  <Col itemsCenter>
    <Kbd>Ctrl</Kbd>
    <Text sm secondary>md</Text>
  </Col>
  <Col itemsCenter>
    <Kbd lg>Ctrl</Kbd>
    <Text sm secondary>lg</Text>
  </Col>
  <Col itemsCenter>
    <Kbd xl>Ctrl</Kbd>
    <Text sm secondary>xl</Text>
  </Col>
</Row>
```

## Appearances

Different color appearances for keyboard keys.

```tsx demo
<Row flexWrap>
  <Kbd primary>Ctrl</Kbd>
  <Kbd accent>Alt</Kbd>
  <Kbd secondary>Tab</Kbd>
  <Kbd tertiary>Esc</Kbd>
  <Kbd success>Enter</Kbd>
  <Kbd danger>Del</Kbd>
  <Kbd warning>Fn</Kbd>
  <Kbd info>F5</Kbd>
</Row>
```

## Variants

Kbd is `outline` by default, a flat gray key. `filled` paints a solid block.

```tsx demo
<Row flexWrap>
  <Kbd>outline, the default</Kbd>
  <Kbd filled>filled</Kbd>
  <Kbd ghost>ghost</Kbd>
</Row>
```

## Shapes

```tsx demo
<Row flexWrap>
  <Kbd>squircle, the default</Kbd>
  <Kbd rounded>rounded</Kbd>
  <Kbd sharp>sharp</Kbd>
  <Kbd pill>pill</Kbd>
</Row>
```

## Key combinations

Combine multiple `Kbd` elements to show keyboard shortcuts.

```tsx demo
<Col>
  <Text><Kbd>Ctrl</Kbd> + <Kbd>C</Kbd> to copy</Text>
  <Text><Kbd>Ctrl</Kbd> + <Kbd>V</Kbd> to paste</Text>
  <Text><Kbd>Ctrl</Kbd> + <Kbd>Shift</Kbd> + <Kbd>P</Kbd> for the command palette</Text>
  <Text><Kbd>Alt</Kbd> + <Kbd>Tab</Kbd> to switch windows</Text>
</Col>
```

## In text context

Kbd elements blend naturally within text content.

```tsx demo
<Col>
  <Text>Press <Kbd>Ctrl</Kbd> + <Kbd>S</Kbd> to save your work.</Text>
  <Text>Use <Kbd sm>Esc</Kbd> to close the dialog.</Text>
  <Text>Hit <Kbd info>F5</Kbd> to refresh the page.</Text>
</Col>
```

## In heading context

Kbd uses an em-based geometry pipeline: its font-size, padding, and border-radius all scale proportionally to the surrounding text. The same `<Kbd>` keeps its look at body, subheading, section heading, and page title sizes.

```tsx demo
<Col>
  <Text>Press <Kbd>Ctrl</Kbd> + <Kbd>S</Kbd> to save.</Text>
  <Title>Subheading: hit <Kbd>Esc</Kbd> to close.</Title>
  <SectionTitle>Section: use <Kbd>Tab</Kbd> to focus</SectionTitle>
  <PageTitle><Kbd>Cmd</Kbd> + <Kbd>K</Kbd></PageTitle>
</Col>
```

## Shortcut table

Display a set of keyboard shortcuts in a structured layout.

```tsx demo
<Col>
  <Row justifyBetween><Text>Undo</Text><Text><Kbd>Ctrl</Kbd> + <Kbd>Z</Kbd></Text></Row>
  <Row justifyBetween><Text>Redo</Text><Text><Kbd>Ctrl</Kbd> + <Kbd>Shift</Kbd> + <Kbd>Z</Kbd></Text></Row>
  <Row justifyBetween><Text>Find</Text><Text><Kbd>Ctrl</Kbd> + <Kbd>F</Kbd></Text></Row>
  <Row justifyBetween><Text>Save</Text><Text><Kbd>Ctrl</Kbd> + <Kbd>S</Kbd></Text></Row>
  <Row justifyBetween><Text>Select all</Text><Text><Kbd>Ctrl</Kbd> + <Kbd>A</Kbd></Text></Row>
</Col>
```

## Kbd do and don't

**Do:** use one Kbd per key, joined by " + " in the text: `<Kbd>Ctrl</Kbd> + <Kbd>K</Kbd>`.

**Don't:** put a whole shortcut in one Kbd, such as `<Kbd>Ctrl + Shift + P</Kbd>`. Kbd keeps its text on one line, so a long shortcut cannot wrap on a narrow screen, and the keys no longer read as separate keys.

**Do:** name the keys as they are printed, for the reader's system: "Ctrl" and "Alt" on Windows and Linux, "Cmd" and "Option" on macOS.

**Don't:** show symbols alone, such as ⌘, ⌥ and ⇧. Readers who do not use a Mac may not know them, and a screen reader may read a symbol by its character name or skip it.

**Do:** offer a shortcut as a second way to run an action that also has a visible control.

**Don't:** make the shortcut the only way. People on a phone, on a screen reader or new to the product may never find it.

## Kbd keyboard and screen reader support

Kbd renders the native `<kbd>` element. It takes no focus, handles no keys and has no role of its own, so it needs nothing from the keyboard. A screen reader reads the key name as text in the sentence, usually without saying it is a key, so write the sentence around it to read well aloud: "Press Ctrl + K to search".

What you add belongs on the control the shortcut runs, not on the Kbd:

- `aria-keyshortcuts` on that control (`aria-keyshortcuts="Control+K"`), so assistive technology can tell the user about the shortcut.
- A way to turn off or change a shortcut that is a single letter, number or symbol key with no modifier, or to limit it to when its control has focus. WCAG 2.1.4 requires one of the three, so that speech input does not set it off by accident.

The checklist for every component is on the [Accessibility](/docs/foundations/accessibility) page.

## Frequently asked questions

### Should a whole shortcut go in one Kbd?

No. Use one Kbd for each key and join them with " + " in the text. Kbd keeps its text on one line, so a long shortcut inside a single element cannot wrap on a narrow screen. Separate elements also show the reader how many keys to press.

### Which key names should a cross-platform app show?

Show the names printed on the reader's own keyboard: "Cmd" and "Option" on macOS, "Ctrl" and "Alt" on Windows and Linux. When the platform is unknown, as on a static page, write both. Prefer words to symbols, since some readers do not know the Mac symbols.

### Does adding a Kbd register the keyboard shortcut?

No. Kbd only displays a key: it handles no events and takes no focus. Add the key handler to your application, set `aria-keyshortcuts` on the control the shortcut runs, and keep a visible control for the same action, so people without a hardware keyboard can still use it.
