import { useState, type CSSProperties } from "react";
import { Button, Card, Col, Grid2, Grid3, Label, Radio, Row, SegmentedControl, SegmentedControlItem, Select, Text, Title, type CardProps } from "@vaneui/ui";

const themes = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "Auto" },
];

// Each swatch sets --seed-accent on the card, so the whole accent palette follows it
const accents = [
  { value: "#2563eb", label: "Blue" },
  { value: "#7c3aed", label: "Violet" },
  { value: "#0d9488", label: "Teal" },
  { value: "#ea580c", label: "Orange" },
  { value: "#db2777", label: "Pink" },
];

// A tiny window in the theme it sits in. In a narrow card its end is cut, so the Auto card still shows both halves.
function Window({ theme }: { theme: "light" | "dark" }) {
  return (
    <Col data-theme={theme} noGap primary flex1 minW0>
      <svg width="100%" height="64" aria-hidden="true">
        <rect width="20" height="64" style={{ fill: "var(--color-bg-secondary)" }} />
        <rect x="28" y="8" width="45%" height="6" rx="3" style={{ fill: "var(--color-bg-tertiary)" }} />
        <rect x="28" y="22" width="30%" height="6" rx="3" style={{ fill: "var(--color-bg-tertiary)" }} />
        <rect x="28" y="46" width="32" height="10" rx="5" style={{ fill: "var(--seed-accent)" }} />
      </svg>
    </Col>
  );
}

/** Theme cards that preview light and dark, accent swatches that recolor the card, density and number format. */
export function AppearanceSettings(props: CardProps) {
  const [accent, setAccent] = useState(accents[0].value);
  return (
    <Card lg style={{ "--seed-accent": accent } as CSSProperties} {...props}>
      <Col xs noGap>
        <Title as="h2">Appearance</Title>
        <Text sm secondary>How Fieldnote looks on this device. Reports you share keep the reader&apos;s own settings.</Text>
      </Col>

      <Col as="fieldset" sm minW0>
        <Text as="legend" sm fontMedium marginB>Theme</Text>
        <Grid3 sm autoFit style={{ "--grid-min": "4.5rem" } as CSSProperties}>
          {themes.map((t) => (
            <Card key={t.value} as="label" sm noPadding noGap overflowHidden cursorPointer
                  className="has-checked:outline-2 has-checked:-outline-offset-1 has-checked:outline-(--seed-accent)">
              <Row noGap itemsStretch borderB>
                {t.value === "system" ? <><Window theme="light" /><Window theme="dark" /></> : <Window theme={t.value as "light" | "dark"} />}
              </Row>
              <Row xs padding>
                {/* The radio's own box sits at the top of its line: the Col centres it on the label */}
                <Col><Radio name="theme" value={t.value} defaultChecked={t.value === "system"} /></Col>
                <Text sm>{t.label}</Text>
              </Row>
            </Card>
          ))}
        </Grid3>
      </Col>

      <Col as="fieldset" sm minW0>
        <Text as="legend" sm fontMedium marginB>Accent color</Text>
        <Row sm flexWrap>
          {accents.map((a) => (
            // The swatch is the label: its hidden radio keeps the keyboard, and the outline shows checked and focus.
            <Col key={a.value} as="label" noGap pill noShrink
                 cursorPointer className="size-8 outline-offset-2 has-checked:outline-2 has-checked:outline-current has-focus-visible:outline-2 has-focus-visible:outline-current"
                 style={{ background: a.value, color: a.value }}>
              <Radio name="accent" value={a.value} checked={accent === a.value} onChange={() => setAccent(a.value)} srOnly />
              <Text as="span" srOnly>{a.label}</Text>
            </Col>
          ))}
        </Row>
      </Col>

      <Grid2 autoFit>
        <Label>
          Density
          <SegmentedControl aria-label="Density" defaultValue="comfortable" wFull>
            <SegmentedControlItem value="comfortable">Comfortable</SegmentedControlItem>
            <SegmentedControlItem value="compact">Compact</SegmentedControlItem>
          </SegmentedControl>
        </Label>
        <Label>
          Number format
          <Select defaultValue="en">
            <option value="en">1,234.56</option>
            <option value="de">1.234,56</option>
            <option value="fr">1 234,56</option>
          </Select>
        </Label>
      </Grid2>

      <Row justifyEnd>
        <Button filled accent>Save appearance</Button>
      </Row>
    </Card>
  );
}
