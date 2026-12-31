---
componentKey: blockquote
importPath: 'import { Blockquote } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/typography/blockquote/Blockquote.tsx
since: 1.0.0
---

Blockquote is for pull quotes, testimonials and excerpts from another source. A status message that follows a user action, such as an error or a saved confirmation, belongs in an [Alert](/docs/basic-components/alert) instead, and a highlighted phrase inside a sentence in a [Mark](/docs/basic-components/mark).

## Basic usage

Put the quoted words in a Blockquote, and pass `cite` to show who said them. It renders a `<blockquote>` with a line at its start.

```tsx demo
<Blockquote cite="Steve Jobs">The only way to do great work is to love what you do.</Blockquote>
```

## Blockquote, Alert or a Card: choosing the right one

A Blockquote holds words that come from someone else: a customer, an author, a source document. Screen readers can announce it as a quotation, so it is the wrong element for words that are your own:

- A status message after an action, such as an error or a saved confirmation, goes in an [Alert](/docs/basic-components/alert).
- A tip or a note of your own beside the text goes in a [Card](/docs/layout-components/card) or a `secondary` [Text](/docs/typography-components/text).
- A highlighted phrase inside a sentence is a [Mark](/docs/basic-components/mark).

## Sizes

Blockquote supports five sizes: `xs`, `sm`, `md` (default), `lg`, `xl`.

```tsx demo
<Col>
  <Blockquote xs primary>Size xs: The best way to predict the future is to create it.</Blockquote>
  <Blockquote sm primary>Size sm: The best way to predict the future is to create it.</Blockquote>
  <Blockquote primary>Size md: The best way to predict the future is to create it.</Blockquote>
  <Blockquote lg primary>Size lg: The best way to predict the future is to create it.</Blockquote>
  <Blockquote xl primary>Size xl: The best way to predict the future is to create it.</Blockquote>
</Col>
```

## Appearances

A Blockquote takes the color of the text around it. A color prop such as `<Blockquote info>` colors the line and the text.

```tsx demo
<Col>
  <Blockquote primary>Primary appearance blockquote.</Blockquote>
  <Blockquote accent>Accent appearance blockquote.</Blockquote>
  <Blockquote secondary>Secondary appearance blockquote.</Blockquote>
  <Blockquote success>Success appearance blockquote.</Blockquote>
  <Blockquote danger>Danger appearance blockquote.</Blockquote>
  <Blockquote warning>Warning appearance blockquote.</Blockquote>
  <Blockquote info>Info appearance blockquote.</Blockquote>
</Col>
```

## Variants

`filled` paints a block of color behind the quote, in place of the line. On a filled Card, leave it off: the text takes the right color by itself.

```tsx demo
<Col>
  <Blockquote info filled>filled info, on the page</Blockquote>
  <Card info filled>
    <Blockquote>no prop, in a filled info Card</Blockquote>
  </Card>
</Col>
```

## Italic

Italic is not a default. Opt in with the `italic` prop for traditional quotation styling.

```tsx demo
<Col>
  <Blockquote primary>Upright (default), no italic styling.</Blockquote>
  <Blockquote primary italic>Italic, traditional quotation styling.</Blockquote>
</Col>
```

## Source attribution

Pass `cite` to show who said it, in a line below the quote. To put the quote on a colored background, wrap it in a `Card` or `Section`.

```tsx demo
<Col>
  <Blockquote primary cite="Ada Lovelace">
    That brain of mine is something more than merely mortal, as time will show.
  </Blockquote>
  <Blockquote info cite="Alan Turing">
    We can only see a short distance ahead, but we can see plenty there that needs to be done.
  </Blockquote>
</Col>
```

## Inside a Card

Without a color prop, a Blockquote takes its color from the Card around it.

```tsx demo
<Row flexWrap>
  <Card>
    <Blockquote>Inherits primary from the card.</Blockquote>
  </Card>
  <Card success>
    <Blockquote>Inherits success from the card.</Blockquote>
  </Card>
  <Card danger>
    <Blockquote>Inherits danger from the card.</Blockquote>
  </Card>
</Row>
```

## Paragraphs inside a Blockquote

A Blockquote can hold several paragraphs and other components.

```tsx demo
<Blockquote primary cite="Maya Okafor, finance lead at Halcyon Labs">
  <Text>Closing the month used to take us a week of copying numbers between sheets.</Text>
  <Text>Now the totals are there when we open the page.</Text>
</Blockquote>
```

## Testimonial pattern

For a customer quote, name the person and their company in `cite`, and put the quote in a Card.

```tsx demo
<Col>
  <Card info>
    <Blockquote cite="Jonas Weber, operations lead at Fernpost">
      New staff can send their first invoice on day one.
    </Blockquote>
  </Card>
  <Card success>
    <Blockquote cite="Ana Diaz, founder of Brightdesk">
      We stopped chasing late payments by hand.
    </Blockquote>
  </Card>
</Col>
```

## Blockquote do and don't

**Do:** name who said it, with `cite` or a line after the quote, so the reader can judge the source.

```tsx demo
<Blockquote cite="Priya Raman, design lead at Halcyon Labs">
  We moved our settings screens over in a week, and the forms finally match the rest of the product.
</Blockquote>
```

**Don't:** show a testimonial with no name, or with "A happy customer", because an unnamed quote reads as invented.

```tsx
<Blockquote>
  We moved our settings screens over in a week.
</Blockquote>
```

**Do:** quote one to three sentences that make one point, in the words that were said, and cut with an ellipsis rather than rewriting them.

**Don't:** quote a long passage, because the reader loses track of where the quote ends and the page goes on, and some screen readers do not say.

## Blockquote keyboard and screen reader support

Blockquote renders a `<blockquote>`. It is not focusable and handles no keys. Some screen readers announce where the quotation starts and ends; others read it as plain text, so the words and the source line carry the meaning on their own.

The line sits at the start of the quote, so it moves to the right in right-to-left text. `cite` adds a `<cite>` line inside the quote, read after the quoted words.

What you add:

- Quotation marks, if the design wants them: Blockquote adds none (see the [FAQ](#does-blockquote-add-quotation-marks)).
- The source, through `cite` or a line of Text, as above.

The [Accessibility](/docs/foundations/accessibility) page has the checklist for a whole screen.

## Frequently asked questions

### Does Blockquote add quotation marks?

No. Blockquote shows the text as you pass it. When the design calls for marks, type them into the quoted text. Some screen readers announce the quote, so the marks are mostly visual.

### How do I remove the line beside a quote?

Pass `noBorder`. Without the line, nothing sets the quote apart from the text around it. Give it another cue, such as `italic`, a larger size or a filled `Card` around it.

### How do I link a quote to its source?

`cite` renders plain text, not a link, and also sets the native `cite` attribute to that same text. For a source the reader can open, leave out `cite` and add your own line at the end of the quote, for example a `<Text sm secondary>` that holds a [Link](/docs/typography-components/link) to the article or talk.
