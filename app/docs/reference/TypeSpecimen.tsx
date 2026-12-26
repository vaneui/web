// The type specimen of the visual token reference (`reference` fence type-specimen): one row per
// step of the type scale, a line set with the real component and size of the step's first use, so it
// is the size a reader sees at their width, and beside it the numbers: the uses, the size and line
// height at desktop, tablet and phone (the reader's width marked), the weight and letter spacing.
// The library's own theme, not the docs page's (which tightens SectionTitle), and no Card around it,
// which would set its titles on the smaller panel scale.
import React from 'react';
import { Col, PageTitle, SectionTitle, Text, ThemeProvider, Title } from '@vaneui/ui';
import {
  WIDTHS, WIDTH_LABELS, pairText, spacingText, styleName, typeSteps,
  type TextComponent, type TypeStyle,
} from '../../../lib/reference/typeScale';

const COMPONENTS: Record<TextComponent, React.ElementType> = { Text, Title, SectionTitle, PageTitle };

/**
 * The sample of a step, by its desktop size: short enough that it is whole in the docs column at
 * 1280 and 768px, where the caption sits beside it, and starts with at least 8 characters a phone
 * shows when it cuts it
 */
const sampleFor = (fontSize: number) => (fontSize >= 48 ? 'Ship it' : fontSize >= 30 ? 'Ship on Friday' : 'Ship the release on Friday');

/** What another use of a step does apart from its sample: its own pairs, weight and letter spacing */
function difference(use: TypeStyle, sample: TypeStyle): string | null {
  const parts: string[] = [];
  for (const width of WIDTHS) {
    if (pairText(use[width]) !== pairText(sample[width])) parts.push(`${WIDTH_LABELS[width].toLowerCase()} ${pairText(use[width])}`);
  }
  if (use.weight !== sample.weight) parts.push(`weight ${use.weight}`);
  if (use.letterSpacing !== sample.letterSpacing) parts.push(`letter spacing ${spacingText(use.letterSpacing) ?? '0'}`);
  return parts.length ? `${styleName(use)}: ${parts.join(', ')}` : null;
}

export default function TypeSpecimen() {
  return (
    <ThemeProvider mergeStrategy="replace">
      <div data-reference="type-specimen" className="ref-block">
        <Col noGap divided>
          {typeSteps().map((step) => {
            const [sample, ...others] = step.uses;
            const Sample = COMPONENTS[sample.component];
            const spacing = spacingText(sample.letterSpacing);
            return (
              <div key={pairText(step.desktop)} data-specimen={styleName(sample)} className="ref-specimen">
                <div data-specimen-sample className="ref-specimen-sample">
                  <Sample {...{ [sample.size]: true }} as="p" truncate>{sampleFor(step.desktop.fontSize)}</Sample>
                </div>
                <Col sm data-specimen-caption>
                  <Text sm fontMedium>{step.uses.map(styleName).join(' · ')}</Text>
                  <div className="ref-tiers">
                    {WIDTHS.map((width) => (
                      <Text key={width} xs secondary tabularNums as="span" className="ref-tier" data-tier={width}>
                        <span>{WIDTH_LABELS[width]}</span>
                        <span>{pairText(sample[width])}</span>
                      </Text>
                    ))}
                  </div>
                  <Col noGap>
                    <Text xs secondary>Weight {sample.weight}{spacing ? `, letter spacing ${spacing}` : ''}</Text>
                    {others.map((use) => difference(use, sample)).filter((line) => line !== null).map((line) => (
                      <Text key={line} xs secondary>{line}</Text>
                    ))}
                  </Col>
                </Col>
              </div>
            );
          })}
        </Col>
      </div>
    </ThemeProvider>
  );
}
