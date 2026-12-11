import { Card, Table, Tbody, Td, Text, Th, Thead, Tr, type CardProps } from "@vaneui/ui";

const lost = [
  { name: "Brightwave", mrr: "$3,960", why: "Moved to an in-house tool" },
  { name: "Tidewell", mrr: "$3,420", why: "Budget cut, may return in Q2" },
  { name: "Quarry Supply", mrr: "$2,440", why: "Closed the business" },
];

/** The accounts behind a drop: name, lost MRR and the reason they gave, in a small table */
export function LostAccounts(props: CardProps) {
  return (
    <Card sm noPadding overflowXAuto {...props}>
      <Table sm alignMiddle tabularNums>
        <Thead>
          <Tr>
            <Th>Account</Th>
            <Th textRight>Lost MRR</Th>
            <Th>Reason given</Th>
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
