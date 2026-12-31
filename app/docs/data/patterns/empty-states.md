An empty state is what a screen shows when there is nothing to list yet. Without one, an empty table or a blank card looks broken. A good one says what belongs there and offers the way to get it.

It is built from a few components you already have: a `Card`, a `Title`, a `Text` and a `Button`.

## A first-time empty state

Someone has not made anything yet. Name what is missing, say what it is for in one sentence and give one button that creates the first one.

```tsx demo
<Card>
  <Col itemsCenter>
    <Inbox aria-hidden="true" />
    <Title as="div" textCenter>No invoices yet</Title>
    <Text secondary textCenter>Invoices you send appear here with their payment status.</Text>
    <Button filled>Create invoice</Button>
  </Col>
</Card>
```

An icon helps the reader spot the state at a glance. Keep it quiet and hide it from screen readers with `aria-hidden`, because the title already says what it means.

## A search or filter with no results

Here the content exists, but the current search hides it. Repeat what was searched, and offer to clear it. A button that creates something new is the wrong answer to a search that found nothing.

```tsx demo
<Card>
  <Col itemsCenter>
    <SearchX aria-hidden="true" />
    <Title as="div" textCenter>No reports match "churn"</Title>
    <Text secondary textCenter>Try another word, or clear the search to see all 24 reports.</Text>
    <Button>Clear search</Button>
  </Col>
</Card>
```

## Nothing left to do

An inbox that has been cleared is good news. Say so, and tell the reader when something will appear again. This state often needs no button at all.

```tsx demo
<Card>
  <Col itemsCenter>
    <CircleCheck aria-hidden="true" />
    <Title as="div" textCenter>All caught up</Title>
    <Text secondary textCenter>New alerts show here when a metric crosses its limit.</Text>
  </Col>
</Card>
```

## Rules for empty states

- **Say what is missing** in the title, in the words your product uses: "No invoices yet", not "No data".
- **Offer one next step.** A second, quieter link is fine, such as a guide to read.
- **Keep the layout around it.** The page title, filters and navigation stay, so the reader knows where they are.
- **Don't show it while loading.** An empty state before the data arrives tells people their work is gone. Show a [loading placeholder](/docs/patterns/loading) first.
- **Don't use it for a failure.** If the data could not load, say that and offer a retry, as [Errors](/docs/patterns/errors) shows.

A short table or list inside a larger page does not need the icon or the centered layout. One line of `Text` with a `Link` is enough:

```tsx preview
<Card>
  <Text label>Recent comments</Text>
  <Text secondary>No comments yet. <Link href="#rules-for-empty-states">Write the first one</Link>.</Text>
</Card>
```

## Finished blocks to start from

The [Empty States](/blocks/empty-states) block shows four of them with drawings. Each one also stands alone:

- [No Reports](/blocks/empty-reports) for a list with nothing in it yet.
- [No Results](/blocks/empty-search) for a search with filters to clear.
- [Connect Integration](/blocks/empty-connect) for a first run that needs a data source.
- [All Caught Up](/blocks/empty-done) for a cleared inbox.

For the words themselves, see [Writing UI Text](/docs/foundations/writing-ui-text#messages-point-to-the-next-step).
