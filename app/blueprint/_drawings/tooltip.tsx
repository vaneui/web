import { Button, Col, Tooltip } from '@vaneui/ui';
import { stillOf } from '../StillDrawing';

// The tooltip as it stands over its trigger, drawn in place: kept mounted while closed, it opens nothing
// on the page, and the class given takes the place of the one that hides it. Its width is given, so the
// drawing does not hang on how wide a machine draws its letters
export default stillOf(
  <Col sm columnReverse itemsCenter>
    <Tooltip content="Copy link" popupProps={{ keepMounted: true, portal: false, relative: true, className: '', style: { width: '6rem' } }}>
      <Button>Share</Button>
    </Tooltip>
  </Col>
);
