---
componentKey: progress
importPath: 'import { Progress } from "@vaneui/ui"'
sourceUrl: https://github.com/vaneui/vaneui/blob/main/src/components/ui/progress/Progress.tsx
since: 1.4.5
---

Progress shows how much of a task is done, such as a file upload, an import or step 3 of 8 in a setup flow. It renders a `role="progressbar"` track with `aria-valuenow`, `aria-valuemin` and `aria-valuemax`, and a fill that grows with `value`. When the length of the task is unknown, `indeterminate` slides a fill across the track instead. It takes no children, so a label or a percentage goes beside it. Progress needs `@vaneui/ui` 1.4.5 or later.

## Basic usage

`value` fills the bar against `max`, which is 100 by default, and is required unless the bar is `indeterminate`. Give the bar a name, since the track itself carries no text: `aria-labelledby` points at a label on the page, and `aria-label` names a bar that has none.

```tsx demo
<Col>
  <Row justifyBetween>
    <Text id="upload-label">Uploading photos</Text>
    <Text secondary tabularNums>40%</Text>
  </Row>
  <Progress value={40} aria-labelledby="upload-label"/>
</Col>
```

`md`, `pill`, `transition` and `wFull` are defaults, so a bare `<Progress value={40}/>` is a 6px pill bar across the full width of its parent, with a blue (`accent`) fill.

## Progress, Spinner or skeleton: showing how far a task has gone

Progress is for a task the user waits on whose end is known, or will be: an upload, an import, a step of a setup flow. Other cases take another component:

- **A short wait with no count**, such as a panel that refreshes, or a small busy mark next to text: [Spinner](/docs/basic-components/spinner).
- **Content loading into a known layout:** the `skeleton` prop ([Skeleton](/docs/basic-components/skeleton)).
- **A level that is not a task**, such as storage used or the strength of a password: Progress can draw it, but pass `role="meter"`, since a `progressbar` tells a screen reader that work is under way. Your `role` replaces the default.

## Sizes

Size sets the bar height: 2, 4, 6, 8 and 12px from `xs` to `xl`, with `md` (6px) as the default. In a [Row](/docs/layout-components/row), `flex1` lets the bar take the space its label leaves.

```tsx demo
<Col>
  <Row>
    <Text sm secondary className="w-8">xs</Text>
    <Progress xs flex1 value={60} aria-label="Progress xs"/>
  </Row>
  <Row>
    <Text sm secondary className="w-8">sm</Text>
    <Progress sm flex1 value={60} aria-label="Progress sm"/>
  </Row>
  <Row>
    <Text sm secondary className="w-8">md</Text>
    <Progress flex1 value={60} aria-label="Progress md"/>
  </Row>
  <Row>
    <Text sm secondary className="w-8">lg</Text>
    <Progress lg flex1 value={60} aria-label="Progress lg"/>
  </Row>
  <Row>
    <Text sm secondary className="w-8">xl</Text>
    <Progress xl flex1 value={60} aria-label="Progress xl"/>
  </Row>
</Col>
```

## Appearances

The fill is a filled bar in the appearance color, and the track stays neutral whatever the appearance. Without an appearance, the fill is the blue `accent`. Set `primary` for the near-black ink fill in light mode (near-white in dark mode). Under more contrast (`prefers-contrast: more`) the track is gray with a 1px edge. This makes the track stand out from its surface, and the value from the track.

```tsx demo
<Col>
  <Progress value={70} aria-label="Primary"/>
  <Progress accent value={70} aria-label="Accent"/>
  <Progress secondary value={70} aria-label="Secondary"/>
  <Progress tertiary value={70} aria-label="Tertiary"/>
  <Progress success value={70} aria-label="Success"/>
  <Progress danger value={70} aria-label="Danger"/>
  <Progress warning value={70} aria-label="Warning"/>
  <Progress info value={70} aria-label="Info"/>
</Col>
```

## Shapes

`pill` is the default. `squircle`, `rounded` and `sharp` square the ends off, and the fill follows the shape of the track.

```tsx demo
<Col>
  <Progress lg value={45} aria-label="Pill progress"/>
  <Progress lg rounded value={45} aria-label="Rounded progress"/>
  <Progress lg sharp value={45} aria-label="Sharp progress"/>
</Col>
```

## Setting the range with max

Set `max` when the value counts something other than percent, such as steps or megabytes. `value` is clamped to the range 0 to `max`: a value above `max` shows a full bar and reports `max` in `aria-valuenow`, and a negative value shows an empty one.

```tsx demo
<Col>
  <Progress value={3} max={8} aria-label="Setup, step 3 of 8"/>
  <Progress value={8} max={8} aria-label="Setup, step 8 of 8"/>
</Col>
```

## Unknown length with indeterminate

`indeterminate` is for work whose length is not known yet, such as a request waiting on a server or a sync that has not counted its files. A fill 40% of the track wide slides across it, the other way in a right-to-left layout, and stands still in the middle for users who ask for reduced motion. The bar leaves out `aria-valuenow`, so assistive technology reports it as busy rather than at a value. Switch to a `value` as soon as the total is known. `indeterminate` needs `@vaneui/ui` 1.8.0 or later.

```tsx demo
<Col>
  <Progress indeterminate aria-label="Syncing files"/>
  <Progress indeterminate success sm aria-label="Uploading"/>
</Col>
```

## Page scroll position with scrollProgress

