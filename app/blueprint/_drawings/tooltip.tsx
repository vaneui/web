import { Button, Col, Tooltip } from '@vaneui/ui';
import { stillOf } from '../StillDrawing';

// Drawn open in place, the class given replacing the one that hides it; a set width keeps it off the letters' widths.
export default stillOf(
  <Col sm columnReverse itemsCenter>
    <Tooltip content="Copy link" popupProps={{ keepMounted: true, portal: false, relative: true, className: '', style: { width: '6rem' } }}>
      <Button>Share</Button>
    </Tooltip>
  </Col>
);
