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

// A tiny window: a sidebar, a title bar and an accent button, drawn in the theme it sits in
function Window({ theme }: { theme: "light" | "dark" }) {
  return (
    <Row data-theme={theme} noGap itemsStretch primary flex1 className="h-16">
      <Col xs secondary paddingY className="w-5" />
      <Col xs padding flex1>
        <Col tertiary pill className="h-1.5 w-3/4" />
        <Col tertiary pill className="h-1.5 w-1/2" />
        <Col accent filled pill className="mt-auto h-2.5 w-8" />
      </Col>
    </Row>
  );
}

/** Appearance settings: theme cards that preview light and dark, accent swatches that recolor the card, density and number format */
export function AppearanceSettings(props: CardProps) {
  const [accent, setAccent] = useState(accents[0].value);
  return (
    <Card lg style={{ "--seed-accent": accent } as CSSProperties} {...props}>
      <Col xs noGap>
        <Title tag="h2">Appearance</Title>
        <Text sm secondary>How Fieldnote looks on this device. Reports you share keep the reader&apos;s own settings.</Text>
      </Col>

      <Col tag="fieldset" sm className="min-w-0">
        <Text tag="legend" sm fontMedium marginB>Theme</Text>
        <Grid3 sm className="grid-cols-[repeat(auto-fit,minmax(4.5rem,1fr))] max-tablet:grid-cols-[repeat(auto-fit,minmax(4.5rem,1fr))] max-mobile:grid-cols-[repeat(auto-fit,minmax(4.5rem,1fr))]">
          {themes.map((t) => (
            <Card key={t.value} tag="label" sm noPadding noGap overflowHidden cursorPointer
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

      <Col tag="fieldset" sm className="min-w-0">
        <Text tag="legend" sm fontMedium marginB>Accent color</Text>
        <Row sm flexWrap className="py-1">
          {accents.map((a) => (
            // The swatch is the label: its radio is hidden but keeps the keyboard, and the outline shows checked and focus (py-1 on the row gives it room)
            <Col key={a.value} tag="label" noGap pill noShrink
                 className="size-8 cursor-pointer outline-offset-2 has-checked:outline-2 has-checked:outline-current has-focus-visible:outline-2 has-focus-visible:outline-current"
                 style={{ background: a.value, color: a.value }}>
              <Radio name="accent" value={a.value} checked={accent === a.value} onChange={() => setAccent(a.value)} className="sr-only" />
              <Text tag="span" srOnly>{a.label}</Text>
            </Col>
          ))}
        </Row>
      </Col>

      <Grid2 className="grid-cols-[repeat(auto-fit,minmax(max(12rem,40%),1fr))] max-tablet:grid-cols-[repeat(auto-fit,minmax(max(12rem,40%),1fr))] max-mobile:grid-cols-[repeat(auto-fit,minmax(max(12rem,40%),1fr))]">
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
