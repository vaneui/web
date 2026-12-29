---
componentKey: avatar
propsTables: Avatar=avatar, AvatarGroup=avatarGroup
importPath: 'import { Avatar, AvatarGroup } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/avatar/Avatar.tsx
since: 1.8.0
---

Avatar is a small picture of a person, a team or a workspace: in a comment thread, a member list, a header or next to an assignee. It renders a `<span>` of a fixed size that shows the image from `src`, the initials of `name` when there is no image or it fails to load, or a person icon when there is neither. AvatarGroup shows several avatars as one overlapping row. Avatar needs `@vaneui/ui` 1.8.0 or later.

```tsx setup
const photo = "/puppy.webp";
```

## Basic usage

Pass the image in `src` and the person's name in `name`. The name becomes the image's text alternative, so a screen reader reads "Biscuit" for the avatar below.

```tsx demo
<Row>
  <Text secondary>Reviewer</Text>
  <Avatar src={photo} name="Biscuit"/>
</Row>
```

Pass `alt` when the text alternative should differ from the name. With neither `name` nor `alt`, the image is decorative and gets `alt=""`.

## Avatar, Img or Icon: picturing a person

Avatar is for a small picture that stands for a person, a team or a workspace, where it may be the only sign of who did something. Other pictures take another component:

- **A photo that is part of the content**, such as a product shot or a picture in an article: [Img](/docs/layout-components/img).
- **A symbol that stands for no one**, such as a file type or a status: [Icon](/docs/basic-components/icon).
- **A count or a status about the person**, such as unread messages: a [Badge](/docs/basic-components/badge) beside the Avatar, with a number or a word.
- **A picture that opens a profile or a menu:** the Avatar inside an [IconButton](/docs/basic-components/icon-button) with an `aria-label`, because Avatar itself takes no focus.

## Initials and the person icon

Without an image, Avatar shows the first letters of the first and last word of `name`, in upper case. An image that fails to load falls back to the same initials, and a new `src` is tried again. With no image and no name, Avatar shows a person icon that is hidden from assistive technology.

```tsx demo
<Row>
  <Avatar name="Ada Lovelace"/>
  <Avatar src="/missing-photo.png" name="Grace Brewster Hopper"/>
  <Avatar name="élodie durand"/>
  <Avatar/>
</Row>
```

Initials get `role="img"` and the name as their `aria-label`, so the letters are read as the person's name rather than spelled out.

## Sizes

Size sets the box, the corner radius and the initials together: 24, 32, 36, 40 and 48px from `xs` to `xl`, with `md` (36px) as the default. An Avatar is as tall as a `Button` of its size.

```tsx demo
<Row>
  <Avatar xs name="Ada Lovelace"/>
  <Avatar sm name="Ada Lovelace"/>
  <Avatar name="Ada Lovelace"/>
  <Avatar lg name="Ada Lovelace"/>
  <Avatar xl name="Ada Lovelace"/>
</Row>
```

## Appearances and variants

The default is a flat gray `secondary` `outline` circle with no border. A `primary` outline avatar is the page color with a hairline around it, like a primary outline Button; the other appearances tint the circle (from `@vaneui/ui` 1.13.0). An appearance colors the initials and the icon, and `filled` paints the circle in the appearance color.

```tsx demo
<Col>
  <Row>
    <Avatar name="Ada Lovelace"/>
    <Avatar primary name="Ada Lovelace"/>
    <Avatar accent name="Ada Lovelace"/>
    <Avatar success name="Ada Lovelace"/>
    <Avatar info name="Ada Lovelace"/>
  </Row>
  <Row>
    <Avatar filled name="Ada Lovelace"/>
    <Avatar primary filled name="Ada Lovelace"/>
    <Avatar accent filled name="Ada Lovelace"/>
    <Avatar success filled name="Ada Lovelace"/>
    <Avatar info filled name="Ada Lovelace"/>
  </Row>
</Col>
```

## Shapes

`pill` (a circle) is the default. `squircle` and `rounded` give a square with corners a quarter of the size (`squircle` is the smoother curve where the browser supports `corner-shape`), which suits a team, a workspace or a company logo. `sharp` drops the corners.

```tsx demo
<Row>
  <Avatar name="Design Team"/>
  <Avatar rounded name="Design Team"/>
  <Avatar sharp name="Design Team"/>
  <Avatar rounded src={photo} name="Biscuit"/>
</Row>
```

## Icons and other content

Children take the place of the initials, so an Avatar can hold an icon or an emoji. With a `name`, the box still gets `role="img"` and the name as its label.

```tsx demo
<Row>
  <Avatar rounded accent name="Billing"><CreditCard/></Avatar>
  <Avatar name="Party">🎉</Avatar>
</Row>
```

## Overlapping avatars with AvatarGroup

AvatarGroup lays avatars out in one row, each overlapping the one before it by a quarter of its size, with a ring in the surface color between them. A size on the group reaches every avatar in it, and an avatar with its own size keeps it. Give the group an `aria-label`, since it renders `role="group"`.

```tsx demo
<AvatarGroup aria-label="Editors">
  <Avatar src={photo} name="Biscuit"/>
  <Avatar name="Ada Lovelace"/>
  <Avatar name="Alan Turing"/>
  <Avatar name="Grace Hopper"/>
</AvatarGroup>
```

