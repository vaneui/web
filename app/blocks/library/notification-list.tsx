import { Avatar, Card, Col, Row, Text } from "@vaneui/ui";
import { CreditCardX, FileText, TrendingUp } from "lucide-react";
import { ACCENT, face } from "./_shared";

const inbox = [
  { who: "Maya Okafor", text: "commented on Q4 churn review", quote: "Can we split this by plan before Friday's board call?", time: "12 min", unread: true },
  { who: "Payment failed", icon: CreditCardX, tone: "danger", text: "Orbital Freight, $1,900 of MRR at risk", time: "1 h", unread: true },
  { who: "Kenji Sato", text: "shared Board pack, December with you", time: "3 h" },
  { who: "Upgrade", icon: TrendingUp, tone: "success", text: "Brightwave moved to Business, +$700 MRR", time: "Yesterday" },
  { who: "Weekly summary", icon: FileText, tone: "accent", text: "is ready: MRR up 3.0%, churn down 0.4 pts", time: "Mon" },
] as const;

/** Notifications in one card: people and event icons, a quoted comment, the time and an unread dot */
export function NotificationListCard() {
  return (
    <Card noPadding>
      <Col noGap divided>
        {inbox.map((n) => (
          <Row key={n.text} sm padding itemsStart>
            {"icon" in n ? (
              <Col danger={n.tone === "danger"} success={n.tone === "success"} accent={n.tone === "accent"} noGap noShrink itemsCenter justifyCenter pill className="size-8">
                <n.icon size={16} />
              </Col>
            ) : (
              <Avatar sm src={face(n.who)} name={n.who} />
            )}
            <Row sm flex1 itemsBaseline minW0>
              <Col xs noGap flex1 minW0>
                <Text sm><Text as="span" inheritSize fontMedium>{n.who}</Text> {n.text}</Text>
                {"quote" in n ? <Text sm secondary>&ldquo;{n.quote}&rdquo;</Text> : null}
              </Col>
              <Row xs noShrink>
                <Text xs tertiary whitespaceNowrap>{n.time}</Text>
                {"unread" in n ? <svg width="8" height="8" role="img" aria-label="Unread"><circle cx="4" cy="4" r="4" style={{ fill: ACCENT }} /></svg> : null}
              </Row>
            </Row>
          </Row>
        ))}
      </Col>
    </Card>
  );
}
