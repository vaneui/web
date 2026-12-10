import { Button, Card, Col, Container, Img, Row, Section, SectionTitle, Text } from "@vaneui/ui";

function Check() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m5 12 5 5 9-10" />
    </svg>
  );
}

const perks = ["14-day trial", "No credit card", "Unlimited seats"];

export function CtaBand() {
  return (
    <Section lg>
      <Container itemsStretch>
        {/* data-theme="dark" makes the band a dark island in a light page: the card, text and buttons take the dark colors */}
        <Card data-theme="dark" noPadding noGap overflowHidden shadow>
          <Row noGap itemsStretch tabletStack>
            <Col xl justifyCenter flex1 padding className="tablet:p-14">
              <Col>
                <SectionTitle xl className="text-balance">Your next board meeting, already prepared</SectionTitle>
                <Text lg secondary>
                  Connect your billing system today and Fieldnote rebuilds the last three years of revenue before your coffee is done.
                </Text>
              </Col>
              <Row mobileStack itemsStretch>
                <Button href="/signup" filled md mobileWFull>Start a 14-day trial</Button>
                <Button href="/contact-sales" secondary md mobileWFull>Talk to sales</Button>
              </Row>
              <Row flexWrap>
                {perks.map((p) => (
                  <Row key={p} xs><Text tag="span" success inheritSize><Check /></Text><Text sm secondary>{p}</Text></Row>
                ))}
              </Row>
            </Col>
            {/* The product peeks in from the bottom right; on a phone it hides */}
            <Col flex1 minW0 justifyEnd mobileHide className="pt-12 ps-12 max-tablet:ps-8">
              <Img src="/images/blocks/fieldnote-dashboard-dark.webp" width={1920} height={1200} border sharp
                   alt="The Fieldnote revenue dashboard" className="w-[1040px] max-w-none rounded-tl-xl" />
            </Col>
          </Row>
        </Card>
      </Container>
    </Section>
  );
}
