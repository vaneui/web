import type { ReactNode } from "react";
import { Card, Col, Link, Row, Section, Text, Title } from "@vaneui/ui";
import { ArrowLeft } from "lucide-react";
import { Logo } from "./_shared";

/** The frame of a one-step auth page: logo on top, one card in the middle, the small print at the bottom */
export function AuthFrame({ children }: { children: ReactNode }) {
  return (
    <Section as="main" lg itemsCenter justifyBetween minHDvh>
      <Row sm>
        <Logo />
        <Text lg fontSemibold>Fieldnote</Text>
      </Row>
      <Card lg wFull className="max-w-md">{children}</Card>
      <Row sm flexWrap justifyCenter itemsBaseline>
        <Text xs tertiary>© 2026 Fieldnote, Inc.</Text>
        <Link href="/privacy" xs secondary noUnderline>Privacy</Link>
        <Link href="/help" xs secondary noUnderline>Help</Link>
      </Row>
    </Section>
  );
}

/** An icon on an accent tile over the page title and one line under it, centered */
export function AuthHead({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <Col itemsCenter textCenter>
      <Col accent rounded itemsCenter justifyCenter noShrink className="size-12">{icon}</Col>
      <Col xs itemsCenter>
        <Title as="h1" xl textCenter>{title}</Title>
        <Text secondary textCenter>{children}</Text>
      </Col>
    </Col>
  );
}

/** The way back to sign-in, centered under the form */
export function BackToSignIn() {
  return (
    <Row justifyCenter>
      <Link href="/signin" sm secondary noUnderline>
        <Row as="span" xs>
          <ArrowLeft size={14} />
          Back to sign in
        </Row>
      </Link>
    </Row>
  );
}
