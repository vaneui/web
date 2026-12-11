import { Avatar, Badge, Button, Col, IconButton, Progress, Row, Text, Title } from "@vaneui/ui";
import { ConversationList, conversations } from "./conversation-list";
import { MessageThread } from "./message-thread";
import { Svg, face } from "./_shared";

export function Inbox({ selectedId }: { selectedId?: string }) {
  const selected = conversations.find((c) => c.id === selectedId);
  return (
    <Row noGap itemsStretch className="min-h-dvh">
      {/* The list */}
      <ConversationList selectedId={selectedId} tabletHide={!!selected} />

      {/* The open conversation */}
      <Col tag="main" flex1 minW0 noGap tabletHide={!selected}>
        {selected ? (
          <>
            <Row padding justifyBetween borderB flexWrap className="min-h-16">
              <Row sm minW0>
                <IconButton href="/support" tabletShow ghost secondary aria-label="Back to conversations"><Svg><path d="m15 18-6-6 6-6" /></Svg></IconButton>
                <Col noGap minW0>
                  <Title tag="h2" truncate>{selected.subject}</Title>
                  <Text xs tertiary>{selected.name}, {selected.company}. Opened today at 9:12</Text>
                </Col>
              </Row>
              <Row sm>
                <Avatar xs src={face("sofia-rossi")} name="Sofia Rossi" mobileHide />
                <Button secondary mobileHide><Svg size={15}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></Svg> Snooze</Button>
                <Button filled><Svg size={15}><path d="m5 12 5 5 9-10" /></Svg> Close</Button>
              </Row>
            </Row>
            <Row noGap itemsStretch flex1>
              <MessageThread to={selected.name.split(" ")[0]} />

              {/* The customer, from 1280px */}
              <Col tag="aside" aria-label="Customer" lg padding gapMd noShrink borderL desktopHide className="w-72">
                <Col sm itemsCenter textCenter>
                  <Avatar xl src={face(selected.avatar)} name={selected.name} />
                  <Col noGap itemsCenter>
                    <Text fontMedium>{selected.name}</Text>
                    <Text sm secondary>VP Finance, {selected.company}</Text>
                  </Col>
                </Col>
                <Col noGap divided tabularNums>
                  <Row justifyBetween sm paddingY><Text sm secondary>Plan</Text><Badge accent>Enterprise</Badge></Row>
                  <Row justifyBetween sm paddingY><Text sm secondary>Recurring revenue</Text><Text sm fontMedium>$4,800</Text></Row>
                  <Row justifyBetween sm paddingY><Text sm secondary>Customer since</Text><Text sm>Mar 2024</Text></Row>
                  <Col sm paddingY>
                    <Row justifyBetween><Text sm secondary>Health</Text><Text sm fontMedium>92</Text></Row>
                    <Progress xs success value={92} aria-label="Health score" />
                  </Col>
                </Col>
                <Col sm>
                  <Text xs tertiary fontMedium>Earlier conversations</Text>
                  <Col xs noGap>
                    <Text sm>Invite the finance team</Text>
                    <Text xs tertiary>Closed Nov 18</Text>
                  </Col>
                  <Col xs noGap>
                    <Text sm>Annual invoice with a PO number</Text>
                    <Text xs tertiary>Closed Oct 2</Text>
                  </Col>
                </Col>
              </Col>
            </Row>
          </>
        ) : (
          <Col lg padding flex1 itemsCenter justifyCenter textCenter>
            <Text secondary>Pick a conversation to read it.</Text>
          </Col>
        )}
      </Col>
    </Row>
  );
}
