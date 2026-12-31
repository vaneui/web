---
componentKey: img
importPath: 'import { Img } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/img/Img.tsx
since: 1.0.0
---

Img shows a photo, a screenshot or another picture that is part of the content. For a person's picture, use [Avatar](/docs/basic-components/avatar). Img renders a native `<img>` element and takes no children, so an image that needs a title or caption next to it goes in a [Card](/docs/layout-components/card) or a [Col](/docs/layout-components/col) together with its text. For an icon, use [Icon](/docs/basic-components/icon), which wraps an inline SVG in a `<span>` rather than loading an image file.

```tsx setup
const mugSrc = "/images/blocks/store/mug-moss.jpg";
const vaseSrc = "/images/blocks/store/vase-moss.jpg";
const jugSrc = "/images/blocks/store/jug-blush.jpg";
```

## Basic usage

Pass the file in `src` and a description of it in `alt`. `wFull` makes the image as wide as the space around it, here one column of a Grid.

```tsx demo
<Grid3>
  <Img wFull src={mugSrc} alt="Dark glazed mug with a curved handle" />
</Grid3>
```

## Img, Avatar or Icon: choosing an image component

An Img shows one file, in the shape its props give it. Use another component when the job is different:

- A person or a team: [Avatar](/docs/basic-components/avatar), which crops to a circle and falls back to initials when the file fails.
- A symbol in the interface, such as a search or a close mark: [Icon](/docs/basic-components/icon).
- The room an image will fill while it loads: [Skeleton](/docs/basic-components/skeleton) with an aspect prop.
- Words: render them as [Text](/docs/typography-components/text), never as a picture of text, which does not scale, wrap or translate.

## Alt text

Always pass a descriptive `alt` attribute. Use an empty `alt=""` for decorative images so assistive technology can skip them.

```tsx demo
<Grid3>
  <Img wFull src={jugSrc} alt="Pale pink pitcher with a folded rim" />
  <Img wFull src={jugSrc} alt="" />
</Grid3>
```

## Sizes

The size prop (`xs` to `xl`, `md` by default) changes only how round the corners are. To set how big an image is, put it in a `Col`, `Card` or Grid cell with `wFull`. Choose its shape with `aspectVideo` or `aspectSquare`.

```tsx demo
<Grid5>
  <Col itemsCenter>
    <Img xs wFull src={mugSrc} alt="Mug, size xs" />
    <Text sm secondary>xs</Text>
  </Col>
  <Col itemsCenter>
    <Img sm wFull src={mugSrc} alt="Mug, size sm" />
    <Text sm secondary>sm</Text>
  </Col>
  <Col itemsCenter>
    <Img wFull src={mugSrc} alt="Mug, size md" />
    <Text sm secondary>md (default)</Text>
  </Col>
  <Col itemsCenter>
    <Img lg wFull src={mugSrc} alt="Mug, size lg" />
    <Text sm secondary>lg</Text>
  </Col>
  <Col itemsCenter>
    <Img xl wFull src={mugSrc} alt="Mug, size xl" />
    <Text sm secondary>xl</Text>
  </Col>
</Grid5>
```

## Appearances and variants

An appearance alone does not change an Img. With `border`, the border takes the appearance color. `filled` adds a background, which shows behind a transparent PNG or while the image loads.

```tsx demo
<Grid3>
  <Img border success wFull src={mugSrc} alt="Mug with a success border" />
  <Img border danger wFull src={mugSrc} alt="Mug with a danger border" />
  <Img filled secondary wFull aspectSquare alt="" />
</Grid3>
```

## Shapes

The corners are `squircle` by default, a soft and smooth curve. Use `rounded` for plain round corners, `pill` for fully round ones or `sharp` for none.

```tsx demo
<Grid3>
  <Col itemsCenter>
    <Img wFull src={vaseSrc} alt="Vase with squircle corners" />
    <Text sm secondary>squircle (default)</Text>
  </Col>
  <Col itemsCenter>
    <Img pill wFull aspectSquare src={vaseSrc} alt="Vase cropped to a circle" />
    <Text sm secondary>pill</Text>
  </Col>
  <Col itemsCenter>
    <Img sharp wFull src={vaseSrc} alt="Vase with square corners" />
    <Text sm secondary>sharp</Text>
  </Col>
</Grid3>
```

## Border and shadow

`border` draws an edge around the image, and `shadow` adds a drop shadow.

```tsx demo
<Grid3>
  <Col itemsCenter>
    <Img border wFull src={jugSrc} alt="Pitcher with a border" />
    <Text sm secondary>border</Text>
  </Col>
  <Col itemsCenter>
    <Img shadow wFull src={jugSrc} alt="Pitcher with a shadow" />
    <Text sm secondary>shadow</Text>
  </Col>
  <Col itemsCenter>
    <Img border shadow wFull src={jugSrc} alt="Pitcher with a border and a shadow" />
    <Text sm secondary>border + shadow</Text>
  </Col>
</Grid3>
```

## Object fit

These props decide what happens when the photo and its box have different shapes. `objectCover` (default) crops the photo, `objectContain` shows all of it and `objectFill` stretches it. Here square photos sit in 16:9 boxes.

