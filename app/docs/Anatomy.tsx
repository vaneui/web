'use client';

// The picture an `anatomy` fence draws (lib/docs/anatomy.mjs): the real component with each of its
// named parts labelled, on the squared paper of the blueprint drawings, and the parts listed in the
// caption. The component is a picture: nothing in it takes focus or is read out (inert), so a screen
// reader reads the parts once, from the caption.
import React from 'react';
import dynamic from 'next/dynamic';
import { Code, List, ListItem, Text, ThemeProvider } from '@vaneui/ui';
import { anatomyOf, type AnatomyKey } from '../../lib/docs/anatomy.mjs';

// Each picture brings its component along (an Accordion, a Field with its controls), so one static
// import here would put all six into the script of every docs page. `next/dynamic` renders the picture
// on the server and loads its script on the page that shows it, as the blueprint drawings do.
const PICTURES: Record<AnatomyKey, React.ComponentType> = {
  accordion: dynamic(() => import('./_anatomy/accordion')),
  card: dynamic(() => import('./_anatomy/card')),
  field: dynamic(() => import('./_anatomy/field')),
  menu: dynamic(() => import('./_anatomy/menu')),
  modal: dynamic(() => import('./_anatomy/modal')),
  table: dynamic(() => import('./_anatomy/table')),
};

/** The picture of an `anatomy` fence; throws, naming the key, for one that is no anatomy */
export function Anatomy({ name }: { name: string }) {
  const { component, parts } = anatomyOf(name);
  const Picture = PICTURES[name as AnatomyKey];
  return (
    <figure data-anatomy={name} className="anatomy">
      <div className="anatomy-paper" inert>
        {/* The library's own defaults, as in the live demos and the drawings */}
        <ThemeProvider mergeStrategy="replace"><Picture/></ThemeProvider>
      </div>
      <figcaption className="anatomy-caption">
        <Text sm fontMedium>The parts of a {component}</Text>
        <List sm>
          {parts.map(({ name: part, what }) => (
            <ListItem key={part}><Code>{part}</Code> {what}</ListItem>
          ))}
        </List>
      </figcaption>
    </figure>
  );
}
