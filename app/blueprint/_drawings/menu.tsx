import { Button, Col, Divider, Menu, MenuItem, MenuLabel } from '@vaneui/ui';
import { stillOf } from '../StillDrawing';

// Drawn open in place: kept mounted while closed, it opens nothing, and blueprint.css shows it.
export default stillOf(
  <Col sm itemsStart>
    <Menu trigger={<Button>Actions</Button>} keepMounted portal={false} relative wFull>
      <MenuLabel>Account</MenuLabel>
      <MenuItem>Profile</MenuItem>
      <MenuItem>Billing</MenuItem>
      <Divider/>
      <MenuItem>Sign out</MenuItem>
    </Menu>
  </Col>
);
