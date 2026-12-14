import { useState } from "react";
import { Avatar, Button, Checkbox, Col, Field, Label, Modal, ModalBody, ModalCloseButton, ModalFooter, ModalHeader,
  SegmentedControl, SegmentedControlItem, Text, Title } from "@vaneui/ui";
import { face } from "./_shared";

const moods = ["Bad", "Okay", "Good", "Great"];

/** Collects feedback: how it is going, what to change, a screenshot and a reply, then a thank-you from the team */
export function SendFeedbackDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [mood, setMood] = useState("");
  const [text, setText] = useState("");
  const [sent, setSent] = useState(false);
  const close = () => { setSent(false); setMood(""); setText(""); onClose(); };

  return (
    <Modal lg open={open} onClose={close}>
      {sent ? (
        <ModalBody itemsCenter>
          <Avatar lg src={face("noah-becker")} name="Noah Becker" alt="" />
          <Col xs noGap itemsCenter>
            <Title>Thanks, Ana</Title>
            <Text sm secondary wFull textCenter>
              Noah on the product team reads every note. If you said we can reply, expect an email within two working days.
            </Text>
          </Col>
          <Button type="button" filled onClick={close}>Close</Button>
        </ModalBody>
      ) : (
        <>
          <ModalHeader>
            <Col xs noGap>
              <Title>Send feedback</Title>
              <Text sm secondary>It goes to the people who build Fieldnote, not to a ticket queue.</Text>
            </Col>
            <ModalCloseButton />
          </ModalHeader>
          <ModalBody>
            <Col sm>
              <Text sm fontMedium id="feedback-mood">How is Fieldnote working for you?</Text>
              <SegmentedControl wFull aria-labelledby="feedback-mood" value={mood} onChange={(e) => setMood(e.target.value)}>
                {moods.map((m) => <SegmentedControlItem key={m} value={m}>{m}</SegmentedControlItem>)}
              </SegmentedControl>
            </Col>
            <Field md textarea label="What would make it better?" rows={4} value={text} onChange={(e) => setText(e.target.value)}
                   placeholder="The report or page, what you tried and what you expected" />
            <Col sm>
              <Label row itemsCenter>
                <Checkbox defaultChecked />
                <Text tag="span" sm>Attach a screenshot of this page</Text>
              </Label>
              <Label row itemsCenter>
                <Checkbox defaultChecked />
                <Text tag="span" sm>You can email me about this at ana@fieldnote.app</Text>
              </Label>
            </Col>
          </ModalBody>
          <ModalFooter>
            <Button type="button" secondary onClick={close}>Cancel</Button>
            <Button type="button" filled disabled={mood === "" && text.trim() === ""} onClick={() => setSent(true)}>Send feedback</Button>
          </ModalFooter>
        </>
      )}
    </Modal>
  );
}

/** The dialog over its page: open when the page loads, and the button opens it again */
export function SendFeedback() {
  const [open, setOpen] = useState(true);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Send feedback</Button>
      <SendFeedbackDialog open={open} onClose={() => setOpen(false)} />
    </>
  );
}
