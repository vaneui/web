import { useRef, useState } from "react";
import { Button, Col, List, ListItem, Modal, ModalBody, ModalFooter, ModalHeader, Text, Title } from "@vaneui/ui";

const changes = ["Time zone: Lisbon (UTC+0), was Madrid", "Currency: euro, was US dollar", "About: two new sentences"];

/**
 * Asks before leaving a form with unsaved changes. An alert dialog: no close button and no
 * closing on a click outside, so the choice is made with one of the two buttons (or Escape, which keeps editing).
 */
export function UnsavedChangesDialog({ open, onKeep, onDiscard }: { open: boolean; onKeep: () => void; onDiscard: () => void }) {
  // The dialog opens on Keep editing, the choice that loses nothing
  const keepButton = useRef<HTMLButtonElement>(null);
  return (
    <Modal role="alertdialog" open={open} onClose={onKeep} closeOnOverlayClick={false} initialFocus={keepButton}>
      <ModalHeader>
        <Title>Leave without saving?</Title>
      </ModalHeader>
      <ModalBody>
        <Col xs>
          <Text sm secondary>You changed {changes.length} things on your profile:</Text>
          <List sm>
            {changes.map((c) => <ListItem key={c}>{c}</ListItem>)}
          </List>
        </Col>
      </ModalBody>
      <ModalFooter>
        <Button ref={keepButton} type="button" secondary onClick={onKeep}>Keep editing</Button>
        <Button type="button" danger filled onClick={onDiscard}>Discard changes</Button>
      </ModalFooter>
    </Modal>
  );
}

/** The dialog over its page: open when the page loads, and the button opens it again */
export function UnsavedChanges() {
  const [open, setOpen] = useState(true);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Back to settings</Button>
      <UnsavedChangesDialog open={open} onKeep={() => setOpen(false)} onDiscard={() => setOpen(false)} />
    </>
  );
}
