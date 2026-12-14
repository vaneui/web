import { Avatar, Card, Col, Divider, IconButton, Row, Text, Title, type CardProps } from "@vaneui/ui";
import { MailIcon, Svg, face } from "./_shared";

const ProfileIcon = () => <Svg><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7" /></Svg>;

export type Member = { name: string; role: string; file: string; bio: string; city: string; email: string };

export const team: Member[] = [
  { name: "Kenji Sato", role: "Co-founder, CEO", file: "kenji-sato", city: "Lisbon", email: "kenji@fieldnote.app",
    bio: "Ran revenue reporting at two subscription companies and got tired of rebuilding it every month." },
  { name: "Mei Chen", role: "Co-founder, CTO", file: "mei-chen", city: "Lisbon", email: "mei@fieldnote.app",
    bio: "Built the billing sync that rebuilds every month of history on the first day." },
  { name: "Elena Petrova", role: "Head of design", file: "elena-petrova", city: "Porto", email: "elena@fieldnote.app",
    bio: "Makes the charts readable on a phone in a board meeting." },
  { name: "Tomas Novak", role: "Data engineer", file: "tomas-novak", city: "Porto", email: "tomas@fieldnote.app",
    bio: "Keeps refunds, credits and currency changes from bending the numbers." },
  { name: "Sofia Rossi", role: "Customer success lead", file: "sofia-rossi", city: "Lisbon", email: "sofia@fieldnote.app",
    bio: "Has set up Fieldnote with more than 400 finance teams, usually in one call." },
  { name: "Priya Shah", role: "Head of research", file: "priya-shah", city: "Lisbon", email: "priya@fieldnote.app",
    bio: "Writes our yearly report on how subscription companies grow." },
  { name: "Omar Haddad", role: "Engineer, alerts", file: "omar-haddad", city: "Porto", email: "omar@fieldnote.app",
    bio: "Decides which account is at risk, and makes sure you hear it first." },
  { name: "Noah Becker", role: "Product manager", file: "noah-becker", city: "Lisbon", email: "noah@fieldnote.app",
    bio: "Shipped forecasts, and reads every piece of feedback that comes in." },
];

/** One person: photo, name, role, a line about their work, the city they work from and two links */
export function TeamMember({ member = team[1], ...props }: { member?: Member } & CardProps) {
  const m = member;
  return (
    <Card tag="article" itemsCenter textCenter {...props}>
      <Avatar xl src={face(m.file)} name={m.name} alt="" />
      <Col xs noGap itemsCenter>
        <Title tag="h3">{m.name}</Title>
        <Text sm accent>{m.role}</Text>
      </Col>
      <Col noGap flex1>
        <Text sm secondary textCenter>{m.bio}</Text>
      </Col>
      <Divider />
      <Row justifyBetween wFull>
        <Text xs tertiary>{m.city}</Text>
        <Row xs>
          <IconButton xs ghost secondary href={`mailto:${m.email}`} aria-label={`Email ${m.name}`}><MailIcon /></IconButton>
          <IconButton xs ghost secondary href={`/team/${m.file}`} aria-label={`${m.name}'s profile`}><ProfileIcon /></IconButton>
        </Row>
      </Row>
    </Card>
  );
}
