import React from 'react';
import { Caption, Table, Tbody, Td, Tfoot, Th, Thead, Tr } from '@vaneui/ui';
import { Tag } from './Tag';

// Each cell is named for its part; the last column names the row and the group it is in
export default function TablePicture() {
  return (
    <Table>
      <Caption><Tag>Caption</Tag></Caption>
      <Thead><Tr><Th><Tag>Th</Tag></Th><Th><Tag>Th</Tag></Th><Th className="anatomy-note"><Tag>Thead</Tag> <Tag>Tr</Tag></Th></Tr></Thead>
      <Tbody>
        <Tr><Td><Tag>Td</Tag></Td><Td><Tag>Td</Tag></Td><Td className="anatomy-note"><Tag>Tbody</Tag> <Tag>Tr</Tag></Td></Tr>
        <Tr><Td><Tag>Td</Tag></Td><Td><Tag>Td</Tag></Td><Td className="anatomy-note"><Tag>Tr</Tag></Td></Tr>
      </Tbody>
      <Tfoot><Tr><Td><Tag>Td</Tag></Td><Td><Tag>Td</Tag></Td><Td className="anatomy-note"><Tag>Tfoot</Tag> <Tag>Tr</Tag></Td></Tr></Tfoot>
    </Table>
  );
}
