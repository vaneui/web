import { useState } from "react";
import { Badge, Button, Card, Col, Divider, Link, Modal, ModalBody, ModalCloseButton, ModalFooter, ModalHeader, Row,
  SegmentedControl, SegmentedControlItem, Text, Title } from "@vaneui/ui";
import { Svg } from "./_shared";

// Growth is $124 a month and Scale $332; 16 of December's 31 days are left
const gains = ["Up to $5M in monthly revenue", "Several companies and currencies", "Sync to your data warehouse", "Single sign-on and an audit log", "Answers within 4 hours"];
const prices = {
  monthly: { label: "Scale, rest of December", price: 171.35, then: "Then $332 on the 1st of each month." },
  yearly: { label: "Scale, one year", price: 3320, then: "Renews on Dec 14, 2027 at $3,320. Two months free." },
};
const credit = 64;
const usd = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD" });
type Cycle = keyof typeof prices;

const CheckIcon = () => <Svg size={14}><path d="M20 6 9 17l-5-5" /></Svg>;

/** Upgrades the plan: what Scale adds, monthly or yearly, the prorated total and the card it is charged to */
export function UpgradePlanDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [cycle, setCycle] = useState<Cycle>("monthly");
  const [paying, setPaying] = useState(false);
  const due = prices[cycle].price - credit;

  const pay = () => {
    setPaying(true);
    setTimeout(() => { setPaying(false); onClose(); }, 1500);
  };

  return (
    <Modal lg open={open} onClose={onClose}>
      <ModalHeader>
        <Col xs noGap>
          <Title>Upgrade to Scale</Title>
          <Text sm secondary>Your history and reports stay as they are. The new limits apply at once.</Text>
        </Col>
        <ModalCloseButton />
      </ModalHeader>
      <ModalBody>
        <SegmentedControl wFull aria-label="Billing cycle" value={cycle} onChange={(e) => setCycle(e.target.value as Cycle)}>
          <SegmentedControlItem value="monthly">Monthly</SegmentedControlItem>
          <SegmentedControlItem value="yearly">Yearly <Badge xs success>2 months free</Badge></SegmentedControlItem>
        </SegmentedControl>

        <Card sm accent>
          <Text sm fontMedium primary>What Scale adds to Growth</Text>
          <Col tag="ul" xs>
            {gains.map((g) => (
              <Row key={g} tag="li" xs>
                <Text tag="span" sm accent><CheckIcon /></Text>
                <Text tag="span" sm primary>{g}</Text>
              </Row>
            ))}
          </Col>
        </Card>

        <Col sm tabularNums>
          <Row justifyBetween>
            <Text sm secondary>{prices[cycle].label}</Text>
            <Text sm>{usd(prices[cycle].price)}</Text>
          </Row>
          <Row justifyBetween>
            <Text sm secondary>Credit for unused Growth days</Text>
            <Text sm success>&minus;{usd(credit)}</Text>
          </Row>
          <Divider />
          <Row justifyBetween itemsBaseline>
            <Text fontMedium>Due today</Text>
            <Text lg fontSemibold>{usd(due)}</Text>
          </Row>
          <Text xs secondary>{prices[cycle].then} Cancel any time under Billing.</Text>
        </Col>

        <Row sm secondary padding rounded justifyBetween>
          <Row sm>
            <Svg size={18}><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20" /></Svg>
            <Text sm primary>Visa ending 4242, expires 08/28</Text>
          </Row>
          <Link sm href="/billing/payment">Change</Link>
        </Row>
      </ModalBody>
      <ModalFooter>
        <Button type="button" secondary onClick={onClose}>Cancel</Button>
        <Button type="button" filled disabled={paying} onClick={pay}>{paying ? "Paying..." : `Pay ${usd(due)} and upgrade`}</Button>
      </ModalFooter>
    </Modal>
  );
}

/** The dialog over its page: open when the page loads, and the button opens it again */
export function UpgradePlan() {
  const [open, setOpen] = useState(true);
  return (
    <>
      <Button filled onClick={() => setOpen(true)}>Upgrade to Scale</Button>
      <UpgradePlanDialog open={open} onClose={() => setOpen(false)} />
    </>
  );
}
