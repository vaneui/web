// The spacing scale of the visual token reference (`reference` fence spacing-scale): one bar per
// step of `--spacing`, as long as the step (the live variable, so it is what the library computes),
// with the step's name and px; then the steps by size of the components, each drawn with the real
// component at xs to xl, its padding or gap tinted, and the px at desktop, tablet and phone below it
// (the reader's width marked). The library's own theme, not the docs page's.
import React from 'react';
import { Save } from 'lucide-react';
import { Alert, Button, Card, Code, Col, Row, Section, Stack, Text, ThemeProvider } from '@vaneui/ui';
import {
  SIZES, SIZE_STEPS, SPACING_BASE, SPACING_STEPS, WIDTHS,
  type Size, type Width,
} from '../../../lib/reference/tokens';
import { WIDTH_LABELS } from '../../../lib/reference/typeScale';
import { UsedBy } from './parts';

type Step = (typeof SIZE_STEPS)[number];

/** Two boxes in the page color, so the padding and the gap around them show the component's tint */
function Content() {
  return (
    <>
      <span className="ref-step-box"/>
      <span className="ref-step-box"/>
    </>
  );
}

/** The real component a step row draws, at one size */
function Picture({ step, size }: { step: Step; size: Size }) {
  const at = { [size]: true };
  switch (step.draw) {
    case 'Row': return <Row {...at} accent><Content/><span className="ref-step-box"/></Row>;
    case 'Card': return <Card {...at} accent><Content/></Card>;
    case 'Alert': return <Alert {...at} accent><Content/></Alert>;
    case 'Stack': return <Stack {...at} accent><Content/></Stack>;
    case 'Section': return <Section {...at} accent>{step.measure === 'gap' ? <Content/> : <span className="ref-step-box"/>}</Section>;
    case 'Button': return <Button {...at} type="button"><Save aria-hidden="true"/>Save</Button>;
    default: throw new Error(`The spacing scale has no picture for ${step.draw}`);
  }
}

/** The px at desktop, tablet and phone, the reader's width in bold as in the type specimen */
function Tiers({ values }: { values: Record<Width, number> }) {
  return (
    <span className="ref-step-values">
      {WIDTHS.map((width, i) => (
        <React.Fragment key={width}>
          {i ? ' · ' : ''}
          <span className="ref-step-value" data-tier={width}>{values[width]}</span>
        </React.Fragment>
      ))}
    </span>
  );
}

function StepRow({ step }: { step: Step }) {
  return (
    <Col sm>
      <Col noGap>
        <Text sm fontSemibold>{step.what}</Text>
        <Text sm secondary>
          <UsedBy text={`${step.measure === 'gap' ? 'The gap' : 'The top and bottom padding'} of ${step.components.map((c) => `\`${c}\``).join(', ')}, drawn on a \`${step.draw}\`.`}/>
          {step.note ? ` ${step.note}` : ''}
        </Text>
      </Col>
      <div className="ref-steps">
        {SIZES.map((size) => (
          <div
            key={size}
            className="ref-step"
            data-step={`${step.draw} ${size}`}
            data-measure={step.measure}
            data-values={WIDTHS.map((w) => step.values[size][w]).join(' ')}
          >
            {/* A picture: the real component, out of the tab order and the accessibility tree */}
            <div inert className="ref-step-picture">
              <Picture step={step} size={size}/>
            </div>
            <Text xs secondary tabularNums as="div" data-step-caption>
              <Text as="span" xs fontSemibold>{size}</Text> <Tiers values={step.values[size]}/>
            </Text>
          </div>
        ))}
      </div>
    </Col>
  );
}

export default function SpacingScale() {
  return (
    <ThemeProvider mergeStrategy="replace">
      <div data-reference="spacing-scale" className="ref-block">
        <Col lg>
          <Col sm>
            <Text sm secondary>
              <Code sm>{SPACING_BASE.css}</Code> is {SPACING_BASE.px}px. A step is named by how many times it holds it. Most paddings and gaps are a step, while the side padding of a control follows the control&apos;s height.
            </Text>
            <Col as="ul" role="list" aria-label="Spacing steps" noGap className="ref-bars">
              {SPACING_STEPS.map((s) => (
                <li key={s.step} className="ref-bar-row">
                  <Text sm fontMono tabularNums as="span">{s.step}</Text>
                  <span className="ref-bar-track">
                    <span
                      className="ref-bar"
                      data-token={s.path}
                      data-value={s.px}
                      data-measure="width"
                      style={{ width: `calc(var(--spacing) * ${s.step})` }}
                    />
                  </span>
                  <Text sm secondary tabularNums as="span">{s.px}px</Text>
                </li>
              ))}
            </Col>
          </Col>
          <Col>
            <Text sm secondary>
              The steps by size, drawn with the real components at <Code sm>xs</Code> to <Code sm>xl</Code>. Under each, the px at {WIDTHS.map((w) => WIDTH_LABELS[w].toLowerCase()).join(' · ')} (tablet is below 1024px, phone below 768px); the one for your screen is in bold.
            </Text>
            {SIZE_STEPS.map((step) => <StepRow key={step.what} step={step}/>)}
          </Col>
        </Col>
      </div>
    </ThemeProvider>
  );
}
