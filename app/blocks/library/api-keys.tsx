import { useState } from "react";
import { Alert, Badge, Button, Card, Code, Col, Divider, IconButton, Menu, MenuItem, Row, Text, Title, type CardProps } from "@vaneui/ui";
import { MoreIcon, PlusIcon, Svg } from "./_shared";

type Key = { id: string; name: string; prefix: string; scope: "Read" | "Read and write"; created: string; used: string; stale?: boolean };

const initial: Key[] = [
  { id: "k1", name: "Warehouse sync", prefix: "fn_live_4f8a", scope: "Read", created: "Oct 2, 2026", used: "2 minutes ago" },
  { id: "k2", name: "Board deck script", prefix: "fn_live_9c21", scope: "Read", created: "Aug 14, 2026", used: "Dec 1" },
  { id: "k3", name: "Plan sync from CRM", prefix: "fn_live_d03e", scope: "Read and write", created: "Jun 9, 2026", used: "Yesterday" },
  { id: "k4", name: "Old staging key", prefix: "fn_test_1b07", scope: "Read", created: "Mar 3, 2026", used: "Never", stale: true },
];

const CopyIcon = () => <Svg size={14}><rect x="9" y="9" width="12" height="12" rx="2" /><path d="M5 15V5a2 2 0 0 1 2-2h10" /></Svg>;
const KeyIcon = () => <Svg><circle cx="8" cy="15" r="4" /><path d="m11 12 9-9M17 6l3 3M14 9l2 2" /></Svg>;

/** API keys in a settings card: name, masked key, access and last use per key, a menu to roll or revoke, and a new key shown once */
export function ApiKeys(props: CardProps) {
  const [keys, setKeys] = useState(initial);
  const [fresh, setFresh] = useState<string | null>(null);

  const create = () => {
    setKeys((k) => [{ id: "k5", name: "New key", prefix: "fn_live_7e5b", scope: "Read", created: "Today", used: "Never" }, ...k]);
    setFresh("fn_live_7e5b2c91d4a8f06e13b7");
  };

  return (
    <Card lg {...props}>
      <Row justifyBetween itemsStart flexWrap>
        <Col xs noGap flex1 className="min-w-56">
          <Title tag="h2">API keys</Title>
          <Text sm secondary>Keys let scripts and tools read your Fieldnote data. Treat them like passwords.</Text>
        </Col>
        <Button filled noShrink onClick={create} disabled={fresh !== null}><PlusIcon /> Create key</Button>
      </Row>

      {fresh ? (
        <Alert success>
          <Col sm minW0>
            <Text fontSemibold>Copy your new key now</Text>
            <Text>You will not see it again. Store it in your password manager or your secrets store.</Text>
            <Row sm>
              <Code className="min-w-0 truncate">{fresh}</Code>
              <IconButton xs success aria-label="Copy the new key" onClick={() => navigator.clipboard?.writeText(fresh)}><CopyIcon /></IconButton>
            </Row>
          </Col>
        </Alert>
      ) : null}

      <Col tag="ul" noGap divided>
        {keys.map((k) => (
          <Row tag="li" key={k.id} paddingY justifyBetween itemsStart>
            <Row sm itemsStart minW0>
              <Col secondary rounded border itemsCenter justifyCenter noShrink className="size-9"><KeyIcon /></Col>
              <Col xs minW0>
                <Row xs flexWrap>
                  <Text sm fontMedium>{k.name}</Text>
                  <Badge accent={k.scope !== "Read"}>{k.scope}</Badge>
                </Row>
                <Code className="w-fit">{k.prefix}&hellip;</Code>
                <Text xs secondary={!k.stale} warning={k.stale}>
                  Created {k.created}. {k.used === "Never" ? "Never used" : `Last used ${k.used}`}.{k.stale ? " Unused for 90 days." : ""}
                </Text>
              </Col>
            </Row>
            <Menu trigger={<IconButton xs ghost secondary aria-label={`Actions for ${k.name}`}><MoreIcon /></IconButton>}>
              <MenuItem>Rename</MenuItem>
              <MenuItem>Roll key</MenuItem>
              <Divider />
              <MenuItem danger onClick={() => setKeys((all) => all.filter((x) => x.id !== k.id))}>Revoke</MenuItem>
            </Menu>
          </Row>
        ))}
      </Col>
    </Card>
  );
}
