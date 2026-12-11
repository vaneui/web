import { Container, Grid2, Section } from "@vaneui/ui";
import { EmptyConnect } from "./empty-connect";
import { EmptyDone } from "./empty-done";
import { EmptyReports } from "./empty-reports";
import { EmptySearch } from "./empty-search";

export function EmptyStates() {
  return (
    <Section>
      <Container itemsStretch>
        <Grid2>
          <EmptyReports />
          <EmptySearch />
          <EmptyConnect />
          <EmptyDone />
        </Grid2>
      </Container>
    </Section>
  );
}