```tsx demo
<Grid3>
  <Col itemsCenter>
    <Img wFull aspectVideo src={vaseSrc} alt="Cover crops the vase to fill the box" />
    <Text sm secondary>objectCover (default)</Text>
  </Col>
  <Col itemsCenter>
    <Img objectContain wFull aspectVideo src={vaseSrc} alt="Contain fits the whole vase in the box" />
    <Text sm secondary>objectContain</Text>
  </Col>
  <Col itemsCenter>
    <Img objectFill wFull aspectVideo src={vaseSrc} alt="Fill stretches the vase to the box" />
    <Text sm secondary>objectFill</Text>
  </Col>
</Grid3>
```

## Aspect ratio

`aspectSquare` makes the image square and `aspectVideo` makes it 16:9. Set the width, and the height follows. Photos of different sizes then line up in a gallery. `aspectAuto` goes back to the photo's own shape.

```tsx demo
<Grid3 itemsStart>
  <Img wFull aspectSquare src={mugSrc} alt="Square mug photo" />
  <Img wFull aspectVideo src={vaseSrc} alt="Vase cropped to 16:9" />
  <Img wFull aspectVideo src={jugSrc} alt="Pitcher cropped to 16:9" />
</Grid3>
```

## Inside a Card

For a card with a photo on top, put the `Img` first and the text in a `CardBody`. Give the image `wFull`. It then reaches the edges of the card and follows its round corners. An `Img` at the bottom of a card does the same.

```tsx demo
<Grid2>
  <Card>
    <Img wFull aspectVideo src={vaseSrc} alt="" />
    <CardBody>
      <Title sm>Moss vase</Title>
      <Text sm secondary>Tall stoneware with a matte green glaze.</Text>
    </CardBody>
  </Card>
  <Card>
    <Img wFull aspectVideo src={jugSrc} alt="" />
    <CardBody>
      <Title sm>Blush pitcher</Title>
      <Text sm secondary>Porcelain with a soft folded rim.</Text>
    </CardBody>
  </Card>
</Grid2>
```

In a padded Card, without `CardBody`, the image keeps its own corners on all four sides.

## Keeping its size in a row with noShrink

In a [Row](/docs/layout-components/row) that runs out of room, an image can get squeezed. `noShrink` keeps a logo or a thumbnail at its size, so the text beside it gives way instead. Here `whitespaceNowrap` and `overflowHidden` keep the label on one line and cut it at the edge.

```tsx demo
<Grid2>
  <Row whitespaceNowrap overflowHidden>
    <Img noShrink pill src={mugSrc} alt="" width={32} height={32}/>
    <Text sm>A long label that stays on one line and clips at the edge of its row</Text>
  </Row>
</Grid2>
```

## Native HTML attributes

`Img` forwards all standard `<img>` attributes including `loading`, `decoding`, `srcSet`, `sizes`, `referrerPolicy`, and `crossOrigin`. Use `loading="lazy"` for images that start off the screen, lower on the page.

```tsx demo
<Grid3>
  <Img
    wFull
    src={mugSrc}
    alt="Dark glazed mug"
    loading="lazy"
    decoding="async"
  />
</Grid3>
```

## Img do and don't

**Do:** write an `alt` that says what the image shows and why it is there, such as "Team standing in front of the office building".

**Don't:** write "image", "photo of" or a file name, because a screen reader already says it is an image.

**Do:** give `alt=""` to an image that repeats nearby text, such as a logo next to the company's name.

**Don't:** repeat the caption or the card title in `alt`, because a screen reader then reads the same words twice.

**Do:** reserve the image's room with an aspect prop (`aspectVideo`) or `width` and `height`.

**Don't:** leave an image in a list or a card without a size, because the text below it jumps when the file arrives.

## Img keyboard and screen reader support

Img renders a native `<img>`: it takes no focus and handles no keys, and a screen reader reads its `alt` as the image's name. VaneUI adds no `alt` of its own, and without one a screen reader may read the file name. `alt=""` marks the image as decorative, and screen readers skip it.

What you add:

- An `alt` on every Img, or `alt=""` for decoration.
- In a link, such as a Card with `href`, an `alt` that adds to the link's name, or `alt=""` when the title already names the destination. An image that is the only content of a link needs an `alt` that names where the link goes.
- A caption that names the figure: see [How do I add a caption to an image?](#how-do-i-add-a-caption-to-an-image).

The [Accessibility](/docs/foundations/accessibility) page has the checklist for a whole screen.

## Frequently asked questions

### How do I make a round avatar?

Use [Avatar](/docs/basic-components/avatar). It sizes the circle with the size prop, crops the photo to fill it, and falls back to the initials of `name` when the image is missing or fails to load. For a round Img of your own, add `pill` and `aspectSquare` and set a width: `<Img pill aspectSquare width={40} src="/logo.png" alt="Acme" />`. A photo that is not square is cropped to fill the circle.

### How do I add a caption to an image?

Wrap the Img and its caption in `<Col as="figure">`, and render the caption with `<Text as="figcaption" sm secondary>`. The caption then names the figure for assistive technology. Keep the `alt` text as well: it describes what the image shows, while the caption adds context such as a credit, a date or a place.

### Can I use Img with the Next.js Image component?

Yes: pass it to `as`, for example `<Img as={Image} src="/team.jpg" alt="The team" width={600} height={400}/>` with `Image` imported from `next/image`. Img then renders that component with its own classes, so the shape, border and object-fit props still apply, while Next.js resizes and lazy-loads the file. Next.js still requires `width` and `height`, or `fill`.
