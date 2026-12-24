import { Col, Container, IconButton, Row, Section, Select, Text, Tooltip } from "@vaneui/ui";
import { Plus, RotateCcwClock } from "lucide-react";
import { Logo } from "./_shared";
import { ChatThread } from "./chat-thread";
import { PromptBox } from "./prompt-box";


export function AiChat() {
  return (
    <Col noGap minHDvh>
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
          <Tooltip content="Past chats"><IconButton ghost secondary aria-label="Past chats"><RotateCcwClock size={16} /></IconButton></Tooltip>
          <Tooltip content="New chat"><IconButton ghost secondary aria-label="New chat"><Plus size={16} /></IconButton></Tooltip>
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