`max` shows that many avatars and counts the rest in one "+N" avatar. When only the first few people are loaded, `total` sets the full count, and the "+N" avatar counts against it.

```tsx demo
<Col>
  <AvatarGroup lg max={3} aria-label="Reviewers">
    <Avatar src={photo} name="Biscuit"/>
    <Avatar name="Ada Lovelace"/>
    <Avatar name="Alan Turing"/>
    <Avatar name="Grace Hopper"/>
    <Avatar name="Barbara Liskov"/>
  </AvatarGroup>
  <AvatarGroup sm total={12} aria-label="Members">
    <Avatar name="Ada Lovelace"/>
    <Avatar name="Alan Turing"/>
    <Avatar name="Grace Hopper"/>
  </AvatarGroup>
</Col>
```

## Image attributes

`imgProps` reaches the inner `<img>`, for `loading`, `referrerPolicy`, `srcSet` and an `onError` handler of your own, which still runs before the fallback to initials.

```tsx demo
<Avatar src={photo} name="Biscuit" imgProps={{ loading: 'lazy', decoding: 'async' }}/>
```

## Other props

`Avatar` and `AvatarGroup` take these besides the boolean props.

| Prop | Default | Description |
|------|---------|-------------|
| `src` |  | Image URL on `Avatar`. When it is missing or fails to load, the avatar shows its children, else the initials of `name`, else a person icon |
| `name` |  | Name of the person or thing: the accessible name and the source of the initials |
| `alt` | `name` | Text alternative on `Avatar`. An empty string makes the avatar decorative |
| `max` |  | Avatars an `AvatarGroup` shows. The rest become one "+N" avatar |
| `total` |  | Full count on `AvatarGroup` when the children are only the first few. The "+N" counts the rest |

## Avatar do and don't

**Do:** keep `name` and add `alt=""` when the name is written right beside the avatar, as in a member list, so the initials still show and a screen reader reads the name once.

```tsx demo
<Row>
  <Avatar name="Ada Lovelace" alt=""/>
  <Col noGap>
    <Text>Ada Lovelace</Text>
    <Text secondary>Owner</Text>
  </Col>
</Row>
```

**Don't:** leave the avatar named next to the same name, because a screen reader then reads "Ada Lovelace" twice.

```tsx
<Row>
  <Avatar name="Ada Lovelace"/>
  <Text>Ada Lovelace</Text>
</Row>
```

**Do:** pass `name` with every `src`, so an image that fails to load falls back to the initials.

**Don't:** pass `src` alone, because a broken image then shows the person icon and the avatar has no text alternative.

**Do:** give an AvatarGroup an `aria-label` that says who is in it, such as "Editors" or "Reviewers".

**Don't:** leave the group unnamed, because a screen reader then announces a group with no hint of what it holds.

## Avatar keyboard and screen reader support

Avatar renders a `<span>` and AvatarGroup a `<div role="group">`. Neither takes focus or handles keys.

| What the avatar shows | What a screen reader gets |
|---|---|
| An image from `src` | The `<img>`, with `alt` as its text, else `name`, else `alt=""` (skipped) |
| Initials, children or the "+N" avatar, with `name` or `alt` | `role="img"` with that text as `aria-label`, so the letters are not spelled out |
| Anything, with `alt=""` | Nothing: the avatar is decorative |
| The person icon, with no `name` or `alt` | Nothing |

The "+N" avatar that `max` or `total` adds is named "N more" in English, and no prop changes it (see [Writing UI text](/docs/foundations/writing-ui-text#changing-text-defaults-for-a-product)). What you add: a `name` or `alt` on each avatar, an `aria-label` on each AvatarGroup, and a button or link around an avatar the user clicks (see [How do I make an avatar a link or a button?](#how-do-i-make-an-avatar-a-link-or-a-button)). See [Accessibility](/docs/foundations/accessibility).

## Customizing

Set app-wide defaults with `ThemeProvider`'s `themeDefaults`. Avatar and AvatarGroup each have their own node.

```tsx demo
<ThemeProvider themeDefaults={{
  avatar: { rounded: true, primary: true },
  avatarGroup: { sm: true },
}}>
  <AvatarGroup aria-label="Owners">
    <Avatar name="Ada Lovelace"/>
    <Avatar name="Alan Turing"/>
  </AvatarGroup>
</ThemeProvider>
```

## Frequently asked questions

### What does Avatar show when the image fails to load?

The initials of `name`, the same as with no `src` at all. Avatar listens to the image's `error` event, and a failure before React hydrates the page is caught too. When `src` changes, the new image is tried again. Without a `name`, a failed image falls back to the person icon.

### Should I pass `name` or `alt`?

Pass `name`. It gives the initials, and it is also the text alternative of the image, so one prop covers both. Use `alt` only when the image needs a different description, such as "Ada, profile photo". An avatar next to the person's name in text keeps `name` and takes `alt=""`: the initials still show, and a screen reader skips the avatar instead of reading the name twice.

### How do I make an avatar a link or a button?

Wrap it in a [Link](/docs/typography-components/link) or a [Button](/docs/basic-components/button) with an accessible name, or pass `as` to render another element. Avatar itself has no `href` and no button semantics, so an `onClick` on it is not reachable from the keyboard.
