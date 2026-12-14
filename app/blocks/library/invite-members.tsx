import { useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { Button, Chip, Col, Field, IconButton, Input, Label, Modal, ModalBody, ModalCloseButton, ModalFooter, ModalHeader, Row, Text,
  Title } from "@vaneui/ui";
import { CloseIcon, Svg } from "./_shared";

const roles = {
  viewer: "Opens reports and dashboards. Free, takes no seat.",
  member: "Builds and shares reports, and gets alerts.",
  admin: "Everything a member does, plus billing, data sources and people.",
};
type Role = keyof typeof roles;
const seatsLeft = 3;
const looksLikeEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

/** Invites people by email: addresses as chips, one role for all of them and a note */
export function InviteMembersDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  // The dialog opens on the address field, so typing starts at once
  const emailField = useRef<HTMLInputElement>(null);
  const [emails, setEmails] = useState(["tomas@halcyonlabs.io", "priya@halcyonlabs.io"]);
  const [draft, setDraft] = useState("");
  const [role, setRole] = useState<Role>("member");
  const [copied, setCopied] = useState(false);
  const seats = role === "viewer" ? 0 : emails.length;

  // Enter, comma or a space turns what was typed into a chip; Backspace in an empty field takes the last one back
  const add = () => {
    const value = draft.trim().replace(/,$/, "");
    if (looksLikeEmail(value) && !emails.includes(value)) setEmails([...emails, value]);
    if (looksLikeEmail(value)) setDraft("");
  };
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (["Enter", ",", " "].includes(event.key)) { event.preventDefault(); add(); }
    if (event.key === "Backspace" && draft === "") setEmails(emails.slice(0, -1));
  };
  const copyLink = () => {
    navigator.clipboard?.writeText("https://fieldnote.app/join/halcyon-labs-7f3k").then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }, () => {});
  };

  return (
    <Modal lg open={open} onClose={onClose} initialFocus={emailField}>
      <ModalHeader>
        <Col xs noGap>
          <Title>Invite members</Title>
          <Text sm secondary>They join the Halcyon Labs workspace on Fieldnote.</Text>
        </Col>
        <ModalCloseButton />
      </ModalHeader>
      <ModalBody>
        <Label md>
          Email addresses
          <Col sm wFull>
            {emails.length > 0 && (
              <Row xs flexWrap tag="ul" aria-label="People to invite">
                {emails.map((email) => (
                  <Chip key={email} tag="li" sm>
                    {email}
                    <IconButton xs ghost secondary aria-label={`Remove ${email}`} onClick={() => setEmails(emails.filter((e) => e !== email))}>
                      <CloseIcon />
                    </IconButton>
                  </Chip>
                ))}
              </Row>
            )}
            <Input ref={emailField} md type="email" value={draft} placeholder="name@company.com, then Enter" autoComplete="off"
                   onChange={(e) => setDraft(e.target.value)} onKeyDown={onKeyDown} onBlur={add} />
          </Col>
        </Label>
        <Field md select label="Role" description={roles[role]} value={role} onChange={(e) => setRole(e.target.value as Role)}>
          <option value="viewer">Viewer</option>
          <option value="member">Member</option>
          <option value="admin">Admin</option>
        </Field>
        <Field md textarea label="Note" description="Goes in the invite email, under your name." rows={2}
               placeholder="Here is the workspace for the board pack." />
        <Text sm secondary tabularNums>
          {seats === 0 ? "Viewers take no seat." : `Uses ${seats} of the ${seatsLeft} seats left on Growth.`}
          {seats > seatsLeft && " Remove a person or add seats under Billing."}
        </Text>
      </ModalBody>
      <ModalFooter justifyBetween flexWrap>
        <Button type="button" ghost secondary onClick={copyLink}>
          <Svg size={14}><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" /><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" /></Svg>
          {copied ? "Link copied" : "Copy invite link"}
        </Button>
        {/* ms-auto keeps the two buttons at the end when the footer wraps on a phone */}
        <Row sm className="ms-auto">
          <Button type="button" secondary onClick={onClose}>Cancel</Button>
          <Button type="button" filled disabled={emails.length === 0 || seats > seatsLeft} onClick={onClose}>
            {emails.length === 1 ? "Send invite" : `Send ${emails.length} invites`}
          </Button>
        </Row>
      </ModalFooter>
    </Modal>
  );
}

/** The dialog over its page: open when the page loads, and the button opens it again */
export function InviteMembers() {
  const [open, setOpen] = useState(true);
  return (
    <>
      <Button filled onClick={() => setOpen(true)}>Invite members</Button>
      <InviteMembersDialog open={open} onClose={() => setOpen(false)} />
    </>
  );
}
