import { Badge, Button, Card, Col, Divider, Row, Table, Tbody, Td, Text, Th, Thead, Title, Tr, type CardProps } from "@vaneui/ui";
import { Logo, Svg } from "./_shared";

const lines = [
  { item: "Growth plan, yearly", detail: "Jan 4, 2027 to Jan 3, 2028", amount: 1488 },
  { item: "Extra data sources", detail: "3 sources at $120", amount: 360 },
  { item: "Board report pack", detail: "One-off setup", amount: 250 },
];
const usd = (n: number) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const DownloadIcon = () => <Svg size={14}><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></Svg>;

/** One invoice: who sent it and to whom, line items, tax and total, its status and the actions */
export function InvoiceCard(props: CardProps) {
  const subtotal = lines.reduce((s, l) => s + l.amount, 0);
  const tax = Math.round(subtotal * 23) / 100;
  return (
    <Card lg tabularNums {...props}>
      <Row justifyBetween itemsStart>
        <Row sm>
          <Logo />
          <Col noGap>
            <Title tag="h2">Invoice INV-2026-0142</Title>
            <Text xs secondary>Issued Dec 4, 2026</Text>
          </Col>
        </Row>
        <Badge success dot>Paid</Badge>
      </Row>

      <Row itemsStart>
        <Col noGap flex1 minW0>
          <Text xs secondary>From</Text>
          <Text sm fontMedium>Fieldnote, Lda.</Text>
          <Text xs secondary>Rua da Prata 80, Lisboa</Text>
        </Col>
        <Col noGap flex1 minW0>
          <Text xs secondary>Billed to</Text>
          <Text sm fontMedium>Halcyon Labs</Text>
          <Text xs secondary>Maya Okafor, VP Finance</Text>
        </Col>
      </Row>

      <Table>
        <Thead>
          <Tr>
            <Th>Item</Th>
            <Th textRight>Amount</Th>
          </Tr>
        </Thead>
        <Tbody>
          {lines.map((l) => (
            <Tr key={l.item}>
              <Td>
                <Text sm>{l.item}</Text>
                <Text xs secondary>{l.detail}</Text>
              </Td>
              <Td><Text sm wFull textRight>{usd(l.amount)}</Text></Td>
            </Tr>
          ))}
        </Tbody>
      </Table>

      <Col xs>
        <Row justifyBetween><Text sm secondary>Subtotal</Text><Text sm>{usd(subtotal)}</Text></Row>
        <Row justifyBetween><Text sm secondary>VAT 23%</Text><Text sm>{usd(tax)}</Text></Row>
        <Divider />
        <Row justifyBetween><Text fontSemibold>Total paid</Text><Text fontSemibold>{usd(subtotal + tax)}</Text></Row>
        <Text xs secondary>Paid by card ending 4242 on Dec 4.</Text>
      </Col>

      <Row sm flexWrap>
        <Button secondary><DownloadIcon /> Download PDF</Button>
        <Button ghost secondary>Send to accounts</Button>
      </Row>
    </Card>
  );
}
