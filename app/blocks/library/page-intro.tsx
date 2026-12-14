import { Breadcrumb, BreadcrumbItem, Col, Container, Grid4, PageTitle, Section, SectionTitle, Text } from "@vaneui/ui";

type Fact = { value: string; label: string };

const aboutFacts: Fact[] = [
  { value: "2021", label: "Founded in Lisbon by two analysts" },
  { value: "38", label: "People in Lisbon and Porto" },
  { value: "1,900", label: "Companies read their revenue here" },
  { value: "$2.4B", label: "Recurring revenue tracked each month" },
];

/** The top of an inner page: where it sits, what it is about, and four facts under a rule */
export function PageIntro({
  page = "About",
  title = "Revenue numbers a finance team can sign off on",
  text = "Fieldnote started as the spreadsheet two analysts rebuilt at the end of every month. Today it reads billing for 1,900 subscription companies and tells them, every Monday, which accounts need a call.",
  facts = aboutFacts,
}: { page?: string; title?: string; text?: string; facts?: Fact[] }) {
  return (
    <Section lg borderB>
      <Container itemsStretch>
        <Col xl>
          <Col lg>
            <Breadcrumb>
              <BreadcrumbItem href="/">Home</BreadcrumbItem>
              <BreadcrumbItem href="/company">Company</BreadcrumbItem>
              <BreadcrumbItem>{page}</BreadcrumbItem>
            </Breadcrumb>
            <Col>
              <PageTitle lg className="max-w-3xl text-balance">{title}</PageTitle>
              <Text lg secondary className="max-w-2xl">{text}</Text>
            </Col>
          </Col>
          <Grid4 className="max-tablet:grid-cols-2 max-mobile:grid-cols-2">
            {facts.map((f) => (
              <Col key={f.label} xs noGap paddingY borderT>
                <SectionTitle tag="p" lg tabularNums>{f.value}</SectionTitle>
                <Text sm secondary>{f.label}</Text>
              </Col>
            ))}
          </Grid4>
        </Col>
      </Container>
    </Section>
  );
}
