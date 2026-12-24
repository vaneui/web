import { useState } from "react";
import { Avatar, Badge, Button, Card, Checkbox, Col, Label, Progress, Row, Text, Title, type CardProps } from "@vaneui/ui";
import { Plus } from "lucide-react";
import { face } from "./_shared";

type Task = { id: string; account: string; reason: string; tone: "danger" | "warning" | "info"; due: string; owner: [string, string]; done?: boolean };

const initial: Task[] = [
  { id: "t1", account: "Orbital Freight", reason: "Payment failed twice", tone: "danger", due: "Today", owner: ["Sofia Rossi", "sofia-rossi"] },
  { id: "t2", account: "Kettle & Co", reason: "Seats down 30%", tone: "warning", due: "Tomorrow", owner: ["Omar Haddad", "omar-haddad"] },
  { id: "t3", account: "Halcyon Labs", reason: "Renewal in 12 days", tone: "info", due: "Thu", owner: ["Sofia Rossi", "sofia-rossi"] },
  { id: "t4", account: "Lumen Studio", reason: "Asked about Scale", tone: "info", due: "Fri", owner: ["Lee Park", "lee-park"], done: true },
  { id: "t5", account: "Tidewell", reason: "No logins in 21 days", tone: "warning", due: "Fri", owner: ["Omar Haddad", "omar-haddad"], done: true },
];

/** This week's accounts to call as a checklist: account, why, due day and owner, with a count that follows the checks */
export function OpenTasks(props: CardProps) {
  const [tasks, setTasks] = useState(initial);
  const done = tasks.filter((t) => t.done).length;
  const toggle = (id: string) => setTasks((ts) => ts.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));

  return (
    <Card {...props}>
      <Row justifyBetween>
        <Col noGap>
          <Title tag="h2">Accounts to call this week</Title>
          <Text sm secondary aria-live="polite" tabularNums>{done} of {tasks.length} done</Text>
        </Col>
        <Button secondary><Plus size={14} /> Add</Button>
      </Row>
      <Progress xs success value={(done / tasks.length) * 100} aria-label="Calls done this week" />

      <Col tag="ul" noGap divided>
        {tasks.map((t) => (
          <Row tag="li" key={t.id} sm paddingY itemsStart>
            <Label row flex1>
              <Checkbox checked={!!t.done} onChange={() => toggle(t.id)} />
              <Col xs minW0>
                <Text sm fontMedium lineThrough={t.done} secondary={t.done}>{t.account}</Text>
                <Row>
                  <Badge danger={t.tone === "danger"} warning={t.tone === "warning"} info={t.tone === "info"} dot>{t.reason}</Badge>
                </Row>
              </Col>
            </Label>
            <Row xs noShrink>
              <Text xs secondary={t.due !== "Today" || t.done} danger={t.due === "Today" && !t.done}>{t.due}</Text>
              <Avatar xs src={face(t.owner[1])} name={t.owner[0]} />
            </Row>
          </Row>
        ))}
      </Col>
    </Card>
  );
}