`scrollProgress` fills the bar with the scroll position of the page, empty at the top and full at the bottom, and needs no `value`. The bar is decoration: it renders `aria-hidden` with no role or value, and a browser without scroll-driven animations (before Chrome 115, Safari 26 and Firefox 159) does not show it. `scrollProgress` needs `@vaneui/ui` 1.8.6 or later.

```tsx demo
<Progress scrollProgress/>
```

To pin the bar to the top of the window as a reading indicator, fix its position:

```tsx
<Progress scrollProgress xs sharp style={{ position: 'fixed', top: 0, left: 0, right: 0 }}/>
```

## Animating the progress bar to a new value

With the default `transition`, the fill eases to each new value over `--transition-duration` (200ms); `noTransition` makes it jump. Under `prefers-reduced-motion` the fill moves without the animation. Each click below sends another megabyte, and the bar turns `success` once the upload completes.

```tsx demo
const total = 6;
const [sent, setSent] = useState(2);
const done = sent >= total;

return (
  <Card sm className="max-w-md">
    <Row justifyBetween>
      <Text sm fontSemibold>quarterly-report.pdf</Text>
      <Text sm secondary noShrink tabularNums>{sent} of {total}MB</Text>
    </Row>
    <Progress sm success={done} value={sent} max={total} aria-label="Uploading quarterly-report.pdf"/>
    <Row justifyBetween>
      <Text xs secondary>{done ? 'Upload complete' : 'Uploading to the shared drive'}</Text>
      <Button xs secondary onClick={() => setSent(done ? 0 : sent + 1)}>
        {done ? 'Restart' : 'Send 1MB'}
      </Button>
    </Row>
  </Card>
);
```

## Visible labels and value text

When a visible label names the bar, point `aria-labelledby` at it instead of repeating the text in `aria-label`. Screen readers announce a progressbar's value as a percentage of the range; for a count, `aria-valuetext` gives the wording to read instead.

```tsx demo
<Col>
  <Row justifyBetween>
    <Text sm id="import-label">Importing contacts</Text>
    <Text sm secondary tabularNums>3 of 8 files</Text>
  </Row>
  <Progress value={3} max={8} aria-labelledby="import-label" aria-valuetext="3 of 8 files"/>
</Col>
```

## Other props

Besides the boolean props (`indeterminate` and `scrollProgress` among them):

| Prop | Default | Description |
|------|---------|-------------|
| `value` |  | Current value, clamped to 0 to `max`. Required unless `indeterminate` or `scrollProgress` is set |
| `max` | `100` | Upper bound of the range |

## Progress do and don't

**Do:** name the work and show the figure as text beside the bar, as the [first example](#basic-usage) does, because the length of a bar is hard to read exactly.

**Don't:** show a bar with no name and no figure, because a screen reader announces an unnamed progress bar and a sighted reader has to guess the value.

```tsx
<Progress value={42}/>
```

**Do:** say in words when the task ends, as "Upload complete" does in the [upload example](#animating-the-progress-bar-to-a-new-value).

**Don't:** turn the bar `success` as the only sign that the task finished, because color alone does not reach every reader (see [Color](/docs/foundations/color)).

**Do:** show the steps of a form with `value`, `max` and a label such as "Step 3 of 8".

**Don't:** use `scrollProgress` for it, because that bar is hidden from screen readers and from browsers without scroll timelines.

## Progress keyboard and screen reader support

Progress renders a `<div role="progressbar">` with `aria-valuemin="0"`, `aria-valuemax` set to `max` and `aria-valuenow` set to the clamped `value`. The fill inside is `aria-hidden`. The bar takes no focus and handles no keys.

- **Indeterminate:** `aria-valuenow` is left out, which is how a screen reader tells a busy bar from one at 0.
- **`scrollProgress`:** the bar is `aria-hidden`, with no role and no value.
- **Updates:** VaneUI adds no live region, so do not count on a screen reader announcing each new value. Announce the end of the task yourself, for example with `<Alert success polite>`.

What you add: a name through `aria-label` or `aria-labelledby`, and `aria-valuetext` when the value is a count (see [Visible labels and value text](#visible-labels-and-value-text)). See [Accessibility](/docs/foundations/accessibility).

## Customizing

Progress has two theme nodes for [themeDefaults](/docs/customization/theme-defaults): `progress.main` for the track and `progress.fill` for the bar inside it. The fill follows the track's appearance, shape and transition whenever they differ from the library defaults, so most changes go on `main`. A `fill` default, such as `success` below, applies while the track keeps its default appearance.

```tsx demo
<ThemeProvider themeDefaults={{
  progress: { main: { sm: true }, fill: { success: true } },
}}>
  <Progress value={65} aria-label="Import"/>
</ThemeProvider>
```

## Frequently asked questions

### Should I show a percentage or a count?

Show what the reader can act on. A count such as "3 of 8 files" says how much work is left and fits steps and file batches. A percentage fits a single large task, such as one upload. Put the figure as text beside the bar, and set `aria-valuetext` to the same wording when it is a count.

### When should I use `indeterminate`?

Use it while the total is unknown, such as waiting for a server to start an import, and switch to a `value` as soon as you know it. Do not fake a value that creeps toward the end: readers take it as real. For a short wait next to text or inside a button, a Spinner is smaller.

### How do I tell screen reader users the task finished?

The bar has no live region, so a change of `value` is not announced on its own. When the work ends, render a message such as `<Alert success polite>Upload complete</Alert>`, or update a visible status text that is already a live region. Changing the bar to `success` alone tells a screen reader nothing.
