import { Card, Table, Tbody, Td, Text, Tr, type CardProps } from "@vaneui/ui";
import { ACCENT } from "./_shared";

/** Net MRR change in November by plan: growth in the accent, losses in the danger colour */
const planChange = [
  { plan: "Starter", change: 1240 },
  { plan: "Pro", change: 2100 },
  { plan: "Business", change: -9820 },
];
function ChangeBar({ value }: { value: number }) {
  const W = 160, mid = W * 0.72, scale = (W * 0.7) / 9820;
  const w = Math.abs(value) * scale;
  return (
    <svg viewBox={`0 0 ${W} 14`} preserveAspectRatio="none" className="block w-full h-3.5" aria-hidden="true">
      <line x1={mid} x2={mid} y1="0" y2="14" stroke="currentColor" strokeOpacity="0.25" vectorEffect="non-scaling-stroke" />
      {value >= 0
        ? <rect x={mid} y="2" width={w} height="10" rx="2" style={{ fill: ACCENT }} />
        : <rect x={mid - w} y="2" width={w} height="10" rx="2" style={{ fill: "var(--seed-danger, var(--color-text-danger))" }} />}
    </svg>
  );
}

/** A change chart as rows: each plan with a bar left or right of zero and the signed amount */
export function MrrByPlan(props: CardProps) {
  return (
    <Card sm {...props}>
      <Text xs fontMedium secondary>Net MRR change in November, by plan</Text>
      <Table sm alignMiddle tabularNums noBorder>
        <Tbody>
          {planChange.map((p) => (
            <Tr key={p.plan}>
              <Td noPadding>{p.plan}</Td>
              <Td wFull><ChangeBar value={p.change} /></Td>
              <Td textRight noPadding>
                <Text tag="span" inheritSize whitespaceNowrap danger={p.change < 0} success={p.change > 0}>
                  {p.change > 0 ? "+" : "−"}${Math.abs(p.change).toLocaleString("en-US")}
                </Text>
              </Td>
            </Tr>
          ))}
        </Tbody>
      </Table>
    </Card>
  );
}
