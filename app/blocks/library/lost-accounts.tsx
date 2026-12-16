import { Card, Table, Tbody, Td, Text, Th, Thead, Tr, type CardProps } from "@vaneui/ui";

const lost = [
  { name: "Brightwave", mrr: "$3,960", why: "Moved to an in-house tool" },
  { name: "Tidewell", mrr: "$3,420", why: "Budget cut, may return in Q2" },
  { name: "Quarry Supply", mrr: "$2,440", why: "Closed the business" },
];

/** The accounts behind a drop: name, lost MRR and the reason they gave, in a small table */
export function LostAccounts(props: CardProps) {
  return (
    // In a card narrower than the table, the table scrolls sideways (a tab stop, so a keyboard can scroll
    // it) and its edges fade; row makes the fade run along the scroll
    <Card sm noPadding row overflowXAuto scrollFade tabIndex={0} role="region" aria-label="Lost accounts" {...props}>
      <Table alignMiddle tabularNums>
        <Thead>
          <Tr>
            <Th>Account</Th>
            <Th textRight>Lost MRR</Th>
            {/* Room for a few words a line, so a reason does not break word by word */}
            <Th className="min-w-25">Reason given</Th>
          </Tr>
        </Thead>
        <Tbody>
          {lost.map((a) => (
            <Tr key={a.name}>
              <Td><Text tag="span" inheritSize fontMedium>{a.name}</Text></Td>
              <Td textRight>{a.mrr}</Td>
              <Td secondary>{a.why}</Td>
            </Tr>
          ))}
        </Tbody>
      </Table>
    </Card>
  );
}
