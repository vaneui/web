import { Button, Modal, ModalBody, ModalFooter, Text } from '@vaneui/ui';
import { stillOf } from '../StillDrawing';

// The dialog as it stands open, drawn in place. Kept mounted while closed, it opens nothing on the page
// (no top layer, no focus trap, no inert page); its backdrop, which hides it while closed, is shown in
// the flow of the drawing without its scrim
export default stillOf(
  <Modal keepMounted portal={false} overlayProps={{ relative: true, transparent: true, style: { display: 'flex' } }} aria-label="Delete file">
    <ModalBody>
      <Text fontSemibold>Delete report.pdf?</Text>
      <Text>It cannot be undone.</Text>
    </ModalBody>
    <ModalFooter><Button>Cancel</Button><Button danger filled>Delete</Button></ModalFooter>
  </Modal>
);
