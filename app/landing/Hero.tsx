'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  PageTitle, Text, Row, Stack, Button, Badge, Title, Card, Chip, Divider, ThemeProvider, Img, Label, Switch,
} from '@vaneui/ui';
import { ArrowRight } from 'lucide-react';
import { CodeBlock } from '../components/CodeBlock';
import { boxesIn } from '../blueprint/marks';
import { LabelAt, LabelLayer, penOf } from '../blueprint/sheet';
import { ANNOUNCEMENT, CARD_CODE, INSTALL, PRODUCT, dog } from './content';
import { linesOf, PARTS, type Line, type Parts } from './fig01';
import { Reveal } from './Reveal';
import { FrameRow, InstallBox } from './frame';

/** The lines and labels over the card. They are drawn one after the other: 450ms after the page came, then every 260ms */
function Blueprint({ lines, font }: { lines: Line[]; font: number }) {
  const start = (i: number) => ({ '--d': `${450 + 260 * i}ms` }) as React.CSSProperties;
  return (
    <>
      <svg aria-hidden="true" className="bp-lines">
        {lines.map(({ name, d, faint, halo, dot }, i) => (
          <g key={name} data-anno-lead={name} style={start(i)}>
            {faint && <path className="bp-faint" pathLength={1} d={faint}/>}
            {halo && <path className="bp-halo" pathLength={1} d={halo}/>}
            <path pathLength={1} d={d}/>
            {dot && <circle className="bp-dot bp-halo" cx={dot[0]} cy={dot[1]} r={2.5}/>}
          </g>
        ))}
      </svg>
      <LabelLayer font={font}>
        {lines.map(({ name, word, says, x, y, stands }, i) => (
          <LabelAt key={name} data-anno-label={name} word={word} says={says} x={x} y={y} stands={stands} style={start(i + 1.5)}/>
        ))}
      </LabelLayer>
    </>
  );
}

export function Hero() {
  const stage = useRef<HTMLDivElement>(null);
  // Null where there is no room for them
  const [drawing, setDrawing] = useState<{ lines: Line[]; font: number } | null>(null);
  const [blueprint, setBlueprint] = useState(true);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const measure = () => {
      if (!window.matchMedia('(width >= 64rem)').matches) return setDrawing(null);
      const toBox = boxesIn(el);
      const parts = Object.fromEntries(PARTS.map(part => [part, toBox(el.querySelector(`[data-anno="${part}"]`)!.getBoundingClientRect())])) as Parts;
      const pen = penOf(el.offsetWidth);
      setDrawing({ lines: linesOf(parts, pen.tick), font: pen.font });
    };
    // Calls once it observes, then on every resize
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    document.fonts.ready.then(measure);
    return () => observer.disconnect();
  }, []);

  const card =
    <Card sm row mobileStack noPadding noGap overflowHidden data-anno="card">
      <Img sm sharp src={dog.image} alt="" width={190} height={190} fetchPriority="high" mobileWFull data-anno="img"/>
      <Stack sm>
        <Row justifyBetween>
          <Title as="p">{dog.name}</Title>
          <Chip sm fontBold data-anno="chip">{dog.gender}</Chip>
        </Row>
        <Divider />
        <Text sm>{dog.description}</Text>
        <Row sm mobileStack justifyEnd>
          <Button filled mobileWFull data-anno="adopt">Adopt</Button>
          <Button secondary mobileWFull data-anno="more">Learn more</Button>
        </Row>
      </Stack>
    </Card>;

  return (
    <>
      {/* Headline block */}
      <FrameRow top={false} label="Introduction">
        <Stack lg flexNowrap itemsCenter className="pt-16 pb-14 max-tablet:pt-14 max-mobile:pt-12 max-mobile:pb-12">
          <Reveal>
            <Button pill fontNormal as={Link} href={ANNOUNCEMENT.href} className="pl-1.5 max-w-full">
              <Badge xs accent>{ANNOUNCEMENT.tag}</Badge>
              <Text as="span" inheritSize truncate>{ANNOUNCEMENT.text}</Text>
              <ArrowRight aria-hidden="true"/>
            </Button>
          </Reveal>
          <Reveal delay={60}>
            <PageTitle xl textCenter>
              Deliver clean UI <br className="max-mobile:hidden"/>without complex code
            </PageTitle>
          </Reveal>
          <Reveal delay={120}>
            <Text lg tertiary textCenter className="max-w-[54ch]">{PRODUCT.subtitle}</Text>
          </Reveal>
          <Reveal delay={180} className="max-mobile:w-full">
            <Row mobileStack itemsStretch>
              <Button md filled pill as={Link} href="/docs/getting-started/installation" mobileWFull>
                Get started <ArrowRight aria-hidden="true"/>
              </Button>
              <InstallBox command={INSTALL}/>
            </Row>
          </Reveal>
        </Stack>
      </FrameRow>

      {/* Stage: the live card over the code that builds it, drawn as a blueprint. Where there is no room for the
          lines there is no switch either, and the paper stays. isolate: the switch and the lines stack inside the
          stage, so the sticky header (z-40, earlier in the page) stays on top when they scroll under it */}
      <FrameRow label="Live example: a card and the code that builds it">
        <Stack ref={stage} xl flexNowrap itemsCenter relative
               className={`isolate pt-20 pb-16 max-tablet:pt-16 max-mobile:pt-14 max-mobile:pb-12 ${blueprint || !drawing ? 'bp-live' : ''}`}>
          <Row justifyBetween absolute className="inset-x-0 top-0 px-8 pt-6 max-tablet:px-6 max-mobile:px-4">
            <Row xs>
              <span aria-hidden="true" className="lp-sq"/>
              <Text xs fontMono uppercase trackingWidest tertiary>Fig. 01: live render</Text>
            </Row>
            <Label xs row itemsCenter tabletHide className="print:hidden noscript:hidden">
              <Switch primary checked={blueprint} onChange={e => setBlueprint(e.target.checked)}/>
              <Text as="span" fontMono inheritSize>Blueprint</Text>
            </Label>
          </Row>
          <div className="lp-figcard">
            <ThemeProvider mergeStrategy="replace">
              {card}
            </ThemeProvider>
          </div>
          {/* lg:mt-4 widens the gap below the card to 48px, two squares, for the line of the Adopt button between them */}
          <CodeBlock className="lp-code w-[42rem] max-w-full lg:mt-4"
                     fileName="DogCard.tsx" language="tsx" code={CARD_CODE}/>
          {drawing && blueprint && <Blueprint {...drawing}/>}
        </Stack>
      </FrameRow>
    </>
  );
}
