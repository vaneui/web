import { Table, Tbody, Td, Th, Thead, Tr } from '@vaneui/ui';
import { stillOf } from '../StillDrawing';

export default stillOf(
  <Table>
    <Thead><Tr><Th>Plan</Th><Th>Seats</Th><Th textRight>Price</Th></Tr></Thead>
    <Tbody>
      <Tr><Td>Team</Td><Td>10</Td><Td textRight>$120</Td></Tr>
      <Tr><Td>Company</Td><Td>50</Td><Td textRight>$480</Td></Tr>
    </Tbody>
  </Table>
);
