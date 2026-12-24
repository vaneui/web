import type { ReactNode } from "react";
import { Avatar, AvatarGroup, Badge, Button, Card, Col, Divider, Input, Row, Text, type CardProps } from "@vaneui/ui";
import { ArrowRight, CircleMinus, CreditCardX, FileText, type LucideIcon, TrendingUp, UserPlus } from "lucide-react";
import { face } from "./_shared";

type Tone = "success" | "danger" | "accent" | "warning" | "secondary";

// The mark on the timeline: a person, or an event icon on a soft tint of its tone
function Mark({ avatar, name, icon: EventIcon, tone }: { avatar?: string; name?: string; icon?: LucideIcon; tone?: Tone }) {
  if (avatar) return <Avatar src={face(avatar)} name={name} alt="" />;
  return (
    <Col noGap noShrink itemsCenter justifyCenter pill className="size-8" success={tone === "success"} danger={tone === "danger"} accent={tone === "accent"} warning={tone === "warning"} secondary={tone === "secondary"}>
      {EventIcon ? <EventIcon size={15} /> : null}
    </Col>
  );
}

function Item({ mark, time, last = false, extra, children }: { mark: ReactNode; time: string; last?: boolean; extra?: ReactNode; children: ReactNode }) {
  return (
    <Row tag="li" itemsStretch>
      <Col noGap itemsCenter noShrink>
        {mark}
        {last ? null : <Divider vertical flex1 className="my-1" />}
      </Col>
      <Col lg gapSm flex1 minW0 marginB={!last}>
        <Row justifyBetween className="min-h-8">
          <Text sm>{children}</Text>
          <Text xs tertiary whitespaceNowrap>{time}</Text>
        </Row>
        {extra}
      </Col>
    </Row>
  );
}

// Text for names and objects in an event line
const B = ({ children }: { children: ReactNode }) => <Text tag="span" inheritSize fontMedium>{children}</Text>;

/** A comment box over a timeline grouped by day: people and event icons, a quoted comment, a plan change and a failed payment */
export function ActivityTimelineCard(props: CardProps) {
  return (
    <Card lg {...props}>
      <Row sm>
        <Avatar sm src={face("ana-diaz")} name="Ana Diaz" alt="" />
        <Input aria-label="Add a comment" placeholder="Add a comment or mention someone with @" flex1 />
        <Button filled>Post</Button>
      </Row>

      <Col sm>
        <Text xs tertiary fontMedium>Today</Text>
        <Col tag="ol" noGap>
          <Item mark={<Mark avatar="maya-okafor" name="Maya Okafor" />} time="9:12" extra={
            <Card sm secondary>
              <Text sm primary>Can we split this by plan before Friday&apos;s board call? The board asks about Enterprise first.</Text>
            </Card>
          }>
            <B>Maya Okafor</B> commented on <B>Q4 churn review</B>
          </Item>
          <Item mark={<Mark icon={TrendingUp} tone="success" />} time="8:40" extra={
            <Row xs tabularNums>
              <Badge>Pro</Badge>
              <Text tag="span" tertiary inheritSize><ArrowRight size={14} /></Text>
              <Badge accent>Business</Badge>
              <Text xs success fontMedium>+$700 MRR</Text>
            </Row>
          }>
            <B>Brightwave</B> moved from Pro to Business
          </Item>
          <Item mark={<Mark icon={CreditCardX} tone="danger" />} time="7:55" extra={
            <Row sm flexWrap>
              <Button secondary>Email Lucía</Button>
              <Button ghost secondary>Open customer</Button>
            </Row>
          }>
            Payment of <B>$1,900</B> failed for <B>Orbital Freight</B>. The next try is on Dec 12.
          </Item>
          <Item mark={<Mark avatar="kenji-sato" name="Kenji Sato" />} time="7:30" last>
            <B>Kenji Sato</B> shared <B>Board pack, December</B> with Maya Okafor and 2 others
          </Item>
        </Col>
      </Col>

      <Col sm>
        <Text xs tertiary fontMedium>Yesterday</Text>
        <Col tag="ol" noGap>
          <Item mark={<Mark icon={UserPlus} tone="accent" />} time="16:20" extra={
            <Row sm>
              <AvatarGroup xs aria-label="New customers">
                <Avatar src={face("mei-chen")} name="Mei Chen" />
                <Avatar src={face("tomas-novak")} name="Tomas Novak" />
                <Avatar name="Quarry Supply" />
              </AvatarGroup>
              <Text xs secondary tabularNums>$3,420 new MRR</Text>
            </Row>
          }>
            <B>3 new customers</B>: Tidewell, Northpeak Analytics and Quarry Supply
          </Item>
          <Item mark={<Mark avatar="sofia-rossi" name="Sofia Rossi" />} time="14:05">
            <B>Sofia Rossi</B> closed the conversation <B>Card declined on renewal</B>
          </Item>
          <Item mark={<Mark icon={FileText} tone="secondary" />} time="8:00" last>
            The <B>weekly summary</B> went to 8 members
          </Item>
        </Col>
      </Col>

      <Col sm>
        <Text xs tertiary fontMedium>Monday, Dec 8</Text>
        <Col tag="ol" noGap>
          <Item mark={<Mark icon={CircleMinus} tone="warning" />} time="11:30" last>
            <B>Lumen Studio</B> will cancel at the end of the term, <B>-$1,250 MRR</B> from Jan 1
          </Item>
        </Col>
      </Col>

      <Button secondary>Show older activity</Button>
    </Card>
  );
}
