// The card of the landing's drawing and of the Card page.
import React from 'react';
import { Button, Card, Row, Text } from '@vaneui/ui';
import { Title } from '../docs/demoHeadings';

/** A card with a title, a line of text and two buttons: a surface, its type and its controls */
export function ReportCard() {
  return (
    <Card className="bp-on-steps">
      <Title>Weekly report</Title>
      <Text>Sent to the whole team every Monday morning.</Text>
      <Row sm>
        <Button filled>Send now</Button>
        <Button secondary>Edit</Button>
      </Row>
    </Card>
  );
}
