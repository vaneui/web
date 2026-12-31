// Each bar is as long as its live variable. The components are real, in the library's own theme.
import React from 'react';
import { Save } from 'lucide-react';
import { Alert, Button, Card, Code, Col, Row, Section, Stack, Text, ThemeProvider } from '@vaneui/ui';
import {
  SIZES, SIZE_STEPS, SPACING_STEPS, SPACING_USE, WIDTHS,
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

const NAMES = new Intl.ListFormat('en', { style: 'long', type: 'conjunction' });

/** What a step measures, and on which component it is drawn where it holds for several */
function drawnText({ measure, components, draw }: Step) {
  const names = NAMES.format(components.map((name) => `\`${name}\``));
  const drawn = components.length > 1 ? `, drawn on ${/^[AEIOU]/.test(draw) ? 'an' : 'a'} \`${draw}\`` : '';
  return `${measure === 'gap' ? 'The gap' : 'The top and bottom padding'} of ${names}${drawn}.`;
}

function StepRow({ step }: { step: Step }) {
  return (
    <Col sm>
      <Col noGap>
        <Text sm fontSemibold>{step.what}</Text>
        <Text sm secondary>
          <UsedBy text={drawnText(step)}/>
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
              <UsedBy text={SPACING_USE}/>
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
