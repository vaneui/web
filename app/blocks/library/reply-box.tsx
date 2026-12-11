import { Button, Card, IconButton, Row, Textarea } from "@vaneui/ui";
import { Svg } from "./_shared";

/** A reply box that grows with its text: attach and saved-reply buttons, an internal note and Send */
export function ReplyBox({ to = "Maya" }: { to?: string }) {
  return (
    <Card sm noGap>
      <Textarea autosize rows={2} aria-label="Reply" placeholder={`Reply to ${to}`} noBorder noInsetRing />
      <Row justifyBetween>
        <Row xs>
          <IconButton ghost secondary aria-label="Attach a file"><Svg><path d="m21 11-8.5 8.5a5 5 0 0 1-7-7L14 4a3.5 3.5 0 0 1 5 5l-8.5 8.5a2 2 0 0 1-3-3L15 7" /></Svg></IconButton>
          <IconButton ghost secondary aria-label="Insert a saved reply"><Svg><path d="M4 6h16M4 12h10M4 18h7" /></Svg></IconButton>
        </Row>
        <Row sm>
          <Button ghost secondary mobileHide>Add a note</Button>
          <Button filled>Send</Button>
        </Row>
      </Row>
    </Card>
  );
}
