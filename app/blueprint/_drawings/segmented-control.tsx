import { SegmentedControl, SegmentedControlItem } from '@vaneui/ui';
import { stillOf } from '../StillDrawing';

export default stillOf(
  <SegmentedControl wFull aria-label="Period" defaultValue="week">
    <SegmentedControlItem value="week">Week</SegmentedControlItem>
    <SegmentedControlItem value="month">Month</SegmentedControlItem>
  </SegmentedControl>
);
