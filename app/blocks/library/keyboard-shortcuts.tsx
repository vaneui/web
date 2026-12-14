import { useRef, useState } from "react";
import { Button, Col, Grid2, Input, Kbd, Modal, ModalBody, ModalCloseButton, ModalHeader, Row, Text, Title } from "@vaneui/ui";
import { SearchIcon } from "./_shared";

// Keys joined by "then" are pressed one after the other; the others are held together
const groups: { name: string; sequence?: boolean; keys: [string, string[]][] }[] = [
  { name: "Go to", sequence: true, keys: [["Dashboard", ["G", "D"]], ["Customers", ["G", "C"]], ["Reports", ["G", "R"]], ["Alerts", ["G", "A"]]] },
  { name: "Reports", keys: [["New report", ["N"]], ["Share", ["S"]], ["Export", ["E"]], ["Present full screen", ["P"]]] },
  { name: "Tables", keys: [["Search the table", ["/"]], ["Next row", ["J"]], ["Previous row", ["K"]], ["Open the row", ["Enter"]]] },
  { name: "Anywhere", keys: [["Search Fieldnote", ["Ctrl", "K"]], ["Switch light and dark", ["Shift", "T"]], ["This list", ["?"]], ["Close a dialog", ["Esc"]]] },
];

/** Lists the keyboard shortcuts in groups, with a filter */
export function KeyboardShortcutsDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  // The dialog opens on the filter, so typing narrows the list at once
  const filterField = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const shown = groups
    .map((g) => ({ ...g, keys: g.keys.filter(([label]) => label.toLowerCase().includes(q)) }))
    .filter((g) => g.keys.length > 0);

  return (
    <Modal xl open={open} onClose={() => { setQuery(""); onClose(); }} initialFocus={filterField}>
      <ModalHeader>
        <Title>Keyboard shortcuts</Title>
        <ModalCloseButton />
      </ModalHeader>
      <ModalBody>
        <Input ref={filterField} md type="search" aria-label="Filter shortcuts" placeholder="Filter shortcuts" startSection={<SearchIcon />}
               value={query} onChange={(e) => setQuery(e.target.value)} />
        {shown.length === 0 && <Text sm secondary>No shortcut matches &ldquo;{query}&rdquo;.</Text>}
        <Grid2 lg className="max-mobile:grid-cols-1">
          {shown.map((g) => (
            <Col key={g.name} sm>
              <Text tag="h3" xs fontMedium uppercase secondary>{g.name}</Text>
              <Col tag="dl" noGap divided>
                {g.keys.map(([label, keys]) => (
                  <Row key={label} sm justifyBetween paddingY>
                    <Text tag="dt" sm>{label}</Text>
                    <Row tag="dd" xs>
                      {keys.map((k, i) => (
                        <Row key={k} xs>
                          {i > 0 && g.sequence && <Text tag="span" xs tertiary>then</Text>}
                          <Kbd>{k}</Kbd>
                        </Row>
                      ))}
                    </Row>
                  </Row>
                ))}
              </Col>
            </Col>
          ))}
        </Grid2>
        <Text xs secondary>Press <Kbd sm>?</Kbd> anywhere to open this list.</Text>
      </ModalBody>
    </Modal>
  );
}

/** The dialog over its page: open when the page loads, and the button opens it again */
export function KeyboardShortcuts() {
  const [open, setOpen] = useState(true);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Keyboard shortcuts</Button>
      <KeyboardShortcutsDialog open={open} onClose={() => setOpen(false)} />
    </>
  );
}
