import type { CSSProperties } from "react";
import { Card, Col, Row, Table, Tbody, Td, Text, Th, Thead, Title, Tr, type CardProps } from "@vaneui/ui";
import { tint } from "./_shared";

// Share of each monthly cohort still paying, by months since signup
const cohorts = [
  { month: "Jul", size: 142, kept: [100, 94, 91, 89, 88, 87] },
  { month: "Aug", size: 156, kept: [100, 95, 92, 90, 89] },
  { month: "Sep", size: 171, kept: [100, 96, 93, 92] },
  { month: "Oct", size: 168, kept: [100, 95, 94] },
  { month: "Nov", size: 189, kept: [100, 97] },
  { month: "Dec", size: 204, kept: [100] },
];

/** Monthly cohorts as a heatmap: the share of each month's new customers still paying, month by month */
export function CohortHeatmapCard(props: CardProps) {
  return (
    <Card paddingY gapSm {...props}>
      <Row sm paddingX justifyBetween itemsStart flexWrap>
        <Col noGap>
          <Title tag="h2">Cohort retention</Title>
          <Text sm secondary>Share of each month&apos;s new customers still paying</Text>
        </Col>
        <Row xs>
          <Text xs tertiary>Less</Text>
          {[20, 40, 60, 80, 100].map((v) => <svg key={v} width="12" height="12" aria-hidden="true"><rect width="12" height="12" rx="3" style={{ fill: tint(v) }} /></svg>)}
          <Text xs tertiary>More</Text>
        </Row>
      </Row>
      <Col noGap relative overflowXAuto>
        <Table xs alignMiddle tabularNums className="border-separate border-spacing-1">
          <Thead>
            <Tr>
              <Th secondary>Cohort</Th>
              <Th secondary textRight>Customers</Th>
              {[0, 1, 2, 3, 4, 5].map((m) => <Th key={m} secondary textCenter><Text tag="span" inheritSize whitespaceNowrap>Month {m}</Text></Th>)}
            </Tr>
          </Thead>
          <Tbody>
            {cohorts.map((c) => (
              <Tr key={c.month}>
                <Td><Text sm fontMedium whitespaceNowrap>{c.month} 2026</Text></Td>
                <Td textRight><Text sm secondary>{c.size}</Text></Td>
                {[0, 1, 2, 3, 4, 5].map((m) => {
                  const v = c.kept[m];
                  if (v === undefined) return <Td key={m} />;
                  // 85% and below is light, 100% is the full accent
                  const strength = Math.max(14, (v - 84) * 6);
                  // Only the full accent is dark enough for white text (4.6:1); on the lighter tints the dark
                  // text reads better. The Text takes the cell's --text-color, not its CSS color
                  const cell = { background: tint(strength), ...(strength > 90 && { "--text-color": "white" }) } as CSSProperties;
                  return (
                    <Td key={m} textCenter className="rounded-md" style={cell}>
                      <Text tag="span" sm inheritColor fontMedium>{v}%</Text>
                    </Td>
                  );
                })}
              </Tr>
            ))}
          </Tbody>
        </Table>
      </Col>
    </Card>
  );
}
