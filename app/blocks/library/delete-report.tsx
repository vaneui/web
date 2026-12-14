import { useRef, useState } from "react";
import { Button, Col, Field, Modal, ModalBody, ModalCloseButton, ModalFooter, ModalHeader, Row, Text, Title } from "@vaneui/ui";
import { Svg } from "./_shared";

const report = { name: "Q4 board pack", views: 214, shares: 6, schedule: "every Monday at 8:00" };

/** Asks before a report is deleted: what goes with it, and its name typed back before the button works */
export function DeleteReportDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [typed, setTyped] = useState("");
  const matches = typed.trim() === report.name;
  const close = () => { setTyped(""); onClose(); };
  // The dialog opens on the confirm field, so the name can be typed at once
  const confirmField = useRef<HTMLInputElement>(null);

  return (
    <Modal open={open} onClose={close} initialFocus={confirmField}>
      <ModalHeader itemsStart>
        <Row itemsStart>
          <Col danger pill itemsCenter justifyCenter noShrink className="size-10">
            <Svg size={18}><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v5M14 11v5" /></Svg>
          </Col>
          <Col xs noGap>
            <Title>Delete this report?</Title>
            <Text sm secondary>{report.name} goes for everyone in Halcyon Labs. You cannot undo this.</Text>
          </Col>
        </Row>
        <ModalCloseButton />
      </ModalHeader>
      <ModalBody>
        <Col tag="ul" xs secondary padding rounded>
          <Text tag="li" sm primary>{report.shares} shared links stop working</Text>
          <Text tag="li" sm primary>The email {report.schedule} stops</Text>
          <Text tag="li" sm primary>Its {report.views} views leave the usage page</Text>
        </Col>
        <Field ref={confirmField} md type="text" label={<>Type <Text tag="span" inheritSize fontSemibold>{report.name}</Text> to confirm</>}
               value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" spellCheck={false} />
      </ModalBody>
      <ModalFooter>
        <Button type="button" secondary onClick={close}>Cancel</Button>
        <Button type="button" danger filled disabled={!matches} onClick={close}>Delete report</Button>
      </ModalFooter>
    </Modal>
  );
}

/** The dialog over its page: open when the page loads, and the button opens it again */
export function DeleteReport() {
  const [open, setOpen] = useState(true);
  return (
    <>
      <Button danger onClick={() => setOpen(true)}>Delete report</Button>
      <DeleteReportDialog open={open} onClose={() => setOpen(false)} />
    </>
  );
}
