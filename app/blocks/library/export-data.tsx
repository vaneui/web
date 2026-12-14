import { useEffect, useState } from "react";
import { Button, Checkbox, Col, Field, Grid2, Label, Modal, ModalBody, ModalCloseButton, ModalFooter, ModalHeader, Progress, Row,
  SegmentedControl, SegmentedControlItem, Text, Title } from "@vaneui/ui";
import { Svg } from "./_shared";

const columns = ["Customer", "Plan", "MRR", "Status", "Started", "Renews", "Owner", "Country"];
const formats = { csv: "CSV", xlsx: "Excel", json: "JSON" };
type Format = keyof typeof formats;

/** Exports a table: date range, format and columns, then a progress bar and the file to download */
export function ExportDataDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [format, setFormat] = useState<Format>("csv");
  const [picked, setPicked] = useState(columns.slice(0, 6));
  const [progress, setProgress] = useState<number | null>(null);
  const file = `subscriptions-2026-12.${format}`;
  const done = progress === 100;

  // A stand-in for the export job: the bar fills over about two seconds
  useEffect(() => {
    if (progress === null || progress >= 100) return;
    const timer = setTimeout(() => setProgress((p) => Math.min(100, (p ?? 0) + 20)), 400);
    return () => clearTimeout(timer);
  }, [progress]);

  const close = () => { setProgress(null); onClose(); };
  const toggle = (column: string) =>
    setPicked((p) => (p.includes(column) ? p.filter((c) => c !== column) : columns.filter((c) => p.includes(c) || c === column)));

  return (
    <Modal lg open={open} onClose={close}>
      <ModalHeader>
        <Col xs noGap>
          <Title>Export subscriptions</Title>
          <Text sm secondary>The table as it is filtered now: active and past-due subscriptions.</Text>
        </Col>
        <ModalCloseButton />
      </ModalHeader>

      {progress === null ? (
        <ModalBody>
          <Field md select label="Date range" defaultValue="quarter">
            <option value="30">Last 30 days</option>
            <option value="quarter">This quarter, Oct 1 to today</option>
            <option value="year">This year</option>
            <option value="all">Since the first invoice</option>
          </Field>
          <Col sm>
            <Text sm fontMedium id="export-format">Format</Text>
            <SegmentedControl wFull aria-labelledby="export-format" value={format} onChange={(e) => setFormat(e.target.value as Format)}>
              {(Object.keys(formats) as Format[]).map((f) => <SegmentedControlItem key={f} value={f}>{formats[f]}</SegmentedControlItem>)}
            </SegmentedControl>
          </Col>
          <Col tag="fieldset" sm>
            <Row tag="legend" justifyBetween itemsBaseline wFull marginB>
              <Text sm fontMedium>Columns</Text>
              <Text xs secondary tabularNums>{picked.length} of {columns.length}</Text>
            </Row>
            <Grid2 sm className="max-mobile:grid-cols-2">
              {columns.map((c) => (
                <Label key={c} row itemsCenter>
                  <Checkbox checked={picked.includes(c)} onChange={() => toggle(c)} />
                  <Text tag="span" sm>{c}</Text>
                </Label>
              ))}
            </Grid2>
          </Col>
          <Text sm secondary tabularNums>1,284 rows, about 220 KB.</Text>
        </ModalBody>
      ) : (
        <ModalBody>
          <Row itemsStart>
            <Col success={done} secondary={!done} pill itemsCenter justifyCenter noShrink className="size-10">
              {done ? <Svg><path d="M20 6 9 17l-5-5" /></Svg> : <Svg><path d="M12 3v12M7 10l5 5 5-5M5 21h14" /></Svg>}
            </Col>
            <Col xs noGap flex1 minW0>
              <Text fontMedium truncate>{file}</Text>
              <Text sm secondary aria-live="polite">{done ? "Ready. The link works for 24 hours." : "Preparing 1,284 rows..."}</Text>
            </Col>
          </Row>
          <Progress sm success={done} value={progress} aria-label="Export progress" />
        </ModalBody>
      )}

      <ModalFooter>
        <Button type="button" secondary onClick={close}>{done ? "Close" : "Cancel"}</Button>
        {progress === null && <Button type="button" filled disabled={picked.length === 0} onClick={() => setProgress(0)}>Export {formats[format]}</Button>}
        {progress !== null && <Button href={`/exports/${file}`} filled disabled={!done}>Download</Button>}
      </ModalFooter>
    </Modal>
  );
}

/** The dialog over its page: open when the page loads, and the button opens it again */
export function ExportData() {
  const [open, setOpen] = useState(true);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Export</Button>
      <ExportDataDialog open={open} onClose={() => setOpen(false)} />
    </>
  );
}
