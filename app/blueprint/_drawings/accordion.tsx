import { Accordion, AccordionItem, Text } from '@vaneui/ui';
import { stillOf } from '../StillDrawing';

export default stillOf(
  <Accordion>
    <AccordionItem title="What does it cost?" defaultOpen><Text>Nothing. It is open source.</Text></AccordionItem>
    <AccordionItem title="Can I theme it?"><Text>Yes.</Text></AccordionItem>
  </Accordion>
);
