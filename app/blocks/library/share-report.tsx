import { useRef, useState } from "react";
import { Avatar, Badge, Button, Col, Divider, Input, Modal, ModalBody, ModalCloseButton, ModalFooter, ModalHeader, Row, Select, Text,
  Title } from "@vaneui/ui";
import { Globe, LinkIcon, Lock } from "lucide-react";
import { face } from "./_shared";

const people = [
  { name: "Ana Diaz", email: "ana@fieldnote.app", avatar: "ana-diaz", role: "owner" },
  { name: "Kenji Sato", email: "kenji@fieldnote.app", avatar: "kenji-sato", role: "edit" },
  { name: "Maya Okafor", email: "maya@halcyonlabs.io", avatar: "maya-okafor", role: "view" },
];

const access = {
  invited: { label: "Only people invited", text: "Only the people above can open it." },
  company: { label: "Anyone at Halcyon Labs", text: "Anyone signed in with a halcyonlabs.io email can view it." },
  link: { label: "Anyone with the link", text: "No sign-in needed. The link shows this report and nothing else." },
};
type Access = keyof typeof access;

/** Shares a report: invite by email, a role per person, who else can open the link, and Copy link */
export function ShareReportDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  // The dialog opens on the address field, so typing starts at once
  const emailField = useRef<HTMLInputElement>(null);
  const [general, setGeneral] = useState<Access>("company");
  const [copied, setCopied] = useState(false);

  const copyLink = () => {
    navigator.clipboard?.writeText("https://fieldnote.app/r/q4-board-pack").then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }, () => {});
  };

  return (
    <Modal lg open={open} onClose={onClose} initialFocus={emailField}>
      <ModalHeader>
        <Title>Share &ldquo;Q4 board pack&rdquo;</Title>
        <ModalCloseButton />
      </ModalHeader>
      <ModalBody>
        <Row tag="form" sm itemsStretch onSubmit={(e) => e.preventDefault()}>
          <Input ref={emailField} md type="email" aria-label="Add people by email" placeholder="Add people by email" />
          <Button md type="submit" filled noShrink>Invite</Button>
        </Row>

        <Col sm>
          <Text sm fontMedium>People with access</Text>
          <Col tag="ul" noGap>
            {people.map((p) => (
              <Row key={p.email} tag="li" sm paddingY>
                <Avatar src={face(p.avatar)} name={p.name} alt="" />
                <Col xs flex1 minW0>
                  <Text sm fontMedium truncate>{p.name}{p.role === "owner" && <Text tag="span" inheritSize secondary fontNormal> (you)</Text>}</Text>
                  <Text xs secondary truncate>{p.email}</Text>
                </Col>
                {p.role === "owner"
                  ? <Badge>Owner</Badge>
                  : (
                    <Select autosize ghost aria-label={`What ${p.name} can do`} defaultValue={p.role}>
                      <option value="view">Can view</option>
                      <option value="comment">Can comment</option>
                      <option value="edit">Can edit</option>
                      <option value="remove">Remove</option>
                    </Select>
                  )}
              </Row>
            ))}
          </Col>
        </Col>

        <Divider />

        <Col sm>
          <Text sm fontMedium>General access</Text>
          <Row itemsStart>
            <Col secondary pill itemsCenter justifyCenter noShrink className="size-9">
              {general === "invited"
                ? <Lock size={16} />
                : <Globe size={16} />}
            </Col>
            <Col xs flex1 minW0>
              <Select autosize aria-label="Who can open the link" value={general} onChange={(e) => setGeneral(e.target.value as Access)}>
                {(Object.keys(access) as Access[]).map((a) => <option key={a} value={a}>{access[a].label}</option>)}
              </Select>
              <Text xs secondary>{access[general].text}</Text>
            </Col>
          </Row>
        </Col>
      </ModalBody>
      <ModalFooter justifyBetween>
        <Button type="button" secondary onClick={copyLink}>
          <LinkIcon size={14} />
          {copied ? "Link copied" : "Copy link"}
        </Button>
        <Button type="button" filled onClick={onClose}>Done</Button>
      </ModalFooter>
    </Modal>
  );
}

/** The dialog over its page: open when the page loads, and the button opens it again */
export function ShareReport() {
  const [open, setOpen] = useState(true);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Share report</Button>
      <ShareReportDialog open={open} onClose={() => setOpen(false)} />
    </>
  );
}
