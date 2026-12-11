import { Avatar, Card, Col, Row, Text } from "@vaneui/ui";
import { ACCENT, Svg, face } from "./_shared";

const inbox = [
  { who: "Maya Okafor", avatar: "maya-okafor", text: "commented on Q4 churn review", quote: "Can we split this by plan before Friday's board call?", time: "12 min", unread: true },
  { who: "Payment failed", icon: <path d="M12 8v5M12 16v.01M10.3 3.9 2 18a2 2 0 0 0 1.7 3h16.6a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />, tone: "danger", text: "Orbital Freight, $1,900 of MRR at risk", time: "1 h", unread: true },
  { who: "Kenji Sato", avatar: "kenji-sato", text: "shared Board pack, December with you", time: "3 h" },
  { who: "Upgrade", icon: <path d="m3 17 6-6 4 4 8-8M15 7h6v6" />, tone: "success", text: "Brightwave moved to Business, +$700 MRR", time: "Yesterday" },
  { who: "Weekly summary", icon: <path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6" />, tone: "accent", text: "is ready: MRR up 3.0%, churn down 0.4 pts", time: "Mon" },
] as const;

/** Notifications in one card: people and event icons, a quoted comment, the time and an unread dot */
export function NotificationListCard() {
  return (
    <Card noPadding>
      <Col noGap divided>
        {inbox.map((n) => (
          <Row key={n.text} sm padding itemsStart>
            {"avatar" in n ? (
              <Avatar sm src={face(n.avatar)} name={n.who} />
            ) : (
              <Col danger={n.tone === "danger"} success={n.tone === "success"} accent={n.tone === "accent"} noGap noShrink itemsCenter justifyCenter pill className="size-8">
                <Svg>{n.icon}</Svg>
              </Col>
            )}
            <Col xs noGap flex1 minW0>
              <Text sm><Text tag="span" inheritSize fontMedium>{n.who}</Text> {n.text}</Text>
              {"quote" in n ? <Text sm secondary>&ldquo;{n.quote}&rdquo;</Text> : null}
            </Col>
            <Row xs noShrink>
              <Text xs tertiary whitespaceNowrap>{n.time}</Text>
              {"unread" in n ? <svg width="8" height="8" role="img" aria-label="Unread"><circle cx="4" cy="4" r="4" style={{ fill: ACCENT }} /></svg> : null}
            </Row>
          </Row>
        ))}
      </Col>
    </Card>
  );
}
