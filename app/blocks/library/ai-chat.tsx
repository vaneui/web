import { Col, Container, IconButton, Row, Section, Select, Text, Tooltip } from "@vaneui/ui";
import { Logo, Svg } from "./_shared";
import { ChatThread } from "./chat-thread";
import { PromptBox } from "./prompt-box";

const PlusIcon = () => <Svg><path d="M12 5v14M5 12h14" /></Svg>;
const HistoryIcon = () => <Svg><path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l3 2" /></Svg>;

export function AiChat() {
  return (
    <Col noGap className="min-h-dvh">
      <Row tag="header" justifyBetween borderB padding>
        <Row sm>
          <Logo />
          <Text fontSemibold>Ask Fieldnote</Text>
          <Select xs aria-label="Workspace" defaultValue="growth" autosize mobileHide>
            <option value="growth">Growth team</option>
            <option value="finance">Finance</option>
          </Select>
        </Row>
        <Row xs>
          <Tooltip content="Past chats"><IconButton ghost secondary aria-label="Past chats"><HistoryIcon /></IconButton></Tooltip>
          <Tooltip content="New chat"><IconButton ghost secondary aria-label="New chat"><PlusIcon /></IconButton></Tooltip>
        </Row>
      </Row>

      <ChatThread flex1 />

      {/* The prompt box stays at the bottom of the screen */}
      <Section sm sticky primary className="bottom-0">
        <Container>
          <PromptBox wFull className="max-w-3xl" />
        </Container>
      </Section>
    </Col>
  );
}
