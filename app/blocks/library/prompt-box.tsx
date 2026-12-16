import { useState } from "react";
import { Card, Chip, IconButton, Kbd, Row, Text, Textarea, type CardProps } from "@vaneui/ui";
import { Svg, TicketIcon } from "./_shared";

const ClipIcon = () => <Svg><path d="m21 12-8.5 8.5a5 5 0 0 1-7-7L14 5a3.5 3.5 0 0 1 5 5l-8.5 8.5a2 2 0 0 1-3-3L15 8" /></Svg>;
const SendIcon = () => <Svg><path d="M12 19V5M6 11l6-6 6 6" /></Svg>;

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
          <IconButton type="button" ghost secondary aria-label="Attach a file"><ClipIcon /></IconButton>
          <Chip tag="button" type="button" sm cursorPointer focusVisible accent={tickets} aria-pressed={tickets}
                onClick={() => setTickets((on) => !on)}><TicketIcon /> Include support tickets</Chip>
          <Text xs tertiary flex1 textEnd whitespaceNowrap><Kbd>Enter</Kbd> to send</Text>
        </Row>
        <IconButton type="submit" filled aria-label="Send"><SendIcon /></IconButton>
      </Row>
    </Card>
  );
}
