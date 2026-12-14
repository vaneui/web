import { Avatar, Badge, Breadcrumb, BreadcrumbItem, Col, Container, IconButton, Img, PageTitle, Row, Section, Text } from "@vaneui/ui";
import { Md } from "@vaneui/md";
import { Svg, face } from "./_shared";

const LinkIcon = () => <Svg><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></Svg>;
const ShareIcon = () => <Svg><path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M12 3v12M7 8l5-5 5 5" /></Svg>;

// The post body is Markdown: @vaneui/md renders it with VaneUI components
const body = `
In a slow year, the companies that grew did not sign more customers than the rest. They kept more of the ones they had,
and the ones they kept paid more each quarter. We looked at **2,400 subscription companies** on Fieldnote through 2026
to see where that difference shows up first.

## What we measured

For each company we followed every account that was paying in January through to November:

- **Net revenue retention**: this year's revenue from January's customers, as a share of what they paid then.
- **Seat usage**: the seats used in a month against the seats paid for.
- **New revenue**: what customers who joined after January paid in November.

## Retention did the growing

The top quarter of companies by growth kept **112% of their January revenue**. The bottom quarter kept 91%. New revenue
was close: both groups added about 14% from new customers.

| Group by growth | Net retention | New revenue | Growth |
| --- | ---: | ---: | ---: |
| Top quarter | 112% | 15% | 27% |
| Middle half | 101% | 14% | 15% |
| Bottom quarter | 91% | 13% | 4% |

> The accounts that left in the spring had stopped using a third of their seats by the end of the winter. Nobody had looked.

## The seat count moves first

Accounts that churned used fewer seats for a median of **74 days** before they cancelled. Failed payments came later, a few
weeks before the end, when there was little left to save.

## What to watch this quarter

1. Seats used against seats paid, per account, every week.
2. Logins by the person who signed the contract.
3. Plan changes downward, even small ones.

Fieldnote's churn alerts watch all three. You can read [how the alerts decide](/docs/alerts) in the docs.
`;

/** A blog post page body: breadcrumb, topic, title, standfirst, author with share buttons, cover, and the post in Markdown */
export function Article() {
  return (
    <Section lg>
      <Container>
        <Col tag="article" xl wFull className="max-w-2xl">
          <Col lg>
            <Breadcrumb>
              <BreadcrumbItem href="/blog">Blog</BreadcrumbItem>
              <BreadcrumbItem href="/blog/metrics">Metrics</BreadcrumbItem>
            </Breadcrumb>
            <Col>
              <Row sm>
                <Badge accent>Research</Badge>
                <Text sm secondary>8 min read</Text>
              </Row>
              <PageTitle lg className="text-balance">Why net retention beats new revenue in a slow year</PageTitle>
              <Text lg secondary>
                What 2,400 subscription companies did differently in 2026, and the number that warned them months ahead.
              </Text>
            </Col>
            <Row justifyBetween paddingY borderT borderB>
              <Row sm>
                <Avatar src={face("ana-diaz")} name="Ana Diaz" />
                <Col noGap>
                  <Text sm fontMedium>Ana Diaz</Text>
                  <Text xs secondary>Revenue analyst, Dec 2, 2026</Text>
                </Col>
              </Row>
              <Row xs>
                <IconButton ghost secondary aria-label="Copy the link"><LinkIcon /></IconButton>
                <IconButton ghost secondary aria-label="Share"><ShareIcon /></IconButton>
              </Row>
            </Row>
          </Col>
          <Img src="/images/blocks/blog/retention.svg" alt="" width={1200} height={675} wFull aspectVideo />
          <Md content={body} />
        </Col>
      </Container>
    </Section>
  );
}
