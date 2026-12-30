import { Card, Col, Icon, Img, Row, Text, type CardProps } from "@vaneui/ui";
import { Play } from "lucide-react";

const TOUR_ALT = "The Fieldnote revenue dashboard, the first screen of the product tour";

/** The product tour: a still of the dashboard with a play button, a link to the video */
export function ProductTour(props: CardProps) {
  return (
    <Card href="/tour" noPadding overflowHidden {...props}>
      <Col relative noGap>
        <Img src="/images/blocks/fieldnote-dashboard-light.webp" width={1920} height={1200} wFull sharp alt={TOUR_ALT} className="dark:hidden" />
        <Img src="/images/blocks/fieldnote-dashboard-dark.webp" width={1920} height={1200} wFull sharp alt={TOUR_ALT} hidden className="dark:block" />
        <Row absolute wFull hFull justifyCenter>
          <Icon lg primary filled pill padding shadow><Play fill="currentColor" strokeWidth={0} /></Icon>
        </Row>
      </Col>
      <Col xs noGap padding>
        <Text sm fontSemibold>Watch the 3-minute tour</Text>
        <Text sm secondary>From connecting Stripe to your first board report.</Text>
      </Col>
    </Card>
  );
}
