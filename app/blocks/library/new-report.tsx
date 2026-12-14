import { useRef, useState } from "react";
import type { ReactNode } from "react";
import { Button, Card, Col, Field, Modal, ModalBody, ModalCloseButton, ModalFooter, ModalHeader, Radio, Text, Title } from "@vaneui/ui";
import { Svg } from "./_shared";

const templates: { id: string; name: string; text: string; icon: ReactNode }[] = [
  { id: "blank", name: "Blank", text: "An empty page to add charts and tables to.", icon: <path d="M6 3h9l4 4v14H6zM14 3v5h5" /> },
  { id: "board", name: "Board pack", text: "MRR, churn, cohorts and the forecast, one page each.", icon: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /> },
  { id: "churn", name: "Churn review", text: "Accounts that left or shrank, with the reasons they gave.", icon: <path d="m3 7 6 6 4-4 8 8M15 17h6v-6" /> },
];

/** Starts a report: a name, a template as radio cards and an optional email schedule */
export function NewReportDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  // The dialog opens on the name field, so typing starts at once
  const nameField = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("December board pack");
  const [template, setTemplate] = useState("board");

  return (
    <Modal lg open={open} onClose={onClose} initialFocus={nameField}>
      <ModalHeader>
        <Col xs noGap>
          <Title>New report</Title>
          <Text sm secondary>Reports read the same numbers as the dashboard, as of the day you open them.</Text>
        </Col>
        <ModalCloseButton />
      </ModalHeader>
      <ModalBody>
        <Field ref={nameField} md type="text" label="Name" value={name} onChange={(e) => setName(e.target.value)} required />
        <Col tag="fieldset" sm>
          <Text tag="legend" sm fontMedium marginB>Start from</Text>
          <Col sm>
            {templates.map((t) => (
              <Card key={t.id} tag="label" sm row itemsCenter cursorPointer
                    className="has-checked:outline-2 has-checked:-outline-offset-1 has-checked:outline-[color:var(--seed-accent,var(--color-bg-filled-accent))]">
                <Col accent rounded itemsCenter justifyCenter noShrink className="size-9"><Svg>{t.icon}</Svg></Col>
                <Col xs noGap flex1 minW0>
                  <Text sm fontMedium>{t.name}</Text>
                  <Text sm secondary>{t.text}</Text>
                </Col>
                {/* The Col centres the radio's box on the row */}
                <Col><Radio name="template" value={t.id} checked={template === t.id} onChange={() => setTemplate(t.id)} /></Col>
              </Card>
            ))}
          </Col>
        </Col>
        <Field md select label="Email it" description="To everyone who can view the report, at 8:00 in their time zone." defaultValue="monday">
          <option value="off">Don&apos;t email</option>
          <option value="monday">Every Monday</option>
          <option value="month">On the 1st of each month</option>
        </Field>
      </ModalBody>
      <ModalFooter>
        <Button type="button" secondary onClick={onClose}>Cancel</Button>
        <Button type="button" filled disabled={name.trim() === ""} onClick={onClose}>Create report</Button>
      </ModalFooter>
    </Modal>
  );
}

/** The dialog over its page: open when the page loads, and the button opens it again */
export function NewReport() {
  const [open, setOpen] = useState(true);
  return (
    <>
      <Button filled onClick={() => setOpen(true)}>New report</Button>
      <NewReportDialog open={open} onClose={() => setOpen(false)} />
    </>
  );
}
