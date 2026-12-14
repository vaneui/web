import { Avatar, Card, Col, Mark, Row, Text, type CardProps } from "@vaneui/ui";
import { face } from "./_shared";

export type Quote = {
  /** The quote; the part between [ and ] is highlighted */
  text: string;
  name: string;
  role: string;
  /** Avatar file; without one the avatar shows the initials */
  file?: string;
  rating?: number;
};

export const quotes: Quote[] = [
  { text: "The board pack is ready on the first of the month. [We spend month-end calling accounts now], not rebuilding a spreadsheet.", name: "Maya Okafor", role: "VP Finance, Halcyon Labs", file: "maya-okafor", rating: 5 },
  { text: "Our churn number and our billing system finally agree.", name: "Daniel Moreau", role: "Controller, Northpeak", rating: 5 },
  { text: "I connected billing on a Tuesday afternoon. By the evening I had [three years of history] I had never seen in one place, and the first account to call.", name: "Jonas Lindqvist", role: "Founder, Brightwave", file: "jonas-lindqvist", rating: 5 },
  { text: "Cohorts by country showed us that one market churned twice as fast. [We changed onboarding there the same month.]", name: "Lucía Fernández", role: "Head of Growth, Orbital Freight", file: "lucia-fernandez", rating: 5 },
  { text: "Refunds in another currency used to break every report. Now they just show up where they belong.", name: "Ingrid Solberg", role: "COO, Tidewell", rating: 4 },
  { text: "Investors get a link instead of a spreadsheet, and [nobody asks which version is right].", name: "Ravi Menon", role: "CFO, Kettle & Co", file: "ravi-menon", rating: 5 },
  { text: "The Monday email is the only report I read every week.", name: "Hannah Weiss", role: "Operations, Lumen Studio", file: "hannah-weiss", rating: 5 },
  { text: "We had seat counts in one tool and revenue in another. Seeing them on one chart is how we caught [the accounts that were quietly leaving].", name: "Amara Nwosu", role: "Head of Revenue, Pinecrest Health", file: "amara-nwosu", rating: 5 },
  { text: "Support answered a question about prorations in eleven minutes, with a link to the exact invoice.", name: "Kwame Asante", role: "Founder, Quarry Supply", rating: 5 },
];

function Star({ on }: { on: boolean }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" fill={on ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round">
      <path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z" />
    </svg>
  );
}

// Splits "plain [highlighted] plain" into text and Mark runs
function Highlighted({ text }: { text: string }) {
  return text.split(/(\[[^\]]+\])/).map((part, i) =>
    part.startsWith("[") ? <Mark key={i}>{part.slice(1, -1)}</Mark> : part,
  );
}

/** One customer quote: a star rating, the quote with its key phrase highlighted, and the person */
export function QuoteCard({ quote = quotes[2], ...props }: { quote?: Quote } & CardProps) {
  return (
    <Card tag="figure" {...props}>
      {quote.rating ? (
        <Text tag="span" warning inlineFlex role="img" aria-label={`${quote.rating} out of 5 stars`}>
          {[1, 2, 3, 4, 5].map((n) => <Star key={n} on={n <= quote.rating!} />)}
        </Text>
      ) : null}
      <Text tag="blockquote">&ldquo;<Highlighted text={quote.text} />&rdquo;</Text>
      <Row sm tag="figcaption">
        <Avatar src={quote.file ? face(quote.file) : undefined} name={quote.name} alt="" />
        <Col noGap minW0>
          <Text sm fontMedium>{quote.name}</Text>
          <Text sm secondary>{quote.role}</Text>
        </Col>
      </Row>
    </Card>
  );
}
