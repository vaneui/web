'use client';

// The picture an `anatomy` fence draws: the real component, inert, with its parts named, read once from the caption.
import React from 'react';
import dynamic from 'next/dynamic';
import { Code, List, ListItem, Text, ThemeProvider } from '@vaneui/ui';
import { anatomyOf, type AnatomyKey } from '../../lib/docs/anatomy.mjs';

// `next/dynamic`, so each picture's component loads only on the page that shows it, as the blueprint drawings do.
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
