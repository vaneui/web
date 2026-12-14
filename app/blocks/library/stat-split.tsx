import { Card, Text } from "@vaneui/ui";
import { SegmentedBar } from "@vaneui/charts";
import { plans } from "./_data";

/** One number split into its parts: a segmented bar and a one-line legend with shares */
export function StatSplitCard() {
  return (
    <Card tabularNums>
      <Text sm secondary>Recurring revenue by plan</Text>
      <SegmentedBar
        monochrome
        inlineLegend
        aria-label="Recurring revenue by plan"
        data={plans.map((p) => ({ label: p.name, value: p.amount }))}
        format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
      />
    </Card>
  );
}
