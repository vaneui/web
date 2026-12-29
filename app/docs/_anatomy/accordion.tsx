import React from 'react';
import { Accordion, AccordionItem, Text } from '@vaneui/ui';
import { Tag } from './Tag';

export default function AccordionPicture() {
  return (
    <Accordion>
      <AccordionItem defaultOpen title={<span className="anatomy-title">Is it free? <Tag>summary row</Tag><Tag end>chevron</Tag></span>}>
        <Tag>content</Tag>
        <Text>Yes. It is open source.</Text>
      </AccordionItem>
      <AccordionItem title={<span className="anatomy-title">Can I theme it? <Tag>AccordionItem</Tag></span>}><Text>Yes.</Text></AccordionItem>
    </Accordion>
  );
}
