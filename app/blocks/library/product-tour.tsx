import { Card, Col, Img, Row, Text, type CardProps } from "@vaneui/ui";

const PlayIcon = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" /></svg>;

const TOUR_ALT = "The Fieldnote revenue dashboard, the first screen of the product tour";

/** The product tour: a still of the dashboard with a play button, a link to the video */
export function ProductTour(props: CardProps) {
  return (
    <Card href="/tour" noPadding overflowHidden {...props}>
      <Col relative noGap>
        <Img src="/images/blocks/fieldnote-dashboard-light.webp" width={1920} height={1200} wFull sharp alt={TOUR_ALT} className="dark:hidden" />
        <Img src="/images/blocks/fieldnote-dashboard-dark.webp" width={1920} height={1200} wFull sharp alt={TOUR_ALT} className="hidden dark:block" />
        <Row absolute itemsCenter justifyCenter className="inset-0">
          <Col primary filled pill shadow itemsCenter justifyCenter className="size-12"><PlayIcon /></Col>
        </Row>
      </Col>
      <Col xs noGap padding>
        <Text sm fontSemibold>Watch the 3-minute tour</Text>
        <Text sm secondary>From connecting Stripe to your first board report.</Text>
      </Col>
    </Card>
  );
}
