import { useState } from "react";
import { Button, Card, Col, Field, Grid2, Link, Row, Text, Title, type CardProps } from "@vaneui/ui";
import { Svg } from "./_shared";

const SentIcon = () => <Svg size={20}><path d="M22 2 11 13M22 2l-7 20-4-9-9-4z" /></Svg>;

/** A sales form: name, work email, company, revenue band and a message. Sending it shows a thank-you in its place. */
export function ContactForm(props: CardProps) {
  const [sentTo, setSentTo] = useState("");

  if (sentTo) {
    return (
      <Card lg itemsCenter justifyCenter paddingY {...props}>
        <Col itemsCenter textCenter className="max-w-sm">
          <Col success pill itemsCenter justifyCenter noShrink className="size-12"><SentIcon /></Col>
          <Col xs noGap itemsCenter role="status">
            <Title tag="h2" lg>Thanks, we have it</Title>
            <Text secondary>Sofia from our sales team will write to {sentTo} within one working day.</Text>
          </Col>
          <Button type="button" secondary onClick={() => setSentTo("")}>Send another message</Button>
        </Col>
      </Card>
    );
  }

  return (
    <Card tag="form" lg aria-labelledby="contact-title" {...props}
          onSubmit={(e) => { e.preventDefault(); setSentTo(e.currentTarget.querySelector<HTMLInputElement>("input[name=email]")?.value ?? "you"); }}>
      <Col xs noGap>
        <Title id="contact-title" tag="h2" lg>Talk to sales</Title>
        <Text sm secondary>We answer within one working day, usually the same afternoon.</Text>
      </Col>
      <Grid2 className="grid-cols-[repeat(auto-fit,minmax(max(10rem,40%),1fr))] max-tablet:grid-cols-[repeat(auto-fit,minmax(max(10rem,40%),1fr))] max-mobile:grid-cols-[repeat(auto-fit,minmax(max(10rem,40%),1fr))]">
        <Field type="text" label="First name" name="firstName" autoComplete="given-name" required />
        <Field type="text" label="Last name" name="lastName" autoComplete="family-name" required />
        <Field type="email" label="Work email" name="email" autoComplete="email" required placeholder="you@company.com" />
        <Field type="text" label="Company" name="company" autoComplete="organization" />
      </Grid2>
      <Field select label="Monthly recurring revenue" name="mrr" defaultValue="50k-500k">
        <option value="under-50k">Under $50k</option>
        <option value="50k-500k">$50k to $500k</option>
        <option value="500k-5m">$500k to $5M</option>
        <option value="over-5m">Over $5M</option>
      </Field>
      <Field textarea label="What should we know?" name="message" rows={4}
             placeholder="Your billing system, how many products and currencies, and what you report on today." />
      <Row justifyBetween flexWrap>
        <Col flex1 className="min-w-48">
          <Text xs tertiary>
            We use your details to answer you, nothing else. <Link href="/legal/privacy">Privacy policy</Link>
          </Text>
        </Col>
        <Button type="submit" filled md noShrink mobileWFull>Send message</Button>
      </Row>
    </Card>
  );
}
