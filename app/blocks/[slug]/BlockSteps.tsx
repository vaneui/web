import React from 'react';
import { readFileSync } from 'fs';
import path from 'path';
import { Code, Col, Text, Title } from '@vaneui/ui';
import { CodeBlock } from '../../components/CodeBlock';
import { InstallBox } from '../../landing/frame';
import { blockNeeds } from '../../../lib/blocks/needs';
import { InlineLink } from './BlockAside';

const INSTALLATION = '/docs/getting-started/installation';
const TAILWIND_SETUP = `${INSTALLATION}#option-1-with-tailwind-css-recommended`;

let prebuilt: string | undefined;
/** The prebuilt stylesheet of the installed @vaneui/ui, which says what works without a Tailwind build */
const prebuiltStylesheet = () => prebuilt ??= readFileSync(path.join(process.cwd(), 'node_modules/@vaneui/ui/dist/ui.css'), 'utf8');

/** From an app without the block to one with it, in the order a person follows */
export function BlockSteps({ slug, source }: { slug: string; source: string }) {
  const { packages, styles, tailwind } = blockNeeds(source, prebuiltStylesheet());
  const steps = [
    {
      name: 'install',
      title: 'Install',
      content: <InstallBox command={`npm install ${packages.join(' ')}`}/>,
    },
    ...(styles.length ? [{
      name: 'styles',
      title: 'Add the styles',
      content: (
        <>
          <Text sm tertiary>Put {styles.length > 1 ? 'these lines' : 'this line'} in your main CSS file, right after the VaneUI imports.</Text>
          <CodeBlock code={styles.map(name => `@import "${name}";`).join('\n')} language="css"/>
        </>
      ),
    }] : []),
    {
      name: 'tailwind',
      title: 'Check your setup',
      content: tailwind.length ? (
        <Text sm tertiary>
          This block needs the <InlineLink href={TAILWIND_SETUP}>Tailwind CSS setup</InlineLink> of VaneUI.
          The prebuilt stylesheet does not have all of its classes, such as <Code>{tailwind[0]}</Code>.
        </Text>
      ) : (
        <Text sm tertiary>
          This block works with either <InlineLink href={INSTALLATION}>setup of VaneUI</InlineLink>,
          with Tailwind CSS or without it.
        </Text>
      ),
    },
    {
      name: 'code',
      title: 'Paste the code',
      content: <CodeBlock code={source} language="tsx" fileName={`${slug}.tsx`} collapseLong/>,
    },
  ];
  return steps.map(({ name, title, content }, i) => (
    <Col key={name} sm wFull data-block-step={name}>
      <Title as="h3">{i + 1}. {title}</Title>
      {content}
    </Col>
  ));
}
