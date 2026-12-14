import { Card, Col, Grid4, Text, Title } from "@vaneui/ui";

const today = [
  { label: "Signups", value: "18", note: "+5 on yesterday" },
  { label: "Upgrades", value: "4", note: "$1,420 new MRR" },
  { label: "Cancellations", value: "1", note: "$480 MRR" },
  { label: "Refunds", value: "$49", note: "1 refund" },
];

/** Several small numbers in one card, split by lines */
export function StatGroupCard() {
  return (
    <Card noPadding overflowHidden tabularNums>
      <Grid4 divided className="grid-cols-[repeat(auto-fit,minmax(9rem,1fr))] max-tablet:grid-cols-[repeat(auto-fit,minmax(9rem,1fr))] max-mobile:grid-cols-[repeat(auto-fit,minmax(9rem,1fr))]">
        {today.map((t) => (
          <Col key={t.label} lg padding noGap>
            <Text sm secondary>{t.label} today</Text>
            <Title tag="p" lg>{t.value}</Title>
            <Text xs tertiary>{t.note}</Text>
          </Col>
        ))}
      </Grid4>
    </Card>
  );
}
