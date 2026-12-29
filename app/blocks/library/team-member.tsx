import { Avatar, Card, Col, Divider, IconButton, Row, Text, Title, type CardProps } from "@vaneui/ui";
import { Mail, User } from "lucide-react";
import { face } from "./_shared";

export type Member = { name: string; role: string; bio: string; city: string; email: string };

export const team: Member[] = [
  { name: "Kenji Sato", role: "Co-founder, CEO", city: "Lisbon", email: "kenji@fieldnote.app",
    bio: "Ran revenue reporting at two subscription companies and got tired of rebuilding it every month." },
  { name: "Mei Chen", role: "Co-founder, CTO", city: "Lisbon", email: "mei@fieldnote.app",
    bio: "Built the billing sync that rebuilds every month of history on the first day." },
  { name: "Elena Petrova", role: "Head of design", city: "Porto", email: "elena@fieldnote.app",
    bio: "Makes the charts readable on a phone in a board meeting." },
  { name: "Tomas Novak", role: "Data engineer", city: "Porto", email: "tomas@fieldnote.app",
    bio: "Keeps refunds, credits and currency changes from bending the numbers." },
  { name: "Sofia Rossi", role: "Customer success lead", city: "Lisbon", email: "sofia@fieldnote.app",
    bio: "Has set up Fieldnote with more than 400 finance teams, usually in one call." },
  { name: "Priya Shah", role: "Head of research", city: "Lisbon", email: "priya@fieldnote.app",
    bio: "Writes our yearly report on how subscription companies grow." },
  { name: "Omar Haddad", role: "Engineer, alerts", city: "Porto", email: "omar@fieldnote.app",
    bio: "Decides which account is at risk, and makes sure you hear it first." },
  { name: "Noah Becker", role: "Product manager", city: "Lisbon", email: "noah@fieldnote.app",
    bio: "Shipped forecasts, and reads every piece of feedback that comes in." },
];

/** One person: photo, name, role, a line about their work, the city they work from and two links */
export function TeamMember({ member = team[1], ...props }: { member?: Member } & CardProps) {
  const m = member;
  return (
    <Card as="article" itemsCenter {...props}>
      <Avatar xl src={face(m.name)} name={m.name} alt="" />
      <Col xs noGap itemsCenter>
        <Title as="h3" textCenter>{m.name}</Title>
        <Text sm accent textCenter>{m.role}</Text>
      </Col>
      <Col noGap flex1>
        <Text sm secondary textCenter>{m.bio}</Text>
      </Col>
      <Divider />
      <Row justifyBetween wFull>
        <Text xs tertiary>{m.city}</Text>
        <Row xs>
          <IconButton xs ghost secondary href={`mailto:${m.email}`} aria-label={`Email ${m.name}`}><Mail size={16} /></IconButton>
          <IconButton xs ghost secondary href={`/team/${m.name.toLowerCase().replace(" ", "-")}`} aria-label={`${m.name}'s profile`}><User size={16} /></IconButton>
        </Row>
      </Row>
    </Card>
  );
}
