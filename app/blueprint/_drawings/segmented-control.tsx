import { SegmentedControl, SegmentedControlItem } from '@vaneui/ui';
import { stillOf } from '../StillDrawing';

export default stillOf(
  <SegmentedControl aria-label="Status" defaultValue="open">
    <SegmentedControlItem value="open">Open</SegmentedControlItem>
    <SegmentedControlItem value="closed">Closed</SegmentedControlItem>
  </SegmentedControl>
);
