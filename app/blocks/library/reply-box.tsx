import { Button, Card, IconButton, Row, Textarea } from "@vaneui/ui";
import { MessageSquareText, Paperclip } from "lucide-react";

/** A reply box that grows with its text: attach and saved-reply buttons, an internal note and Send */
export function ReplyBox({ to = "Maya" }: { to?: string }) {
  return (
    <Card sm noGap>
      <Textarea autosize rows={2} aria-label="Reply" placeholder={`Reply to ${to}`} noBorder noInsetRing />
      <Row justifyBetween>
        <Row xs>
          <IconButton ghost secondary aria-label="Attach a file"><Paperclip size={16} /></IconButton>
          <IconButton ghost secondary aria-label="Insert a saved reply"><MessageSquareText size={16} /></IconButton>
        </Row>
        <Row sm>
          <Button ghost secondary mobileHide>Add a note</Button>
          <Button filled>Send</Button>
        </Row>
      </Row>
    </Card>
  );
}
