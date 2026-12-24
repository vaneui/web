import { useState } from "react";
import { Card, Chip, IconButton, Kbd, Row, Text, Textarea, type CardProps } from "@vaneui/ui";
import { ArrowUp, Paperclip, Ticket } from "lucide-react";


/** A chat prompt box: a field that grows with its text, attach, a source toggle and Send */
export function PromptBox(props: CardProps) {
  const [tickets, setTickets] = useState(true);

  return (
    <Card tag="form" onSubmit={(e) => e.preventDefault()} shadow {...props}>
      <Textarea autosize rows={1} noBorder noInsetRing transparent aria-label="Message" placeholder="Ask about revenue, customers or churn" />
      {/* Send stays at the bottom end. The tools before it wrap upwards: in a narrow card the Enter hint
          moves to a line of its own under the field, then the chip */}
      <Row sm itemsEnd>
        <Row sm flex1 minW0 flexWrapReverse>
          <IconButton type="button" ghost secondary aria-label="Attach a file"><Paperclip size={16} /></IconButton>
          <Chip tag="button" type="button" sm cursorPointer focusVisible accent={tickets} aria-pressed={tickets}
                onClick={() => setTickets((on) => !on)}><Ticket size={14} /> Include support tickets</Chip>
          <Text xs tertiary flex1 textEnd whitespaceNowrap><Kbd>Enter</Kbd> to send</Text>
        </Row>
        <IconButton type="submit" filled aria-label="Send"><ArrowUp size={16} /></IconButton>
      </Row>
    </Card>
  );
}
