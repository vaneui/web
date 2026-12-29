import { Button, Card, Overlay, Spinner, Text, Title } from '@vaneui/ui';
import { stillOf } from '../StillDrawing';

// The shade over one card while it saves, drawn in place: it covers the card it sits in and centers what it holds
export default stillOf(
  <Card relative overflowHidden className="bp-on-steps">
    <Title>Profile</Title>
    <Text>Saving your changes.</Text>
    <Button>Save</Button>
    <Overlay open portal={false} absolute><Spinner aria-label="Saving"/></Overlay>
  </Card>
);
