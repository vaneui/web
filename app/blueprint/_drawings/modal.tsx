import { Button, Modal, ModalBody, ModalCloseButton, ModalFooter, ModalHeader, Text, Title } from '@vaneui/ui';
import { stillOf } from '../StillDrawing';

// Drawn open in place: kept mounted while closed, it opens nothing, and blueprint.css shows it, without its scrim.
export default stillOf(
  <Modal keepMounted portal={false} overlayProps={{ relative: true, transparent: true }} aria-label="Delete file">
    <ModalHeader><Title>Delete file?</Title><ModalCloseButton aria-label="Close"/></ModalHeader>
    <ModalBody><Text>It cannot be undone.</Text></ModalBody>
    <ModalFooter><Button>Cancel</Button><Button danger filled>Delete</Button></ModalFooter>
  </Modal>
);
