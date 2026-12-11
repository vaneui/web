import { Avatar, Badge, Card, Col, Divider, Row, Stack, Text } from "@vaneui/ui";
import { ReplyBox } from "./reply-box";
import { Svg, face } from "./_shared";

const FileIcon = () => <Svg><path d="M7 3h7l5 5v13H7z" /><path d="M14 3v5h5" /></Svg>;

type Message =
  | { kind: "customer" | "team"; who: string; avatar: string; time: string; text: string; file?: string }
  | { kind: "note"; who: string; avatar: string; time: string; text: string }
  | { kind: "event"; text: string };

const thread: Message[] = [
  { kind: "customer", who: "Maya Okafor", avatar: "maya-okafor", time: "9:12", text: "Hi team, the December board pack still shows November's churn rate, 2.3%, while the dashboard says 1.9%. Which one is right? I present to our board on Friday.", file: "board-pack-december.pdf, 2.4 MB" },
  { kind: "event", text: "Sofia Rossi took this conversation, 9:20" },
  { kind: "note", who: "Kenji Sato", avatar: "kenji-sato", time: "9:24", text: "Board packs keep the numbers from the day they were made. Making it again picks up the closed month." },
  { kind: "team", who: "Sofia Rossi", avatar: "sofia-rossi", time: "9:31", text: "Hi Maya, the dashboard is right: churn was 1.9% in December. The pack kept the numbers from Dec 1, when it was made. I made it again for you, the new file is attached.", file: "board-pack-december-v2.pdf, 2.5 MB" },
  { kind: "customer", who: "Maya Okafor", avatar: "maya-okafor", time: "9:40", text: "Perfect, thank you! Can we make it refresh on its own before each board meeting?" },
];

function Attachment({ file }: { file: string }) {
  const [name, size] = file.split(", ");
  return (
    <Card sm noShrink wFit href={`/files/${name}`}>
      <Row sm>
        <Text tag="span" inheritSize danger><FileIcon /></Text>
        <Col noGap>
          <Text sm fontMedium primary>{name}</Text>
          <Text xs tertiary>{size}</Text>
        </Col>
      </Row>
    </Card>
  );
}

function Bubble({ m }: { m: Message }) {
  if (m.kind === "event") {
    return (
      <Row sm justifyCenter>
        <Divider className="flex-1" />
        <Text xs tertiary whitespaceNowrap>{m.text}</Text>
        <Divider className="flex-1" />
      </Row>
    );
  }
  return (
    <Row itemsStart>
      <Avatar sm src={face(m.avatar)} name={m.who} />
      <Col sm flex1 minW0>
        <Row xs>
          <Text sm fontMedium>{m.who}</Text>
          {m.kind === "note" ? <Badge xs warning>Internal note</Badge> : null}
          {m.kind === "team" ? <Badge xs>Fieldnote</Badge> : null}
          <Text xs tertiary>{m.time}</Text>
        </Row>
        <Card sm warning={m.kind === "note"} accent={m.kind === "team"} className="max-w-xl">
          <Text sm primary>{m.text}</Text>
        </Card>
        {"file" in m && m.file ? <Attachment file={m.file} /> : null}
      </Col>
    </Row>
  );
}

/** A support conversation: customer and team messages, an internal note, an event line, attachments and the reply box */
export function MessageThread({ to = "Maya" }: { to?: string }) {
  return (
    <Stack lg flex1 minW0 flexNoWrap>
      <Col lg flex1>
        {thread.map((m, i) => <Bubble key={i} m={m} />)}
      </Col>
      <ReplyBox to={to} />
    </Stack>
  );
}
