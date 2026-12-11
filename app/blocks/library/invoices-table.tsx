import { Badge, Card, Col, Divider, IconButton, Row, Table, Tbody, Td, Text, Th, Thead, Title, Tr } from "@vaneui/ui";
import { Svg } from "./_shared";

const invoices = [
  { id: "FN-2026-0412", date: "Dec 4, 2026", text: "Growth plan, monthly", amount: "$149.00", status: "Paid" },
  { id: "FN-2026-0377", date: "Nov 4, 2026", text: "Growth plan, monthly", amount: "$149.00", status: "Paid" },
  { id: "FN-2026-0351", date: "Oct 18, 2026", text: "2 extra seats, prorated", amount: "$31.40", status: "Paid" },
  { id: "FN-2026-0336", date: "Oct 4, 2026", text: "Growth plan, monthly", amount: "$149.00", status: "Paid" },
  { id: "FN-2026-0298", date: "Sep 4, 2026", text: "Starter plan, monthly", amount: "$49.00", status: "Refunded" },
  { id: "FN-2026-0261", date: "Aug 4, 2026", text: "Starter plan, monthly", amount: "$49.00", status: "Paid" },
];

/** Invoices in a table card: number, date, description, amount, status and a PDF download, with a total under it */
export function InvoicesTable() {
  return (
    <Card noPadding noGap>
      <Row sm padding justifyBetween>
        <Col noGap>
          <Title tag="h2">Invoices</Title>
          <Text sm secondary>Sent to ana@fieldnote.app on the day they are paid.</Text>
        </Col>
      </Row>
      <Col noGap relative overflowXAuto borderT>
        <Table hoverable alignMiddle tabularNums>
          <Thead>
            <Tr>
              <Th secondary fontMedium>Invoice</Th>
              <Th secondary fontMedium>Date</Th>
              <Th secondary fontMedium>Description</Th>
              <Th secondary fontMedium textRight>Amount</Th>
              <Th secondary fontMedium>Status</Th>
              <Th className="w-12"><Text srOnly>Download</Text></Th>
            </Tr>
          </Thead>
          <Tbody>
            {invoices.map((inv) => (
              <Tr key={inv.id}>
                <Td><Text sm fontMedium whitespaceNowrap>{inv.id}</Text></Td>
                <Td><Text sm secondary whitespaceNowrap>{inv.date}</Text></Td>
                <Td><Text sm whitespaceNowrap>{inv.text}</Text></Td>
                <Td textRight>{inv.amount}</Td>
                <Td>{inv.status === "Paid" ? <Badge success dot>Paid</Badge> : <Badge dot>Refunded</Badge>}</Td>
                <Td>
                  <IconButton xs ghost secondary href={`/invoices/${inv.id}.pdf`} aria-label={`Download ${inv.id} as PDF`}>
                    <Svg size={14}><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></Svg>
                  </IconButton>
                </Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
      </Col>
      <Divider />
      <Row sm padding justifyBetween>
        <Text xs tertiary>6 invoices in 2026</Text>
        <Text xs tertiary tabularNums>Total paid $527.40</Text>
      </Row>
    </Card>
  );
}
