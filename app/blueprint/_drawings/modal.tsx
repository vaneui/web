import { Button, Modal, ModalBody, ModalCloseButton, ModalFooter, ModalHeader, Text, Title } from '@vaneui/ui';
import { stillOf } from '../StillDrawing';

// The dialog as it stands open, drawn in place. Kept mounted while closed, it opens nothing on the page
// (no top layer, no focus trap, no inert page); its backdrop, which hides it while closed, is shown in
// the flow of the drawing without its scrim
export default stillOf(
  <Modal keepMounted portal={false} overlayProps={{ relative: true, transparent: true, style: { display: 'flex' } }} aria-label="Delete file">
    <ModalHeader><Title>Delete file?</Title><ModalCloseButton aria-label="Close"/></ModalHeader>
    <ModalBody><Text>It cannot be undone.</Text></ModalBody>
    <ModalFooter><Button>Cancel</Button><Button danger filled>Delete</Button></ModalFooter>
  </Modal>
);
