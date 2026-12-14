import { useState } from "react";
import { Badge, Container, IconButton, Link, Row, Section, Text } from "@vaneui/ui";
import { CloseIcon } from "./_shared";

/** A thin accent bar above the site header: what is new, a link to read more and a button that hides it */
export function AnnouncementBar() {
  const [open, setOpen] = useState(true);
  if (!open) return null;

  return (
    <Section tag="aside" aria-label="Announcement" xs accent paddingX>
      <Container>
        <Row xs wFull paddingY justifyBetween>
          {/* An empty box as wide as the close button keeps the message in the middle */}
          <Row noShrink mobileHide className="size-7" aria-hidden="true" />
          <Row sm flexWrap justifyCenter>
            <Badge accent filled>New</Badge>
            <Text sm primary textCenter>Forecasts now show a likely range for the next four quarters.</Text>
            <Link href="/changelog" sm fontMedium>See what changed</Link>
          </Row>
          <IconButton type="button" sm ghost accent noShrink aria-label="Hide the announcement" onClick={() => setOpen(false)}>
            <CloseIcon />
          </IconButton>
        </Row>
      </Container>
    </Section>
  );
}
